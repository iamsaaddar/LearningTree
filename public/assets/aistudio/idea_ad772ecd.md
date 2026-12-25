# Learning Tree — Product & Technical Specification

> **Version:** 1.0 (MVP Blueprint)
> **Concept:** A minimalist, AI-powered interactive "skill tree" generator that turns raw, messy subject outlines into a glowing, ordered study roadmap.

---

## 1. Product Vision & Core Philosophy

Most study planners and syllabus trackers feel like spreadsheets or corporate task lists—flat, cluttered, and uninspiring. **Learning Tree** strips away all menu bloat and reframes studying as visual progression.

### Design Pillars

1. **Radical Minimalism:** Zero sidebars, no complex settings menus, no folders on day one. The canvas *is* the app.
2. **Skill-Tree Visual Feedback:** Dark-mode first. Unstarted nodes sit muted and dim; completed nodes and their connecting pathways **light up**, creating an immediate visual contrast between finished territory and what remains.
3. **Logical Over Literal:** Instead of blindly mirroring the order of a poorly structured syllabus, the AI sequences topics by **prerequisite logic and study importance**.
4. **Zero-Friction Start:** No login wall. Paste an outline, get a tree, track progress immediately in the browser.

---

## 2. Core User Flow

1. **Input:** User clicks `+ New Outline` and pastes a raw subject outline, syllabus, or topic list.
2. **AI Analysis:** The backend strips academic fluff (e.g., course codes, *"CLO-1: Students will be able to..."*), extracts core topics, infers logical study order and importance, and appends tightly scoped related sub-topics where helpful.
3. **Canvas Render:** A horizontal primary tree of main topics appears on an infinite, zoomable/pannable canvas.
4. **Exploration:** Clicking any main topic (or parent node) expands or collapses its child sub-topic tree **directly below it**. Multiple branches can remain open simultaneously like a full tree diagram.
5. **Completion:** Users check off topics as they finish them. Nodes and connecting edges dynamically transition between **Not Started**, **In Progress**, and **Completed** lighting states.
6. **Persistence:** The generated tree structure, expanded/collapsed states, and completion statuses auto-save locally so progress survives refreshes.

---

## 3. Functional Requirements & Tree Rules

### A. Layout & Navigation

* **Primary Axis:** Main topics flow **left-to-right (horizontal)** in recommended study order.
* **Branch Axis:** Clicking a main topic reveals its sub-topics branching **top-to-bottom** underneath it.
* **Multi-Branch Expansion:** Multiple main topics and nested sub-topic branches can be expanded simultaneously without closing previously opened branches.
* **Infinite Canvas:** Smooth pan and zoom to prevent horizontal scrolling nightmares when large trees are expanded, paired with a minimal **"Fit to Screen"** reset button.
* **Minimal Chrome:** Only three persistent floating UI elements on screen:
1. `+ New Outline` trigger
2. Global progress indicator (e.g., `12 / 34 completed`)
3. Canvas controls (`Fit to Screen`, optional zoom controls)



### B. Completion & Lighting Logic

Every node has a visual state that drives both its **node box** and **connecting edge/pathway**:

| State | Visual Treatment | Trigger Rule |
| --- | --- | --- |
| **Unstarted** | Dimmed slate border, muted text, dashed/low-opacity pathway | `0` sub-topics completed (or manually unchecked) |
| **In Progress** | Subtle half-lit accent border, pulsing/partial pathway glow | Some—but not all—child sub-topics completed |
| **Completed** | Crisp glowing border (cyan/emerald), solid illuminated pathway | Manually checked (if leaf/cascade) **OR** all children completed |

* **Roll-Up Rule (Bottom → Top):** When the last remaining sub-topic under a main topic is marked done, the parent main topic **automatically marks done and lights up**. Unchecking any child drops the parent back to *In Progress* (or *Unstarted* if zero remain).
* **Cascade Rule (Top → Bottom):** Manually marking a parent main topic as done cascades down and marks all its child sub-topics done ("I already know this section"). Unchecking it clears its children.

### C. AI Parsing Rules & Guardrails

* **Outline-Anchored:** Every main topic must be grounded in the user's submitted outline. No hallucinated extra chapters.
* **Controlled Sub-Topic Expansion:** If a topic in the outline has natural, closely related sub-topics needed to understand it, the AI may add them to its branch—capped at **3–5 sub-topics per node** to prevent bloated 100+ node trees.
* **Source Tagging:** Each node carries a `source` flag (`"outline"` vs. `"suggested"`) so the UI can subtly distinguish required syllabus items from AI-suggested sub-topics.
* **Fluff Stripping:** Ignore administrative metadata, grading rubrics, textbook editions, and repetitive phrasing.
* **Optional Metadata:** Include a brief 1-sentence `why_here` / `importance` note revealed **only on hover**, keeping the tree itself visually clean.

---

## 4. Technical Architecture & Recommended Stack

