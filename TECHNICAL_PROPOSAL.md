# Claims Intelligence Engine — Technical Architecture & Strategy Proposal

## 1. Business process understanding

The cosmetics industry has strict rules (like the FDA or EMA). Any claims made on packaging or in ads must be backed by real science and clinical trials.

**The Problem:**
1.  **R&D / Science:** Scientists make a product and test it. They write long reports with exact numbers (like "18.4% less wrinkle depth in 60 people over 8 weeks").
2.  **Marketing:** The marketing team writes catchy claims for the box (like "Reduces wrinkles by 30% in 4 weeks").
3.  **Legal Check (The Slow Part):** A legal reviewer has to read the study and the claim to see if they match. Doing this by hand takes a long time, leads to mistakes, and slows down the product launch. Also, approving a fake claim can lead to lawsuits.

**The Solution:**
Our tool acts as a fast, automated checker. It compares the marketing claim against the science data, points out missing info, grades the legal risk, and suggests safer wording. It changes a slow manual check into a fast system where a human just needs to approve the final result.

## 2. Research performed designing the solution

Before picking the tools for this project, we looked at a few options to balance speed, reliability, and accuracy.

*   **AI Tools: LangChain vs. Native SDK**
    *   *Research:* We compared using LangChain against the standard Google AI SDK.
    *   *Decision:* We chose the standard SDK for this first version. LangChain adds extra layers we don't need for a simple task. Using the standard SDK with Gemini's built-in JSON tools makes the app faster and keeps the code simple.
*   **Reading Data: PDF Uploads vs. Text Boxes**
    *   *Research:* We looked at tools to read text straight from PDF clinical studies.
    *   *Decision:* Clinical PDFs have messy layouts with tables and footnotes. This confuses PDF readers and makes the AI give bad answers. For now, we are using a simple text box. This lets us test the main feature (can the AI check the claim?) without worrying about PDF reading issues.
*   **Getting the Right Data Shape: Prompting vs. API Schemas**
    *   *Research:* We tried asking the AI nicely to "return a JSON object" versus forcing a strict shape at the API level.
    *   *Decision:* Just asking the AI often leads to broken formatting or missing data. We used Gemini's strict JSON schema feature instead. This forces the AI to give us the exact fields we need (like Risk Level or Missing Info) every single time, which stops the app from crashing.

## 3. Technical architecture justification

The app uses a modern, separated tech stack (TypeScript) that is safe, predictable, and easy to update.

### Frontend (React + Vite + Tailwind CSS)
*   **UI Components:** The design is built using small, reusable pieces (like the `ResultCard` or `DashboardTable`). This makes it easy to test and reuse code.
*   **Safe Data Loading:** The UI is built so it won't crash if data is missing. Because we added new fields like `evidenceQuality` later on, the code provides fallback empty values (`const missingInfo = assessment.missingInformation || []`) so old database records still load fine.
*   **Styling:** We use Tailwind CSS to keep the design consistent. We mix and match CSS classes in the code to change badge colors without needing heavy extra styling files.

### Backend (NestJS + Prisma + PostgreSQL)
*   **NestJS:** We picked this Node.js framework because it forces good organization and works perfectly with TypeScript. This makes it easy to add enterprise features like user logins and admin roles later.
*   **Prisma & PostgreSQL:** A relational database fits our data perfectly (One Claim links to One Assessment). PostgreSQL can store lists of text natively (`String[]`), which is exactly how the AI returns the "missing information" list.
*   **Simple Request Flow:** The current version is direct and simple. The frontend asks the backend, and the backend asks the AI. Because Gemini is fast enough, showing a simple loading spinner works fine for the user.

## 4. Product roadmap if you had ample time and no boundaries

If we had unlimited time and budget, this tool would grow into a massive, automated legal platform.

### Phase 1: Reading Documents Automatically
*   **What to do:** Let users upload Word or PDF files instead of pasting text.
*   **Tech:** Use tools like AWS Textract to pull text and tables right out of the clinical documents automatically.

### Phase 2: Multi-Step AI Workflow
*   **What to do:** Change the single AI check into a team of AI agents using LangGraph.
*   **Tech:**
    *   *Agent 1 (The Scientist):* Reads the study and lists the facts.
    *   *Agent 2 (The Lawyer):* Checks the marketing claim against the facts and legal rules.
    *   *Agent 3 (The Copywriter):* Writes 5 new, safe claims for different places like Instagram or TV.

### Phase 3: Company Memory (RAG)
*   **What to do:** Remember every claim the company has ever checked to keep things consistent.
*   **Tech:** Add a Vector Database. When a new claim comes in, the system checks old records. It warns you if you are making a claim that goes against an old product's study, or finds old studies that might help support the new claim.

### Phase 4: Direct Integrations
*   **What to do:** Put the AI tool right where people do their work.
*   **Tech:** Build plugins for design apps like Figma. When a designer types a claim onto a 3D box design, a red or green line appears under the text to show if it's legally safe, before they even save the file.

## 5. Deployment & DevOps Strategy

To move this app from a local computer to the real world safely, we would set up the servers and code updates like this:

### 1. Frontend Hosting (React / Vite)
*   **Setup:** The website files (HTML, CSS, JS) will live on **AWS S3** and load fast around the world using **AWS CloudFront** (or just use **Vercel**).
*   **Why:** This makes the website load instantly for users anywhere and keeps the frontend separate from the backend server.

### 2. Backend Server (NestJS API)
*   **Setup:** We will put the backend code into a **Docker** container so it runs exactly the same everywhere.
*   **Serverless Compute:** We will run it on **AWS ECS** or **Google Cloud Run**.
*   **Why:** This lets the server handle lots of traffic automatically (like when marketing uploads a hundred claims at once) without us having to manage the computer hardware.

### 3. Database & Passwords
*   **Database:** Move from a local database to a managed one like **AWS RDS** or **Neon**. These handle backups and keep the data safe automatically.
*   **Passwords:** The database URL and the Gemini API key should never be saved in the regular code files. We will use **AWS Secrets Manager** to inject them safely when the app runs.

### 4. Code Updates (GitHub Actions)
A good pipeline is needed to release code safely.
*   **Testing:** Every time a developer tries to add code, GitHub will automatically check for code errors and run tests.
*   **Going Live:** When the code is approved, the system will automatically build the new frontend and push the new backend to the live servers without the website ever going down.
