<div align="center">

<img src="./client/src/assets/RepoLensLogo.svg" alt="RepoLens Logo" width="72" height="72" />

# RepoLens V3 — Signal & Structure

**See Beyond the Code.**  
*A deterministic static analysis, security posture, dependency graph, and AI-assisted code intelligence platform.*

<p align="center">
  <img src="https://img.shields.io/badge/React-19-111310?style=for-the-badge&logo=react&logoColor=D5FF45" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-111310?style=for-the-badge&logo=vite&logoColor=D5FF45" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Three.js-R3F%20%2B%20GSAP-111310?style=for-the-badge&logo=threedotjs&logoColor=D5FF45" alt="Three.js & GSAP" />
  <img src="https://img.shields.io/badge/Node.js-Express%205-111310?style=for-the-badge&logo=nodedotjs&logoColor=D5FF45" alt="Express 5" />
  <img src="https://img.shields.io/badge/Tree--sitter-CST%20Engine-111310?style=for-the-badge&logo=tree&logoColor=D5FF45" alt="Tree-sitter CST" />
  <img src="https://img.shields.io/badge/Prisma%206-PostgreSQL-111310?style=for-the-badge&logo=prisma&logoColor=D5FF45" alt="Prisma 6 & PostgreSQL" />
</p>

**[Live Deployment → repo-lens-lovat.vercel.app](https://repo-lens-lovat.vercel.app/)**

</div>

---

## Table of Contents

- [Overview](#overview)
- [Core Philosophy: Deterministic Code First](#core-philosophy-deterministic-code-first)
- [Features](#features)
- [Design System & 3D Experience (RepoLens V3)](#design-system--3d-experience-repolens-v3)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Testing & Verification](#testing--verification)

---

## Overview

**RepoLens** is a full-stack **Code Intelligence Platform** built to measure repository health transparently, visualize module dependencies at scale, detect SAST and package vulnerabilities, and explain complex files without black-box heuristics.

> **Language Support:** Deterministic CST extraction, complexity profiling, and dependency graph parsing target **JavaScript and TypeScript** (`JS / JSX / TS / TSX` via `tree-sitter-javascript`, `tree-sitter-typescript`, and `@babel/parser`).

---

## Core Philosophy: Deterministic Code First

Unlike generic "AI wrappers" that dump raw repositories into an LLM prompt, RepoLens separates **measurement** from **summarization**:

1. **Deterministic Backend Pipeline (`/scan`):**
   - **Tree-sitter CST Extraction (`CSTDataExtractor`, `ComplexityAnalyzer`):** Computes LOC, function counts, average/largest function sizes, nesting depth, cyclomatic complexity, cognitive complexity, duplicate code indicators, and dead-code markers.
   - **Dependency Graph Analyzer (`DependencyAnalyzer`):** Maps local file imports and external npm packages, computes fan-in/fan-out hotspots, and detects circular dependency cycles.
   - **SAST + Secret Detection (`SASTEngine`, `SecretDetector`):** Evaluates structural rules (`EvalRule`, `CommandInjectionRule`, `SqlInjectionRule`, `DangerousHtmlRule`, `PathTraversalRule`, `WeakCryptoRule`, `InsecureRandomRule`, `PrototypePollutionRule`, `UnsafeDynamicImportRule`, `InsecureStorageRule`, `DataFlowTaintRule`) and entropy/pattern secrets.
   - **OSV Advisory Audit (`dependencyVulnerability.service.js`):** Queries `package.json` dependencies against Open Source Vulnerabilities (OSV) records for CVEs/GHSAs and fixed versions.
   - **Weighted Scoring Engines (`scoringEngine.service.js`, `securityScoring.service.js`):** Computes transparent 0–100 composites (**35% Maintainability · 35% Security · 20% Architecture · 10% Documentation**).
2. **AI Synthesis Layer (`OpenRouter`):**
   - Receives structured, compact JSON scan summaries rather than whole raw repositories—eliminating context-window bloat and keeping deterministic findings distinctly separated from AI-generated architectural guides and remediation suggestions.

---

## Features

- **Intelligence Dashboard (`/dashboard`)** — Aggregated KPI metrics with count-up animations, weighted composite health ring (`35/35/20/10`), severity donut & bar charts, health score trend sparkline, and recent scan activity.
- **Repository Explorer (`/repositories` & `/repositories/:owner/:repo`)** — Searchable, sortable, filterable GitHub repository inventory synced via Octokit, live tech-stack inspection, and one-click full scan initiation.
- **Interactive Scan Reports (`/scan/:id`)** — Tabbed breakdown covering Overview, Health Score Deductions, Architecture, Files, Security, Dependencies, AI Documentation, and contextual AI Assistant Q&A.
- **Dependency Graph Workspace (`/dependencies` & `/scan/:id?tab=architecture`)** — ReactFlow 12 canvas with **4 layout engines**:
  - **ELK.js Hierarchical** (configurable node/layer spacing)
  - **d3-force Force-Directed** clustering
  - **Radial Focus** around a selected node
  - **Folder Grouping** container bounds
  - Includes node search, role classification filtering, focus neighbourhood isolation, cycle highlights, external package toggle, collapsible node inspector, minimap, fullscreen mode, and full-graph **SVG & PNG export** (`html-to-image`).
- **IDE Code Explorer (`/explorer`)** — Three-pane workspace (lazy GitHub file tree / manual paste or upload, syntax-highlighted line viewer with deep-link jump to line via `?owner=&repo=&file=&line=`, and function/security finding inspection).
- **Security Posture (`/security`)** — Cross-repository vulnerability ledger grouped by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), category filters (`SAST`, `DEPENDENCY`, `SECRET`, `CONFIG`), and direct deep links into Code Explorer.
- **Historical Scan Comparison (`/compare` & `/analysis`)** — Side-by-side comparison of any two stored PostgreSQL scans showing health deltas, complexity shifts, and resolved vs. newly introduced findings.
- **Universal Command Palette (`Cmd/Ctrl + K` & `G D` / `G R` / `G A`)** — Search across repositories, historical scans, analyzed files, findings, navigation targets, and theme toggles.

---

## Design System & 3D Experience (RepoLens V3)

RepoLens V3 uses the **Signal & Structure** visual system across both its public site and authenticated workstation:

- **Palette & Dual Theme (`ThemeContext.jsx` + `index.css`):** Supports **Dark (`Obsidian Studio` — `#111310` canvas, `#181B16` surface, `#34372F` Graphite hairlines, `#F0EBDD` Bone ink, `#D5FF45` Signal Lime, `#E47C50` Burnt Orange, `#7772B8` Electric Violet)**, **Light (`Warm Bone Editorial` — `#F0EBDD` canvas, `#FAF8F2` surface, `#CFC8B6` borders)**, and **System** modes persisted before first paint without flash.
- **Three-Voice Typography:** `Space Grotesk` (display headings & telemetry figures), `Instrument Sans` (UI copy & tables), and `IBM Plex Mono` (coordinate badges, code viewer, file paths, and metrics).
- **Lazy-Loaded 3D Scenes (`Components/three/`):** Built with `three`, `@react-three/fiber` v9, and `@react-three/drei` v10 (`RepositorySphereScene` with curved `QuadraticBezierCurve3` dependency filaments & `OrbitControls`, `DependencyClusterScene`, and `SecurityShieldScene`). Automatically clamps DPR, pauses rendering offscreen via `IntersectionObserver`, and falls back to `BlueprintFallback` if WebGL is unavailable.
- **Motion System (`GSAP 3 + ScrollTrigger + Lenis`):** Scrubbed scroll parallax, pipeline sweeps, dashboard count-ups, chart draws, and `<main>`-scoped workspace reveals (`useWorkspaceScrollReveal`)—all honoring `prefers-reduced-motion` and never interfering with ReactFlow canvas transforms.

---

## Tech Stack

### Frontend (`/client`)

| Technology | Version / Role |
| :--- | :--- |
| **React & React DOM** | `19.2.x` UI runtime |
| **Vite (Rolldown)** | `8.0.x` build tool & dev server |
| **Tailwind CSS & `@tailwindcss/vite`** | `4.3.x` utility engine + CSS custom tokens |
| **React Router DOM** | `7.17.x` client routing |
| **ReactFlow (`@xyflow/react`)** | `12.11.x` interactive node/edge canvas |
| **ELK.js / d3-force / Dagre** | Graph layout algorithms |
| **Three.js / `@react-three/fiber` / `drei`** | Lazy-loaded WebGL architecture & shield scenes |
| **GSAP (`@gsap/react`) & Lenis** | ScrollTrigger choreography, micro-interactions, smooth landing scroll |
| **Axios & `@react-oauth/google`** | Cookie JWT API client (with auto refresh) & Google OAuth |
| **`html-to-image` & `react-markdown`** | Full-canvas SVG/PNG export & rendered AI documentation |

### Backend (`/server`)

| Technology | Version / Role |
| :--- | :--- |
| **Node.js & Express** | `5.2.x` REST API & async scan orchestration |
| **Tree-sitter (`tree-sitter`, JS/TS grammars)** | `0.25.x` / `0.23.x` Concrete Syntax Tree parsing |
| **`@babel/parser` & `@babel/traverse`** | AST utilities |
| **Prisma & PostgreSQL** | `6.19.x` ORM, schema migrations, relational telemetry |
| **Octokit** | `5.0.x` GitHub API & file tree retrieval |
| **JSON Web Token & `bcryptjs`** | Dual-token (`httpOnly` cookie access + refresh) session auth |
| **Google Auth Library & OpenRouter (Axios)** | OAuth verification & AI summary/chat generation |

---

## Project Structure

```text
RepoLens/
├── README.md
├── client/
│   ├── index.html                  # Zero-FOUC theme/density bootstrap + Google Fonts
│   ├── vite.config.js              # Vite 8 + Tailwind CSS v4 + COOP headers
│   └── src/
│       ├── assets/RepoLensLogo.svg # Chamfered Obsidian/Bone/Signal Lime SVG emblem
│       ├── context/                # AuthContext, ThemeContext, ToastContext
│       ├── hooks/                  # useAuth, useTheme, usePrefersReducedMotion, useWorkspaceScrollReveal
│       ├── services/api.js         # Axios instance + 401 token refresh queue
│       ├── utils/                  # motion.js, highlightCode.jsx
│       ├── Components/
│       │   ├── Landing/            # Hero, Philosophy, Pipeline, EditorMockup, Dependency, Security, Complexity, Comparison, Stack, CTA, Footer, ScrollDock
│       │   ├── brand/              # TechGrid, HalftoneGraphic, SectionIndex, SplitHeadline, MagneticButton
│       │   ├── three/              # SceneWrapper, ThreeCanvasHost, RepositorySphereScene, DependencyClusterScene, SecurityShieldScene, BlueprintFallback
│       │   ├── common/             # DashboardLayout, Sidebar, DashboardNavbar, Navbar, ThemeSwitcher, ProtectedRoute
│       │   ├── graph/              # DependencyGraphWorkspace, GraphToolbar, GraphDetailsPanel, GraphFileNode, FolderGroupNode, DependencyEdge, 4 layout engines
│       │   └── ui/                 # Badge, Button, Card, StatCard, DataTable, Tabs, Dialog, FilterBar, GlobalSearch, HealthScoreBreakdown, SeverityChart, SparkLine
│       └── pages/                  # Home, Auth, Dashboard, Repositories, RepoExplorer, AnalysisHistory, CompareScans, V15Dashboard, CodeExplorer, SecurityPosture, DependenciesWorkspace, SettingsPage
└── server/
    ├── server.js                   # Express 5 entry, CORS, /health, /health/ai, route mounts
    ├── prisma/schema.prisma        # PostgreSQL schema (12 models + AuthProvider enum)
    ├── tests/                      # 8 node:test suites (77 tests)
    └── src/
        ├── analysis/               # TreeSitterParser, ParserRegistry, CSTDataExtractor, ComplexityAnalyzer, DependencyAnalyzer, RuleEngine, SASTEngine, SecretDetector, FindingNormalizer
        ├── controllers/            # user, repos, analysis, scan controllers
        ├── middleware/             # verifyJWT, verifyGoogleToken
        ├── routes/                 # user.route, repos.route, analysis.route, scan.routes
        └── services/               # scanner, staticAnalysis, dependencyGraph, dependencyVulnerability, scoringEngine, securityScoring, github, aiAssistant, auth
```

---

## System Architecture

```mermaid
graph TD
    subgraph Client [React 19 + Vite 8 + R3F + GSAP]
        L[Landing Page + 3D Scenes]
        D[Workstation Shell + Dashboard]
        G[ReactFlow + ELK / d3-force Graph]
        E[3-Pane Code Explorer + Global Search]
    end

    subgraph Server [Node.js + Express 5]
        A[JWT & OAuth Auth /auth]
        R[GitHub Octokit Service /repos]
        S[Async Scanner Pipeline /scan]
        T[Tree-sitter CST + Complexity + RuleEngine]
        V[SASTEngine + SecretDetector + OSV API]
        H[Scoring Engines 35/35/20/10]
    end

    subgraph Storage [PostgreSQL via Prisma 6]
        DB[(Scans, Metrics, Findings, DependencyGraph, HealthScore)]
    end

    subgraph AI [OpenRouter]
        LLM[Architectural & File Summarization]
    end

    Client -- HTTPS + httpOnly JWT Cookies --> Server
    R --> S
    S --> T
    S --> V
    T --> H
    V --> H
    H --> DB
    DB -- Compact Metadata JSON --> LLM
    LLM -- Structured Summaries --> Client
```

---

## Database Schema

Defined in [`server/prisma/schema.prisma`](file:///c:/Users/adtsh/Documents/Projects/RepoLens/server/prisma/schema.prisma):

- **`User`**: Custom/Google/GitHub identity (`AuthProvider`), hashed password, OAuth IDs/tokens, `appRefreshToken`.
- **`Repository`**: Linked GitHub repo metadata (`name`, `fullName`, `githubRepoId`, `repoUrl`, `isPrivate`, `language`).
- **`RepositoryScan`**: Scan lifecycle (`SCANNING`, `ANALYZING`, `COMPLETED`, `FAILED`), file counts, `startedAt` / `completedAt`.
- **`RepositoryFile` & `FileClassification` & `FileMetrics`**: Per-file extension, size, role type, LOC, function/component/hook counts, average/largest function length, nesting depth, `cyclomaticComplexity`, `cognitiveComplexity`, `duplicateCodeBlocks`, `deadCodeIndicators`, and `contentHash`.
- **`SecurityFinding` & `Finding`**: Legacy + normalized RuleEngine findings across `SECURITY`, `DEPENDENCY`, `COMPLEXITY`, `CODE_QUALITY`, and `ARCHITECTURE` with `cwe`, `cve`, `cvss`, exact line spans, `evidence`, and `recommendation`.
- **`DependencyGraph`**: Serialized `nodes`, `edges`, circular `cycles`, fan-in `hotspots`, and summary `metrics`.
- **`HealthScore`**: Composite `overall`, weighted pillars (`maintainability`, `security`, `architecture`, `documentation`), plus standalone `securityScore`, `securityGrade`, and `securityBreakdown`.
- **`ArchitectureModel`, `OnboardingGuide`, `FileDocumentation`**: Layer summaries (`frontendLayer`, `apiLayer`, `serviceLayer`, `dataLayer`, `authLayer`), onboarding entry points, and persisted file docs.

---

## API Reference

All API routes run on the backend base URL (default `http://localhost:3000`). Protected routes verify `httpOnly` JWT cookies via `verifyJWT.middleware.js`.

### Health
- `GET /health` — Service health & timestamp.
- `GET /health/ai` — Verifies OpenRouter connectivity without exposing keys.

### Auth (`/auth`)
- `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `POST /auth/refresh`
- `POST /auth/google` — Google ID/access token sign-in.
- `GET /auth/github` · `GET /auth/github/callback` — GitHub OAuth flow.
- `GET /auth/me` — Hydrate current authenticated session.

### Repositories (`/repos`)
- `GET /repos` — List authenticated user's GitHub repositories.
- `GET /repos/:owner/:repo` — Repository metadata.
- `GET /repos/:owner/:repo/files` — Lazy directory/file tree loader (`?path=`).
- `GET /repos/:owner/:repo/tech-stack` — Dependencies and npm scripts overview.

### Repository Scans (`/scan`)
- `POST /scan` — Start background full repository scan (`{ owner, repoName }`).
- `GET /scan/:id/status` — Poll background scan progress.
- `GET /scan/:id/files` — Paginated/filtered file metrics list for a scan.
- `GET /scan/:id` — Full scan payload (metrics, health, graph, findings, architecture, onboarding).

### Analysis & Intelligence (`/analysis`)
- `POST /analysis/run` — Execute repository analysis pipeline.
- `POST /analysis/manual` — Single-file analysis from pasted source.
- `POST /analysis/explore` · `POST /analysis/explore-repo` — Deep-dive file inspector (line-level security & function breakdown).
- `POST /analysis/generate-docs` — Generate repository documentation markdown.
- `POST /analysis/ask` — Contextual AI assistant chat scoped to a scan ID.
- `GET /analysis/dashboard-stats` — Aggregated KPIs, severity counts, recent scans, and health trends.
- `GET /analysis/history` — User's historical scan log.
- `GET /analysis/compare?a=<scanId>&b=<scanId>` — Side-by-side scan comparison.
- `GET /analysis/search?q=<query>` — Unified global search across scans, files, and findings.
- `GET /analysis/repo/:repoId/latest/{metrics|health|graph|security|onboarding|findings}` — Latest scan slices per repository.
- `GET /analysis/:id` — Single analysis record by ID.

---

## Getting Started

### Prerequisites
- **Node.js 20+** (`client/package.json` specifies `>=20.0.0`)
- **PostgreSQL** instance
- **GitHub OAuth App** (for repo scanning) and **Google OAuth Client ID** (optional, for Google sign-in)
- **OpenRouter API Key**

### 1. Clone & Install
```bash
git clone https://github.com/adtshrm007/RepoLens.git
cd RepoLens

# Install Backend Dependencies
cd server
npm install

# Install Frontend Dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

**`server/.env`**
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/repolens
CLIENT_URL=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=7d

GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id

OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4o-mini
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

### 3. Push Schema & Run Locally
```bash
# Terminal 1 — Backend
cd server
npx prisma generate
npx prisma db push
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

---

## Testing & Verification

### Backend Unit Tests (`/server`)
```bash
cd server
npm test
```
Runs 8 `node --test` suites covering Tree-sitter cognitive & cyclomatic complexity, FindingNormalizer deduplication, RuleEngine thresholds, SAST rules, SecretDetector, OSV vulnerability mapping, and SecurityScoringEngine (77 test cases).

### Frontend Build & Lint (`/client`)
```bash
cd client
npm run build
npm run lint
```

---

<div align="center">
  <p>Built with React 19, Three.js, GSAP, ReactFlow, Tree-sitter CST, Express 5, and Prisma 6.</p>
</div>
