<!-- =========================================================
     1. PROJECT HEADER
========================================================== -->

<div align="center">

# LearningTree

### A minimalist AI-powered interactive skill tree that transforms raw subject outlines into structured, ordered study roadmaps.

[![Live Demo](https://img.shields.io/badge/Live-Demo-0A0A0A?style=for-the-badge&labelColor=262626)](https://my-learning-tree.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-15-0A0A0A?style=for-the-badge&logo=nextdotjs&logoColor=FAFAFA&labelColor=171717)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0A0A0A?style=for-the-badge&logo=typescript&logoColor=FAFAFA&labelColor=171717)](https://www.typescriptlang.org)
[![Gemini API](https://img.shields.io/badge/Gemini-API-0A0A0A?style=for-the-badge&logo=googlegemini&logoColor=FAFAFA&labelColor=171717)](https://ai.google.dev)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-0A0A0A?style=for-the-badge&logo=github&logoColor=FAFAFA&labelColor=171717)](https://github.com/iamsaaddar/LearningTree)
[![License](https://img.shields.io/badge/License-MIT-0A0A0A?style=for-the-badge&labelColor=262626)](LICENSE)

<br />

`Black · White · Grey` &nbsp;·&nbsp; `Strict Outline-Only AI` &nbsp;·&nbsp; `Interactive Hexagon Canvas` &nbsp;·&nbsp; `Local-First Progress Tracking`

</div>

---

<!-- =========================================================
     2. TABLE OF CONTENTS
========================================================== -->

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Project](#running-the-project)
- [Project Structure](#project-structure)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Author](#author)

---

<!-- =========================================================
     3. PROJECT OVERVIEW
========================================================== -->

## Overview

**LearningTree** is a minimalist, monochrome web application designed to turn messy course syllabi, lecture lists, and raw study outlines into clean, interactive hexagon skill trees.

The application enables learners to paste any subject outline and receive a logically ordered, importance-weighted visual roadmap powered by the **Gemini API**—without adding hallucinated or unrelated filler topics. Users expand branches at their own pace, track completion with automatic progress roll-ups, and export JSON backups of their roadmaps.

It was built to replace static bulleted syllabi with a focused, distraction-free study canvas that keeps every topic and sub-topic grounded strictly in the material you actually need to learn.

### Project Objectives

- **Strict outline fidelity:** Organize only the topics and sub-topics present in the submitted outline—never invent external prerequisites or filler nodes.
- **Clarity over clutter:** Render a calm black, white, and grey hexagon canvas with collapsed-by-default branches and hover-only contextual notes.
- **Instant, zero-account persistence:** Save multiple subject trees and study progress locally in the browser using Zustand persistence.
- **Portable AI deployment:** Run seamlessly on AI Studio, Vercel, or any Node.js host using a server-side `GEMINI_API_KEY` and optional `GEMINI_MODEL` override.

### Project Information

| Attribute | Details |
|---|---|
| Project Name | LearningTree |
| Category | Web Application (Next.js App Router) |
| Development Status | Active / Working MVP |
| Project Type | Personal / Open Source |
| Live Application | [Open LearningTree](https://my-learning-tree.vercel.app/) |
| Repository | [github.com/iamsaaddar/LearningTree](https://github.com/iamsaaddar/LearningTree) |

---

<!-- =========================================================
     4. SCREENSHOTS AND DEMONSTRATION
========================================================== -->

## Screenshots

Visual previews of the application and its main interfaces.

| Interface | Preview |
|---|---|
| First-Visit Outline Prompt | ![Outline Prompt](docs/screenshots/outline-prompt.png) |
| Generating Tree Loader | ![Tree Loader](docs/screenshots/tree-loader.png) |
| Interactive Skill Tree Canvas | ![Skill Tree Canvas](docs/screenshots/canvas.png) |

### Live Demo

Explore the application:

[Open Live Application](https://my-learning-tree.vercel.app/)

No login or demo credentials are required—first-time visitors land directly on the **Paste Outline** prompt, and returning users automatically resume their saved trees from `localStorage`.

---

<!-- =========================================================
     5. KEY FEATURES
========================================================== -->

## Key Features

### Core Features

- **Strict Outline-Only AI Structuring:** Parses raw outlines, syllabi, or comma-separated topic lists via `POST /api/generate-tree`, strips administrative fluff (course codes, grading rubrics, dates, instructor names), deduplicates concepts, and orders topics left-to-right by logical flow and importance using only content from your outline.
- **Interactive Hexagon Skill-Tree Canvas:** Built with `@xyflow/react` v13 and a custom deterministic O(N) symmetric layout engine (up to 10 main spine topics, up to 3 levels deep, up to 5 children per node) with zero overlaps when fully expanded.
- **Smart Expand / Collapse with Preview Stubs:** Newly generated trees open with all branches collapsed behind interactive dashed preview stubs and `+N` child counts so large subjects stay readable. Click any hexagon body or stub to toggle its sub-tree.
- **Cascading Progress Tracking:** Click the top-right checkmark badge on any hexagon to mark it complete or incomplete, with top-down cascade to descendants and bottom-up status roll-up (`unstarted`, `in_progress`, `completed`) across parents and edges.
- **Hover-Only Context Notes:** Each hexagon reveals its importance level (`Critical`, `High`, `Medium`), a concise 1-sentence rationale explaining its placement, and interaction hints strictly while hovered (or keyboard-focused via `:focus-visible`), automatically collapsing when you click or move away.
- **First-Visit Outline Prompt:** Launches straight into the full-page **Paste Outline** screen when no saved trees exist, and resumes directly into the workspace HUD and canvas for returning users.

### Additional Features

- **Creative Wireframe Tree Loader:** Displays a minimalist monochrome tree progressively filling upward with a cycling status label and live percentage curve while the AI organizes your outline—closing the instant the response arrives.
- **Multi-Subject Management:** Create multiple roadmaps (`+ New Outline`), switch between them ordered by last update, inspect per-subject progress inside the dropdown, reset progress, or delete trees with inline confirmation.
- **JSON Backup Export:** Export any saved learning tree as a formatted `.json` file directly from the subject switcher dropdown.
- **Viewport Controls:** Bottom-left study controls provide a live zoom percentage readout, **Expand all**, **Collapse all**, and **Fit view**.

### User Experience

- Minimalist monochrome palette (`#0A0A0A` matte dot-grid canvas, `#121212`/`#161616` panels, `#262626`/`#404040` hairline borders, `#FAFAFA` white accents) paired with **Space Grotesk** and **JetBrains Mono**.
- Performance-tuned rendering using `onlyRenderVisibleElements`, a single shared SVG `<defs>` registry, isolated viewport subscriptions, and paused stroke animations while panning or zooming.
- Keyboard-accessible controls with `:focus-visible` focus rings and `Escape` dismissal for menus and modals.

---

<!-- =========================================================
     6. TECHNOLOGY STACK
========================================================== -->

## Technology Stack

The project is built using the following technologies:

| Category | Technology | Purpose |
|---|---|---|
| Framework | Next.js 15 (App Router) | Full-stack React framework & server API routes |
| Frontend Library | React 19 & TypeScript 5 | Strongly typed UI components |
| Interactive Canvas | `@xyflow/react` v13.1 | Pan, zoom, node/edge rendering & viewport controls |
| State Management | Zustand 5 (`persist` middleware) | Client state & `localStorage` persistence |
| AI Integration | `@google/genai` (Interactions API) | Server-side structured outline-to-tree generation |
| Validation | Zod 4 | Strict request & AI JSON schema validation |
| Styling | Tailwind CSS v4 & `tw-animate-css` | Monochrome utility-first styling |
| Motion & Icons | `motion` & `lucide-react` | Micro-transitions & UI iconography |
| Typography | `next/font/google` (`Space Grotesk`, `JetBrains Mono`) | Crisp sans + tabular monospace typography |
| Tooling | ESLint 9 (`eslint-config-next`) & PostCSS | Linting and CSS build pipeline |

---

<!-- =========================================================
     7. GETTING STARTED
========================================================== -->

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Ensure the following software is installed:

- **Node.js** `20.x` or newer
- **npm** (bundled with Node.js) — or **Bun** (lockfile included)
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/app/apikey)
- **Git**

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/iamsaaddar/LearningTree.git
```

**2. Navigate to the project directory**

```bash
cd LearningTree
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Copy `.env.example` to `.env.local` and add your Gemini API key:

```bash
cp .env.example .env.local
```

Then edit `.env.local` using the values described in [Environment Configuration](#environment-configuration).

**5. Start the development server**

```bash
npm run dev
```

Open your browser and visit:

`http://localhost:3000`

---

<!-- =========================================================
     8. ENVIRONMENT CONFIGURATION
========================================================== -->

## Environment Configuration

The application reads server-side environment variables from `.env.local` (locally) or your hosting provider's environment settings (production).

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
# GEMINI_MODEL="gemini-3.5-flash-lite"
APP_URL="http://localhost:3000"
```

### Environment Variables

| Variable | Description | Default | Required |
|---|---|---|---|
| `GEMINI_API_KEY` | Server-only API key for the Google Gemini Interactions API. Never prefix with `NEXT_PUBLIC_`. | — | **Yes** |
| `GEMINI_MODEL` | Optional override for the Gemini model name if your API key or host requires a different model. | `gemini-3.5-flash-lite` | No |
| `APP_URL` | Hosted application URL injected automatically by AI Studio at runtime. | — | No |

### Obtaining a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create or copy an existing Gemini API key.
3. Add it to `.env.local` as `GEMINI_API_KEY` (or in **Vercel → Project Settings → Environment Variables** / **AI Studio → Settings → Secrets**).

**Security notes:**

- Never commit `.env` or `.env.local` files to GitHub.
- Keep `.env.example` updated with placeholder values only.
- `GEMINI_API_KEY` is read exclusively in `/lib/gemini-client.ts` on the server and is never exposed to the browser.

---

<!-- =========================================================
     9. RUNNING THE PROJECT
========================================================== -->

## Running the Project

### Development Mode

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Production Start

```bash
npm run start
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server on port `3000` |
| `npm run build` | Compile and verify the production build |
| `npm run start` | Start the compiled production server |
| `npm run lint` | Run ESLint across the repository (`eslint .`) |
| `npm run clean` | Remove Next.js build artifacts (`next clean`) |

---

<!-- =========================================================
     10. PROJECT STRUCTURE
========================================================== -->

## Project Structure

```text
LearningTree/
│
├── app/
│   ├── api/
│   │   └── generate-tree/
│   │       └── route.ts              # Server-side Gemini outline parser endpoint
│   ├── globals.css                   # Tailwind v4 imports & monochrome surface tokens
│   ├── layout.tsx                    # Root layout, metadata & Google Fonts
│   └── page.tsx                      # App entry rendering ViewportShell
│
├── components/
│   ├── canvas/
│   │   ├── ElectricEdge.tsx          # Minimalist spine & branch connectors
│   │   ├── HexagonNode.tsx           # Pointy-top hex node, stub & hover-only tooltip
│   │   ├── LearningTreeCanvas.tsx    # React Flow canvas, pan/zoom & click wiring
│   │   ├── SharedSvgDefs.tsx         # Shared SVG gradient/marker registry
│   │   └── TreeNodeContext.tsx       # Decoupled expand/complete callbacks
│   ├── hud/
│   │   ├── BottomLeftHud.tsx         # Zoom readout, Expand all, Collapse all, Fit view
│   │   ├── OutlineModal.tsx          # Full-page & modal Paste Outline workflow
│   │   ├── TopLeftHud.tsx            # Brand mark, subject switcher, export & delete
│   │   ├── TopRightHud.tsx           # Completion progress bar & + New Outline CTA
│   │   └── TreeBuildingLoader.tsx    # Monochrome progressive tree-fill loader
│   └── shell/
│       └── ViewportShell.tsx         # First-visit routing, modal state & toast bar
│
├── hooks/
│   └── use-mobile.ts                 # Viewport breakpoint helper
│
├── lib/
│   ├── gemini-client.ts              # Server-only GoogleGenAI client factory
│   ├── gemini-schema.ts              # Strict outline-only prompt, JSON & Zod schemas
│   ├── tree-backup.ts                # Client JSON download helper
│   ├── tree-layout.ts                # Deterministic O(N) symmetric hexagon layout
│   ├── tree-status.ts                # Single-pass O(N) snapshot & immutable mutations
│   └── utils.ts                      # Tailwind class merging helper (cn)
│
├── store/
│   └── useLearningTreeStore.ts       # Zustand store persisted to localStorage
│
├── types/
│   └── learning-tree.ts              # Core TypeScript data contracts
│
├── docs/
│   └── screenshots/                  # README preview screenshots
│       ├── canvas.png
│       ├── outline-prompt.png
│       └── tree-loader.png
├── public/                           # Static assets
├── .env.example                      # Environment variable template
├── .gitignore
├── eslint.config.mjs                 # ESLint flat config
├── LICENSE                           # MIT License
├── next.config.ts                    # Next.js standalone build config
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

### Important Directories

| Directory | Responsibility |
|---|---|
| `app/api/` | Server-side route handlers protecting `GEMINI_API_KEY` |
| `components/canvas/` | React Flow nodes, edges, shared SVG `<defs>`, and canvas shell |
| `components/hud/` | Minimalist overlay HUD, outline input page/modal, and loading screen |
| `lib/` | Pure layout, status roll-up, Zod schema validation, and Gemini client helpers |
| `store/` | Persistent Zustand state store backed by `localStorage` |
| `types/` | Shared TypeScript interfaces for trees, nodes, and status states |

---

<!-- =========================================================
     11. SYSTEM ARCHITECTURE
========================================================== -->

## System Architecture

LearningTree uses a **local-first client architecture** paired with a **single stateless server API route** for AI outline structuring.

### Architecture Overview

```text
                    USER
                      │
          Paste raw outline / interact
                      │
                      ▼
       ┌──────────────────────────────┐
       │   Next.js Client Workspace   │
       │  (ViewportShell + HUD + UI)  │
       └──────────┬─────────┬─────────┘
                  │         │
     POST outline │         │ Read / Write state
                  ▼         ▼
┌──────────────────────┐  ┌──────────────────────────┐
│  /api/generate-tree  │  │  Zustand Persist Store   │
│  (Node.js Runtime)   │  │ (localStorage snapshot)  │
└──────────┬───────────┘  └────────────┬─────────────┘
           │                           │
  Validate │ Zod                       │ O(N) snapshot +
  + prompt │ schema                    │ symmetric layout
           ▼                           ▼
┌──────────────────────┐  ┌──────────────────────────┐
│  Google Gemini API   │  │   @xyflow/react Canvas   │
│  (Interactions API)  │  │  (HexagonNodes & Edges)  │
└──────────────────────┘  └──────────────────────────┘
```

### Application Workflow

1. **First visit vs. returning user:** `ViewportShell` hydrates the Zustand store from `localStorage`. If no saved trees exist, it renders the full-page `OutlineModal`; otherwise, it opens the active skill-tree canvas and HUD.
2. **Outline submission:** When the user submits an outline (`12`–`20,000` characters) and optional subject title, `OutlineModal` displays `TreeBuildingLoader` and sends a `POST` request to `/api/generate-tree` with a `40s` client abort timeout.
3. **Server-side AI structuring:** The route validates the payload with Zod, invokes `ai.interactions.create()` using `GEMINI_MODEL` (default `gemini-3.5-flash-lite`) with `store: false` and a strict non-recursive 3-level JSON Schema (`30s` upstream timeout, up to 2 attempts on retryable errors).
4. **Normalization:** The server parses and validates the returned JSON against `rawGeneratedTreeSchema`, forces `source: 'outline'`, strips redundant numeric prefixes, assigns fresh UUIDs, enforces depth/child limits, and defaults every node to `completed: false` and `expanded: false`.
5. **Rendering & interaction:** The client saves the normalized `LearningTree` into Zustand (`localStorage`), computes derived node/edge states in a single O(N) DFS pass (`buildTreeSnapshot`), positions hexagons deterministically (`lib/tree-layout.ts`), and renders the interactive canvas with hover-only tooltips.

---

<!-- =========================================================
     12. DATABASE DESIGN
========================================================== -->

## Database Design

LearningTree does **not** require a remote database or user accounts. All trees and study progress are stored locally in the browser using **Zustand `persist`** backed by `localStorage` under the key:

```text
learning-tree-storage
```

### Main Entities

| Entity | Description |
|---|---|
| `PersistedTreeState` | Root storage envelope containing `version` (`1`), `activeTreeId`, and a dictionary of saved `trees` keyed by UUID. |
| `LearningTree` | Represents one subject roadmap (`id`, `subjectTitle`, `createdAt`, `updatedAt`, `rootNodes`). |
| `TreeNodeData` | Recursive node record (`id`, `title`, `order`, `importance`, `source`, `whyHere`, `completed`, `expanded`, `children`). |
| `TreeProgressStats` | Derived progress metrics (`completedCount`, `totalCount`, `percentage`) computed in memory per snapshot. |

### Relationships & Hierarchy Constraints

- `PersistedTreeState` contains **zero or more** `LearningTree` records mapped by `tree.id`.
- Each `LearningTree` contains **1 to 10** Level-0 main spine `TreeNodeData` nodes (`rootNodes`).
- Each node may contain **0 to 5** child `TreeNodeData` nodes up to a maximum depth of **3 levels** (Level 0 spine → Level 1 sub-topics → Level 2 leaves).
- Completion status rolls up dynamically: a parent is `completed` when it or all descendants are marked complete, `in_progress` when some descendants are complete, and `unstarted` otherwise.

### Example Stored Record

```json
{
  "version": 1,
  "activeTreeId": "tree-550e8400-e29b-41d4-a716-446655440000",
  "trees": {
    "tree-550e8400-e29b-41d4-a716-446655440000": {
      "id": "tree-550e8400-e29b-41d4-a716-446655440000",
      "subjectTitle": "Operating Systems",
      "createdAt": "2026-12-26T00:00:00.000Z",
      "updatedAt": "2026-12-26T00:00:00.000Z",
      "rootNodes": [
        {
          "id": "node-123e4567-e89b-12d3-a456-426614174000",
          "title": "Processes and Threads",
          "order": 1,
          "importance": "critical",
          "source": "outline",
          "whyHere": "Introduces core execution units referenced throughout scheduling and synchronization.",
          "completed": false,
          "expanded": false,
          "children": []
        }
      ]
    }
  }
}
```

---

<!-- =========================================================
     13. API DOCUMENTATION
========================================================== -->

## API Documentation

### Base URL

```text
http://localhost:3000/api
```

### Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/generate-tree` | Server-side `GEMINI_API_KEY` | Parses a raw subject outline via Gemini and returns a normalized `LearningTree` JSON object. |

### Request Body (`POST /api/generate-tree`)

| Field | Type | Constraints | Required |
|---|---|---|---|
| `outline` | `string` | Trimmed length between `12` and `20,000` characters | **Yes** |
| `subjectTitle` | `string` | Max `120` characters (derived from outline if omitted) | No |

### Example Request

```http
POST /api/generate-tree
Content-Type: application/json

{
  "subjectTitle": "Computer Networks",
  "outline": "OSI Model, Physical Layer, Data Link Layer, TCP/IP, Routing Algorithms, DNS, HTTP"
}
```

### Example Success Response (`200 OK`)

```json
{
  "tree": {
    "id": "tree-550e8400-e29b-41d4-a716-446655440000",
    "subjectTitle": "Computer Networks",
    "createdAt": "2026-12-26T00:00:00.000Z",
    "updatedAt": "2026-12-26T00:00:00.000Z",
    "rootNodes": [
      {
        "id": "node-123e4567-e89b-12d3-a456-426614174000",
        "title": "OSI Model",
        "order": 1,
        "importance": "critical",
        "source": "outline",
        "whyHere": "Establishes the layered reference framework for the remaining networking topics.",
        "completed": false,
        "expanded": false,
        "children": []
      }
    ]
  }
}
```

### Error Responses

| Status | Cause | Message Behavior |
|---|---|---|
| `400` | Invalid JSON, outline too short/long, or unavailable `GEMINI_MODEL` | Returns descriptive validation message |
| `403` | Invalid or rejected Gemini API key | Prompts user to verify `GEMINI_API_KEY` |
| `429` | Gemini API rate limit or quota exceeded | Prompts user to wait or check quota |
| `502` | Empty response, malformed JSON, schema mismatch, or upstream failure | Returns safe retry prompt |
| `503` | `GEMINI_API_KEY` missing on the server | Instructs host configuration |
| `504` | Upstream Gemini request exceeded `30s` timeout (after retry) | Prompts user to retry |

---

<!-- =========================================================
     14. TESTING
========================================================== -->

## Testing

No automated test runner is configured in `package.json` yet. Current validation combines static analysis, strict TypeScript compilation, and manual end-to-end verification.

### Verification Commands

```bash
# Run ESLint checks
npm run lint

# Verify TypeScript compilation & Next.js production build
npm run build
```

### Testing Coverage

- **Unit testing:** Not yet configured
- **Integration testing:** Not yet configured
- **End-to-end testing:** Manual verification (outline submission → loader → canvas expand/collapse → completion roll-up → hover tooltip → JSON export)
- **Static & build verification:** ESLint (`eslint .`) and strict Next.js TypeScript compilation (`ignoreBuildErrors: false`)

---

<!-- =========================================================
     15. DEPLOYMENT
========================================================== -->

## Deployment

LearningTree builds with `output: 'standalone'` in `next.config.ts` and can be deployed to **Vercel**, **Google AI Studio / Cloud Run**, or any Node.js hosting platform.

### Deployment on Vercel

1. Push the repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Configure environment variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` *(required)*
   - `GEMINI_MODEL` *(optional — defaults to `gemini-3.5-flash-lite`)*
4. Deploy. Vercel automatically detects Next.js 15, runs `npm run build`, and serves `/api/generate-tree` on the Node.js runtime.

### Production URL

[https://my-learning-tree.vercel.app/](https://my-learning-tree.vercel.app/)

---

<!-- =========================================================
     16. TROUBLESHOOTING
========================================================== -->

## Troubleshooting

| Problem | Possible Solution |
|---|---|
| `GEMINI_API_KEY is not configured on the server` (`503`) | Add `GEMINI_API_KEY` to `.env.local` (or your host's environment variables) and restart the server. |
| Model not found / unavailable (`400`) | Set `GEMINI_MODEL` to a Gemini model supported by your API key (default is `gemini-3.5-flash-lite`). |
| Loader hangs or returns timeout (`504`) | Confirm your API key supports the configured `GEMINI_MODEL`, check network connectivity, and try a shorter outline if needed. |
| Rate limit or quota reached (`429`) | Wait briefly and retry, or check billing/quota limits on your Google AI Studio API key. |
| Outline rejected (`400`) | Ensure pasted text is between `12` and `20,000` characters. |
| Progress disappears across devices | State is saved in browser `localStorage` only; use **Export JSON** inside the subject menu to keep backups. |

---

<!-- =========================================================
     17. KNOWN LIMITATIONS
========================================================== -->

## Known Limitations

- **Browser-local storage only:** Trees and progress live in `localStorage` and do not sync automatically across devices or browsers.
- **Hierarchy caps:** Generated trees are limited to at most **10** main spine topics, **5** children per node, and **3** total levels (Level 0, 1, 2) to keep the canvas legible.
- **Outline size cap:** Submitted outlines must be between `12` and `20,000` characters per generation request.
- **No JSON import or manual node editing:** Only **Paste Outline** creation and **JSON Export** are currently supported.
- **No automated test suite yet:** Verification relies on linting, strict build checks, and manual testing.

---

<!-- =========================================================
     18. ROADMAP
========================================================== -->

## Roadmap

- [x] Initial Next.js 15 + React Flow workspace setup
- [x] Minimalist black, white, and grey visual system
- [x] Strict outline-only Gemini API structuring & Zod schema validation
- [x] First-visit Paste Outline onboarding screen
- [x] Custom deterministic O(N) symmetric hexagon layout engine
- [x] Progressive wireframe tree loading screen
- [x] Collapsed-by-default branches with interactive dashed preview stubs
- [x] Cascading completion tracking & hover-only node context notes
- [x] Multi-subject switcher, reset progress, delete confirmation & JSON export
- [ ] Optional manual editing (rename, reorder, or add custom notes to nodes)
- [ ] Optional cloud sync and user accounts
- [ ] Automated unit & end-to-end test suite (Vitest / Playwright)
- [ ] Image/PDF export of completed skill trees

---

<!-- =========================================================
     19. CONTRIBUTING
========================================================== -->

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Implement your changes following the project's TypeScript and Tailwind CSS v4 conventions.
4. Run verification checks (`npm run lint && npm run build`).
5. Submit a pull request with a clear summary of your changes.

---

<!-- =========================================================
     20. LICENSE
========================================================== -->

## License

This project is distributed under the **MIT License**.

See the [LICENSE](LICENSE) file for complete details.

---

<!-- =========================================================
     21. ACKNOWLEDGEMENTS
========================================================== -->

## Acknowledgements

- [Next.js](https://nextjs.org) — App Router framework and server API routes
- [React Flow (`@xyflow/react`)](https://reactflow.dev) — Interactive node-based canvas engine
- [Google Gemini API (`@google/genai`)](https://ai.google.dev) — Structured outline analysis
- [Zustand](https://zustand-demo.pmnd.rs) — Lightweight client state persistence
- [Zod](https://zod.dev) — Runtime schema validation
- [Motion](https://motion.dev) & [Lucide Icons](https://lucide.dev) — Interface transitions and icons
- [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) & [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — Typography

---

<!-- =========================================================
     22. AUTHOR
========================================================== -->

## Author

**Saad Dar**

- GitHub: [@iamsaaddar](https://github.com/iamsaaddar)
- LinkedIn: [iamsaaddar](https://www.linkedin.com/in/iamsaaddar/)

---


