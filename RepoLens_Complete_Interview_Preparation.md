# 🔭 RepoLens Complete Interview Preparation Handbook
### *The Exhaustive, Code-Verified Engineering Guide for Senior & Staff-Level Technical Interviews*

Welcome to the official, project-specific interview preparation handbook for **RepoLens V2**.

This guide was generated through an exhaustive, line-by-line inspection of the actual RepoLens repository. It is designed to help you defend every architectural decision, algorithmic formula, and resume claim with mathematical precision and engineering honesty—without relying on memorized or invented answers.

---

## 🗺️ Master Navigation & Handbook Index

The handbook is organized into **11 comprehensive modules** located in [`docs/interview_prep/`](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/):

| Module | Title | Primary Interview Topics Covered |
|:---|:---|:---|
| [**Module 01**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/01_Architecture_and_Project_Deep_Dive.md) | **Architecture & Project Deep Dive** | Product overview, 30s/60s/3m pitches, technical contributions, the hardest implementation bug, and the complete 13-stage end-to-end execution lifecycle. |
| [**Module 02**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/02_Tree_Sitter_and_Code_Analysis.md) | **Tree-sitter & Code Metrics** | Concrete Syntax Trees (CST), GLR error recovery, LOC counting, McCabe cyclomatic complexity, SonarSource cognitive complexity, and Type-2 duplicate block detection. |
| [**Module 03**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/03_Dependency_Graphs_and_Algorithms.md) | **Dependency Graphs & Algorithms** | Directed graph construction, relative/extension path resolution, DFS 3-state cycle detection ($O(V+E)$), Afferent/Efferent coupling (Fan-In/Fan-Out), and ReactFlow rendering. |
| [**Module 04**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/04_Security_and_OSV.md) | **Security Scanner & Google OSV** | 11 AST-based SAST rules, intra-procedural scope taint tracking, Shannon entropy secret detection ($H > 3.5$), and Google OSV batch dependency scanning. |
| [**Module 05**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/05_Database_Backend_and_OAuth.md) | **Database, Backend & OAuth** | PostgreSQL & Prisma 6 schema (13 models), JSON vs normalized tables, N+1 query elimination via Prisma aggregate, Express 5 middleware, IDOR protection, and GitHub OAuth with refresh token rotation. |
| [**Module 06**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/06_AI_Integration_and_Token_Efficiency.md) | **AI Integration & 98% Token Reduction** | Dual architecture (V1 single file vs V2 full repo), audit and mathematical defense of the ~98% token reduction claim ($100\text{k} \to 1.7\text{k}$), OpenRouter fallback models, and grounded AI chat. |
| [**Module 07**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/07_Health_Score_and_Scan_Comparison.md) | **Health Scoring & Scan Comparison** | The 4-pillar Health Score formula ($\text{Maintainability } 35\%, \text{ Security } 30\%, \text{ Architecture } 25\%, \text{ Documentation } 10\%$), standalone 0–100 security grades, and side-by-side scan regression diffs. |
| [**Module 08**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/08_Frontend_and_ReactFlow.md) | **React 19 & Frontend Architecture** | React 19, Vite 8, ReactFlow v12 canvas, Axios response interceptor with token refresh queueing, focus mode, and vector SVG exports. |
| [**Module 09**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/09_Testing_Deployment_and_System_Design.md) | **Testing, Deployment & System Design** | Asynchronous in-process Promise pipeline, 77 unit tests in `node:test`, Vercel/Node deployment, and scaling system designs (BullMQ + Redis, monorepo sharding, microVM sandboxes). |
| [**Module 10**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/10_Code_Level_Walkthroughs_and_Resume_Defense.md) | **Code Walkthroughs & Resume Defense** | Line-by-line code traces, the Resume Claim Verification Audit table, and behavioral leadership frameworks. |
| [**Module 11**](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/11_Adversarial_Interviews_and_Rapid_Revision.md) | **Adversarial Drills & Rapid Revision** | Multi-turn adversarial mock interviews, Top 30 must-know questions, Top 20 memorization constants, Top 15 mistakes to avoid, and the last-day revision checklist. |

---

## 🏛️ System Architecture Blueprint

```mermaid
graph TD
    subgraph Client [Frontend — React 19 + Vite 8]
        A[Dashboard & Health Cards] --> B[ReactFlow Canvas @xyflow/react]
        A --> C[Global Command Palette ⌘K]
        A --> D[Compare Scans ⚖]
        A --> E[Grounded AI Assistant]
    end

    subgraph Server [Backend — Node.js + Express 5]
        F[Auth & JWT Middleware] --> G[ScannerService / ScanController]
        G --> H[GitHub REST / Trees API]
        G --> I[ClassificationService]
        G --> J[TreeSitterParser C-Bindings]
        J --> K[CSTDataExtractor]
        K --> L[ComplexityAnalyzer CC & Cognitive]
        K --> M[DependencyAnalyzer Graph & Cycles]
        K --> N[SASTEngine 11 AST Rules]
        K --> O[SecretDetector Shannon Entropy]
        G --> P[Google OSV Batch API]
        L & M & N & O & P --> Q[ScoringEngineService & SecurityScoringEngine]
    end

    subgraph Database [PostgreSQL via Prisma 6]
        R[(13 Models: User, Repository, Scan, File, Metrics, Findings, Graph, Health)]
    end

    subgraph AI [OpenRouter AI Layer]
        S[generateV1_5Insights ~1.7k Tokens]
        T[AIAssistantService Grounded Chat]
    end

    Client -- HTTP Requests & Polling (3s) --> Server
    Server -- Prisma Client (Aggregations & Transactions) --> Database
    Database -- Structured JSON Context --> AI
    AI -- JSON Documentation & Answers --> Client
```

