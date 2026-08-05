# Claims Intelligence Engine — Technical Proposal

## 1. Business Process Understanding

Here's the real-world flow this feature plugs into, in plain terms:

- **R&D / Formulation** — Scientists develop a new product (a cream, a serum, etc.) and want to describe what it does.
- **Clinical Trials** — The product is tested on real subjects. This produces a study: methodology, sample size, and measured results (e.g. "18% average wrinkle reduction over 8 weeks in a 60-person trial").
- **Marketing Claim Validation** — Someone wants to say something punchy on the packaging, like "Reduces wrinkles by 20%." Before that claim can go to market, someone has to check: *does the study actually back this up?*

This is the exact gap this tool fills. Today, that check is done manually — a person reads the study, reads the claim, and judges if they match. This is slow and inconsistent. Our tool gives that person (a scientist or regulatory reviewer) a fast, first-pass, evidence-grounded opinion, with the reasoning shown so a human can always double check it.

## 2. Why MVP Choices Were Made

**Why a plain text area instead of PDF upload, for this first version:**

- With one day, PDF handling is a project of its own — text extraction, tables, scanned images, layout noise. Doing it badly is worse than not doing it.
- A text area lets us prove the actually hard part first: can the LLM correctly reason about whether evidence supports a claim? That's the real risk in this project, not file parsing.
- Scientists can already copy-paste the relevant section of a study in seconds. It's a small manual step that unblocks a same-day working prototype.
- Because the backend is already structured around "claim text in, evidence text out," swapping the text area for PDF upload later is a frontend + ingestion change only — the assessment logic doesn't need to move.

## 3. Technical Architecture Justification

**Why we used the native Gemini Node SDK + structured output instead of LangChain/LangGraph:**

- **Zero unnecessary abstraction.** This feature is one call: send a claim and evidence, get back a judgment. LangChain's chains, agents, and abstraction layers exist to manage multi-step, multi-tool workflows. We have one step. Adding a framework here means extra dependencies, extra debugging surface, and extra things that can break — for no real benefit.
- **Lower latency.** The native `@google/generative-ai` SDK talks directly to the Gemini API with no framework overhead in between. Fewer layers means fewer places for delay to creep in, which matters for a synchronous request the user is actively waiting on.
- **Guaranteed JSON reliability.** Gemini's structured output config (`responseMimeType: "application/json"` + `responseSchema`) makes the API itself enforce the shape of the response. We don't need to write prompt tricks asking the model to "please return valid JSON," and we don't need brittle regex or retry logic to recover from malformed output. The response is either exactly `{ isJustified, confidenceScore, reasoning }`, or the call fails loudly — which is what we want in a compliance-adjacent tool.
- **Easier to reason about and test.** A plain function that calls one API and parses one typed response is simple to unit test and simple for the next engineer to read. A framework's internal chain logic is not.
- **Practical for a one-day build.** Gemini's free tier needs no billing card to start calling the API, which removes friction for anyone running this prototype locally — a small but real reason it fit an MVP timeline.

In short: LangChain/LangGraph earn their cost when you have multiple steps, tools, or agents coordinating. We have neither yet — so we keep it simple until Phase 2, where that complexity actually becomes justified (see below).

## 4. Product Roadmap (6-Month Vision)

What we'd build with more time, in three phases:

**Phase 1 — Ingestion**
- Let scientists upload the actual PDF or Word study instead of pasting text.
- Use AWS Textract (or similar OCR/document-extraction service) plus S3 storage to pull structured text, tables, and figures out of real clinical documents automatically.

**Phase 2 — Workflow**
- Introduce LangGraph here, once we actually have a multi-step process: an AI agent drafts an initial assessment, a second agent checks it against regulatory wording rules, and a human reviewer approves, rejects, or edits before anything is finalized.
- Add automated claim rewriting: if a claim isn't justified, the system suggests a toned-down version that *is* supported by the evidence (e.g. "Reduces wrinkles by 20%" → "Visibly reduces the appearance of fine lines").

**Phase 3 — Intelligence**
- Add a vector database (e.g. Qdrant, pgvector) storing embeddings of past claims and trial results.
- This lets the system detect duplicate or near-duplicate claims across product lines, flag claims that contradict earlier trial data, and surface similar past studies automatically when a new claim comes in — turning the tool from a one-off checker into an institutional memory for claims and evidence.
