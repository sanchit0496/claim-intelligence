# Claims Intelligence Engine 

> AI-powered regulatory compliance assistant for validating cosmetic marketing claims against clinical evidence using Google Gemini Structured Outputs.

---

## Overview

The **Claims Intelligence Engine** helps scientists and regulatory reviewers determine whether proposed marketing claims are sufficiently supported by clinical study evidence before publication.

Traditionally, reviewers manually inspect lengthy clinical studies to verify that marketing claims accurately reflect scientific findings. This process is time-consuming, inconsistent, and susceptible to human error.

This application automates the first-pass scientific assessment by leveraging **Google Gemini 2.5 Flash** with **structured JSON outputs**, providing evidence-backed compliance recommendations while keeping humans in the decision-making loop.

Every assessment is persisted in PostgreSQL, enabling historical reporting and analytics through an administrative dashboard. 

## Homepage
<img width="1466" height="763" alt="image" src="https://github.com/user-attachments/assets/d3f6feaa-c1d0-43f8-a8ee-4d8c5b37f132" />

## Admin Dashboard
<img width="1466" height="763" alt="image" src="https://github.com/user-attachments/assets/80ad4a3d-db10-4eb2-ba8a-a4d27735d500" />

## Tech Proposal 
https://github.com/sanchit0496/claim-intelligence/blob/main/TECHNICAL_PROPOSAL.md

---

# Key Features

- AI-powered claim validation
- Scientific evidence analysis
- Regulatory risk assessment
- Evidence quality scoring
- Confidence scoring
- Missing evidence detection
- Safe claim rewriting suggestions
- Historical assessment storage
- Administrative dashboard
- Structured JSON outputs
- Fully typed NestJS + Prisma backend

---

# Technology Stack

| Layer | Technology |
|--------|------------|
| Frontend | React + Vite + TailwindCSS |
| Backend | NestJS |
| AI | Google Gemini 2.5 Flash |
| ORM | Prisma |
| Database | PostgreSQL |
| Validation | class-validator |
| Language | TypeScript |

---

# High-Level Architecture

```mermaid
flowchart LR

User --> React

React --> NestJS

NestJS --> Gemini

NestJS --> PostgreSQL

Gemini --> NestJS

PostgreSQL --> NestJS

NestJS --> React
```

---

# AI Assessment Pipeline

```mermaid
flowchart TD

A[Marketing Claim]

B[Clinical Evidence]

A --> C

B --> C

C[Prompt Builder]

C --> D[Google Gemini 2.5 Flash]

D --> E[Structured JSON Response]

E --> F[Persist Assessment]

F --> G[Admin Dashboard]
```

---

# Assessment Workflow

```mermaid
sequenceDiagram

actor Reviewer

participant FE as React Frontend

participant API as NestJS Backend

participant AI as Google Gemini

participant DB as PostgreSQL

Reviewer->>FE: Submit Claim + Clinical Evidence

FE->>API: POST /api/claims/assess

API->>AI: Structured Prompt

AI-->>API: Structured JSON Response

API->>DB: Persist Claim + Assessment

DB-->>API: Success

API-->>FE: Assessment Response

FE-->>Reviewer: Display Verdict & Dashboard
```

---

# AI Assessment Output

Each assessment contains significantly more information than a simple approval or rejection.

| Field | Description |
|--------|-------------|
| isJustified | Whether the submitted evidence supports the marketing claim |
| confidenceScore | Confidence score (0–1) |
| reasoning | Scientific explanation supporting the verdict |
| evidenceQuality | STRONG / MODERATE / WEAK |
| riskLevel | LOW / MEDIUM / CRITICAL |
| missingInformation | Missing scientific evidence required for stronger validation |
| suggestedRevision | Compliance-safe alternative wording when the claim cannot be justified |

Example Response

```json
{
  "isJustified": false,
  "confidenceScore": 0.42,
  "reasoning": "The study demonstrates an 18% reduction in wrinkle depth, which does not support a 20% marketing claim.",
  "evidenceQuality": "MODERATE",
  "riskLevel": "CRITICAL",
  "missingInformation": [
    "Larger sample size",
    "Independent validation study"
  ],
  "suggestedRevision": "Clinically shown to visibly reduce the appearance of wrinkles."
}
```