---

## 💎 The Core Verification Manifesto: Ground Truth vs Assumptions

When interviewing, always maintain the distinction between what is **directly implemented** and what is a **recommended production improvement**:

1. **Deterministic Static Analysis (Verified):**
   - Implemented via Tree-sitter C-bindings (`tree-sitter-javascript` and `tree-sitter-typescript`).
   - Parses code into a Concrete Syntax Tree with automated `ERROR` node recovery.
   - Calculates McCabe cyclomatic complexity and SonarSource cognitive complexity while skipping nested function closures.

2. **Dependency Graph & Cycle Detection (Verified):**
   - Maps cross-file ES/CommonJS imports into an adjacency list.
   - Detects circular dependency cycles using Depth-First Search (DFS) with recursion stacks (`visited`, `onStack`, `stackArr`).
   - Identifies Top 5 Hotspot files based on Fan-In.

3. **Security Scanning & Entropy Detection (Verified):**
   - 11 AST-based security rules (SQL injection via template literals, command injection, path traversal, prototype pollution, weak crypto, dangerous HTML, insecure random numbers).
   - Shannon Entropy secret scanner ($H > 3.5$, length $\ge 12$) with automatic secret masking.

4. **Google OSV Dependency Scanning (Verified with Scope):**
   - Sends batch POST queries to `https://api.osv.dev/v1/querybatch`.
   - *Limitation to State Honestly:* Scans direct dependencies in `package.json`; does not currently parse `package-lock.json` for transitive dependencies.

5. **Asynchronous Background Processing (Verified Implementation):**
   - Implemented as an **in-process floating Promise on the Node.js event loop** with client-side polling every 3 seconds.
   - *Limitation to State Honestly:* Does not use BullMQ, Redis, or Celery. Redis/BullMQ is our proposed system design for 10,000+ concurrent scans.

6. **The ~98% Token Reduction Claim (Verified Interpretation):**
   - Represents an **architectural payload compression ratio**: a 20,000-line raw codebase ($\approx 100,000$ tokens) is compressed into a structured JSON summary ($\approx 1,700$ tokens) sent to the LLM.
   - *Limitation to State Honestly:* Token usage is not currently logged as a counter in a PostgreSQL table.

7. **Database Models (Verified):**
   - The Prisma schema contains **13 models** (summarized on resumes as 7 core business entities: User, Repository, Scan, File, Metric, Finding, Graph).

8. **OAuth Security (Verified Finding to Proactively Discuss):**
   - Dual-token session management with HTTP-only cookies and refresh token rotation.
   - *Honest Flaw to Cite:* The current `githubLogin` redirect URL omits the OAuth `state` parameter; you can proactively explain how to fix this with an HMAC state cookie to protect against login CSRF.

---

## ⏱️ Recommended Study Roadmap

### 3-Day Comprehensive Master Plan
- **Day 1: Architecture & Compiler Fundamentals**
  - Read [Module 01: Project Overview & Architecture](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/01_Architecture_and_Project_Deep_Dive.md).
  - Study [Module 02: Tree-sitter & Code Metrics](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/02_Tree_Sitter_and_Code_Analysis.md).
  - Study [Module 03: Dependency Graphs & Cycle Detection](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/03_Dependency_Graphs_and_Algorithms.md).
  - *Goal:* Be able to write the cyclomatic complexity decision points and DFS cycle detection on a whiteboard.

- **Day 2: Security, Database & AI Grounding**
  - Read [Module 04: SAST Security & OSV](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/04_Security_and_OSV.md).
  - Study [Module 05: Database Schema & OAuth](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/05_Database_Backend_and_OAuth.md).
  - Study [Module 06: AI Integration & Token Reduction](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/06_AI_Integration_and_Token_Efficiency.md).
  - Study [Module 07: Health Scoring & Scan Comparison](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/07_Health_Score_and_Scan_Comparison.md).
  - *Goal:* Memorize the Health Score weights ($35/30/25/10$), entropy threshold ($3.5$), and the 98% reduction calculation ($100\text{k} \to 1.7\text{k}$).

- **Day 3: Frontend, System Design & Adversarial Mock Drills**
  - Read [Module 08: React 19 & Frontend Architecture](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/08_Frontend_and_ReactFlow.md).
  - Study [Module 09: Testing, Deployment & System Design](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/09_Testing_Deployment_and_System_Design.md).
  - Review [Module 10: Code Walkthroughs & Resume Defense](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/10_Code_Level_Walkthroughs_and_Resume_Defense.md).
  - Practice [Module 11: Adversarial Drills & Rapid Revision](file:///c:/Users/adtsh/Documents/Projects/RepoLens/docs/interview_prep/11_Adversarial_Interviews_and_Rapid_Revision.md).
  - *Goal:* Run through the Top 30 must-know questions aloud without notes.

---

### 1-Hour Last-Minute Crunch Plan
1. Review **Module 11, Part C: Top 20 Implementation Constants to Memorize**.
2. Review **Module 11, Part D: Top 15 Common Mistakes to Avoid**.
3. Review **Module 11, Part E: Top 10 Weaknesses to Address Honestly**.
4. Read **Module 01, Q1.02: 30-second and 60-second elevator pitches**.
5. Check off the **Module 11, Part F: Last-Day Revision Checklist**.

---
*Good luck with your interviews! You are fully prepared to defend RepoLens with senior and staff-level depth.*
