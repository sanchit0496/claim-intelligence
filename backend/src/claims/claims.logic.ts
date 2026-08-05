import {
  GoogleGenerativeAI,
  Schema,
  SchemaType,
} from "@google/generative-ai";
import { PrismaClient } from '@prisma/client';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

/**
 * JSON Schema passed to Gemini's structured output config
 * (`responseMimeType: "application/json"` + `responseSchema`).
 * This guarantees the model's response matches this shape exactly,
 * so we never have to defensively parse loose JSON.
 */
const RESPONSE_SCHEMA: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    isJustified: {
      type: SchemaType.BOOLEAN,
      description:
        "True only if the evidence directly supports the specific claim made.",
    },
    confidenceScore: {
      type: SchemaType.NUMBER,
      description:
        "A score from 0 to 1 reflecting how strongly the evidence supports the claim.",
    },
    reasoning: {
      type: SchemaType.STRING,
      description: "2-4 plain factual sentences.",
    },
  },
  required: [
    "isJustified",
    "confidenceScore",
    "reasoning",
  ],
};

/**
 * System persona for the LLM. Kept strict and skeptical on purpose —
 * this is a regulatory-adjacent check, not a marketing assistant.
 */
const SYSTEM_PROMPT = `You are a strict scientific evaluator for a cosmetics regulatory
compliance team. Your only job is to judge whether the clinical evidence
provided actually supports the marketing claim.

Rules you must follow:
- Be skeptical by default. Do not assume anything that isn't explicitly stated in the evidence.
- If the claim states a specific number (e.g. "reduces wrinkles by 20%") and the evidence
  does not contain a matching or stronger result, isJustified must be false.
- confidenceScore reflects the strength of the evidence, not your certainty about the wording.
- reasoning must be plain, factual, and free of marketing language.`;

/** Free-tier Gemini model. Swap to "gemini-2.0-pro" later if quality needs it. */
const MODEL_NAME = "gemini-2.5-flash"; 
/**
 * Shape returned by the LLM once parsed out of the structured JSON response.
 */
export interface AssessmentResult {
  isJustified: boolean;
  confidenceScore: number;
  reasoning: string;
}

/**
 * Builds the single user-turn prompt sent to Gemini for a given
 * claim/evidence pair. The persona itself goes in `systemInstruction`
 * on the model, not in this string. Pulled out as its own function so
 * the prompt can be unit tested and tweaked independently.
 *
 * @param claim - The proposed marketing claim, e.g. "Reduces wrinkles by 20%"
 * @param evidence - Raw clinical study text supporting (or not) the claim
 * @returns The prompt string to pass to `model.generateContent`
 */
export function buildAssessmentPrompt(claim: string, evidence: string): string {
  return `Proposed claim: "${claim}"\n\nClinical evidence:\n"""${evidence}"""`;
}

/**
 * Calls the Gemini API with structured output config to judge whether a
 * piece of clinical evidence justifies a proposed product claim.
 *
 * Uses the native `@google/generative-ai` SDK directly (no LangChain/
 * LangGraph) — a single request/response call doesn't need a framework's
 * chain/agent abstractions.
 *
 * @param claim - The proposed marketing claim
 * @param evidence - Raw clinical study text
 * @throws Error if the model returns an empty response
 * @returns Parsed, schema-guaranteed assessment result
 */
export async function assessClaimWithAI(
  claim: string,
  evidence: string,
): Promise<AssessmentResult> {
  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const result = await model.generateContent(buildAssessmentPrompt(claim, evidence));
  const raw = result.response.text();

  if (!raw) {
    throw new Error('LLM returned an empty response');
  }

  return JSON.parse(raw) as AssessmentResult;
}

/**
 * Persists a claim together with its AI assessment in a single nested
 * write, and returns the joined record (claim + assessment) ready to send
 * straight back to the frontend.
 *
 * @param prisma - PrismaClient instance (injected by the caller, not
 *                 constructed here, so this function stays easy to test
 *                 with a mock client)
 * @param claim - The proposed marketing claim
 * @param evidence - Raw clinical study text
 * @param result - The AI-generated verdict to store alongside the claim
 */
export async function saveClaimWithAssessment(
  prisma: PrismaClient,
  claim: string,
  evidence: string,
  result: AssessmentResult,
) {
  return prisma.claim.create({
    data: {
      claimText: claim,
      evidence,
      assessment: {
        create: {
          isJustified: result.isJustified,
          confidenceScore: result.confidenceScore,
          reasoning: result.reasoning,
        },
      },
    },
    include: { assessment: true },
  });
}