---

# Folder Structure

```text
loreal-claims-engine/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── claims/
│   │   │   ├── claims.controller.ts
│   │   │   ├── claims.service.ts
│   │   │   ├── claims.logic.ts
│   │   │   ├── claims.module.ts
│   │   │   └── dto/
│   │   │       └── assess-claim.dto.ts
│   │   │
│   │   ├── prisma/
│   │   ├── dashboard/
│   │   │   ├── dashboard.controller.ts
│   │   │   ├── dashboard.service.ts
│   │   │   └── dashboard.module.ts
│   │   │
│   │   ├── app.module.ts
│   │   └── main.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── ClaimAssessment.jsx
    │   ├── AdminDashboard.jsx
    │   ├── components/
    │   │   ├── StatCard.jsx
    │   │   ├── RecentClaimsTable.jsx
    │   │   └── ConfidenceBar.jsx
    │   ├── App.jsx
    │   └── main.jsx
    │
    └── package.json
```

---

# REST APIs

## Assess Claim

```http
POST /api/claims/assess
```

### Request

```json
{
  "claim": "Reduces wrinkles by 20%",
  "evidence": "Clinical study..."
}
```

---

## Get All Claims

```http
GET /api/claims
```

Returns all historical claims with their nested AI assessments.

---

## Dashboard Analytics

```http
GET /api/dashboard
```

Returns:

- Total Claims
- Justified Claims
- Rejected Claims
- Average Confidence
- Recent Assessments

---

# Admin Dashboard

The dashboard provides a real-time enterprise view of every historical assessment stored in PostgreSQL.

Current capabilities include:

- Claim & Clinical Evidence
- Verdict Badge
- Regulatory Risk Level
- Evidence Quality
- Confidence Progress Bar
- AI Scientific Reasoning
- Missing Information
- Suggested Compliant Revision
- Historical Assessment History

Since every assessment is persisted during inference, the dashboard requires **zero additional AI calls**, making analytics extremely fast and inexpensive.

---

# Database Design

The application persists both the submitted marketing claim and the AI-generated regulatory assessment. A one-to-one relationship ensures every claim has exactly one assessment while keeping the schema extensible for future workflow features.

```mermaid
erDiagram

    Claim ||--|| Assessment : "has one"

    Claim {
        string id PK
        string claimText
        text evidence
        datetime createdAt
    }

    Assessment {
        string id PK
        boolean isJustified
        float confidenceScore
        text reasoning
        string evidenceQuality
        string riskLevel
        string[] missingInformation
        text suggestedRevision
        datetime createdAt
        string claimId FK
    }
```

## Entity Description

### Claim

Stores the proposed marketing claim together with the submitted clinical evidence.

| Column | Type | Description |
|---------|------|-------------|
| id | String | Primary Key |
| claimText | String | Proposed marketing claim |
| evidence | Text | Clinical study evidence |
| createdAt | DateTime | Submission timestamp |

---

### Assessment

Stores the structured AI evaluation generated by Gemini.

| Column | Type | Description |
|---------|------|-------------|
| id | String | Primary Key |
| isJustified | Boolean | Whether evidence supports the claim |
| confidenceScore | Float | AI confidence (0–1) |
| reasoning | Text | Scientific explanation |
| evidenceQuality | String | STRONG / MODERATE / WEAK |
| riskLevel | String | LOW / MEDIUM / CRITICAL |
| missingInformation | String[] | Missing evidence required for validation |
| suggestedRevision | Text (Nullable) | Compliance-safe rewritten claim |
| createdAt | DateTime | Assessment timestamp |
| claimId | String | Foreign Key → Claim |
---

# Getting Started

## Backend

```bash
cd backend

npm install

cp .env.example .env

npx prisma migrate dev

npm run start:dev
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# License

This project was developed as a technical assessment demonstrating full-stack application architecture, AI integration, structured LLM outputs, regulatory workflow automation, and enterprise-grade dashboard analytics.