Built for speed, clean diffs, and zero unnecessary infrastructure.

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | **Next.js (App Router) + TypeScript** | Single repo, built-in API route to hide LLM keys, instant deployment. |
| **Tree Canvas** | **React Flow (`@xyflow/react`)** | Handles pan/zoom, custom HTML/Tailwind nodes, and animated glowing SVG edges out of the box. |
| **Auto-Layout** | **Dagre** (or **ELKjs**) | Computes non-overlapping node coordinates dynamically whenever multiple branches expand/collapse. |
| **Styling** | **Tailwind CSS** | Makes conditional state classes (dimmed vs. half-lit vs. glowing) dead simple. |
| **State Management** | **Zustand** (`persist` middleware) | Clean recursive tree actions (roll-up, cascade, expand/collapse) synced straight to `localStorage`. |
| **AI Layer** | **Gemini API (Structured Outputs)** | Forces strict JSON schema output—no fragile regex parsing or broken JSON crashes. |
| **Persistence (MVP)** | **`localStorage`** | Instant zero-auth onboarding. No backend database required for v1. |

---

## 5. Data Schema (TypeScript / JSON)

Use this strict schema for both the AI API response and client state:

```ts
export type NodeSource = "outline" | "suggested";
export type ImportanceLevel = "critical" | "high" | "medium";

export interface TreeNodeData {
  id: string;                 // Unique slug or UUID (e.g., "topic-1", "sub-1-2")
  title: string;              // Concise, scannable label (2–5 words ideal)
  order: number;              // 1-based logical study sequence within its level
  importance: ImportanceLevel;
  source: NodeSource;         // "outline" | "suggested"
  whyHere?: string;           // 1-sentence hover tooltip explaining sequencing
  completed: boolean;
  expanded: boolean;          // Only relevant for nodes with children
  children: TreeNodeData[];   // Recursive sub-topic tree
}

export interface LearningTree {
  id: string;
  subjectTitle: string;
  createdAt: string;
  rootNodes: TreeNodeData[];  // Main horizontal topics
}

```

### Layout Translation Notes

When mapping `LearningTree` into React Flow nodes and edges:

* Only render children whose ancestors all have `expanded === true`.
* Compute positions via **Dagre**:
* Connect `rootNodes[i]` → `rootNodes[i + 1]` horizontally (`rankdir: 'LR'`) as the main spine.
* Attach expanded child sub-trees vertically below their parent node so multiple expanded main topics form parallel descending columns without colliding.


* Compute each node's **effective status** (`unstarted` | `in_progress` | `completed`) dynamically from its children so roll-up state never drifts out of sync.

---

## 6. AI System Prompt Blueprint

Use this as the starting prompt for the `/api/generate-tree` endpoint (enforcing JSON output against the schema above):

```text
You are an expert curriculum architect. Your job is to convert a raw subject outline into a minimalist, logically ordered learning tree.

Rules:
1. Strip all academic fluff (course codes, grading policies, CLOs, dates, filler words).
2. Extract the core main topics strictly from the provided outline. Set their "source" to "outline".
3. Arrange main topics in the most logical order for learning (prerequisites first, then core concepts, then advanced/applied topics).
4. Under each main topic, break out clear sub-topics. Keep outline-derived sub-topics marked as "outline". If a topic is too vague or benefits from essential related sub-topics, you may add helpful sub-topics marked as "suggested".
5. HARD CAP: Maximum 5 children per node. Keep titles concise (2–5 words).
6. Assign "importance" ("critical", "high", or "medium") and a crisp 1-sentence "whyHere" note explaining why the topic sits in this position.
7. Set "completed": false and "expanded": false for all nodes by default.
8. Return ONLY valid JSON matching the required schema.

```

---

## 7. MVP Build Roadmap

Build vertically so every step produces a working artifact:

1. **Step 1 — Data & AI Route**
* Build `POST /api/generate-tree` accepting `{ outline: string }`.
* Return validated JSON matching `LearningTree`.


2. **Step 2 — Canvas & Custom Nodes**
* Render a hardcoded mock `LearningTree` inside React Flow.
* Implement Dagre auto-layout, expand/collapse toggling for multiple branches, and the "Fit to Screen" control.


3. **Step 3 — Lighting & Tree State**
* Wire up Zustand store with `toggleExpand`, `toggleComplete` (with bottom-up roll-up and top-down cascade).
* Style unstarted, in-progress, and completed nodes + animated glowing edges.


4. **Step 4 — Input Modal & Persistence**
* Connect the `+ New Outline` input UI to `/api/generate-tree`.
* Enable Zustand `persist` middleware to save trees and progress in `localStorage`.



---

## 8. Edge Cases & Deferred Features

### Guardrails to Keep in Mind

* **Huge Outlines:** If a user pastes a massive 10-page syllabus, cap main topics or chunk input gracefully with a clear error message.
* **Empty/Garbage Input:** Validate minimum text length before hitting the LLM API.
* **Resetting Progress:** Include a tiny, non-intrusive reset option inside the outline menu rather than cluttering the main canvas.

### Explicitly Out of Scope for v1 (Future Ideas)

* User accounts, authentication, and cloud sync.
* PDF / DOCX file upload parsing (copy-paste text covers 95% of use cases first).
* Multiple saved trees / folder organization.
* Shareable read-only tree links.
* Embedded study notes or AI chat tutors inside each node.