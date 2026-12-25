
---

# Learning Tree — Technical Specification

> **Version:** 1.0 (Consolidated Blueprint)
> **Scope:** Product rules, multi-subject local persistence, sci-fi hexagon/root-tree visual system, React Flow + Dagre layout engine, Gemini structured output contract, and MVP delivery sequence.

---

## 1. System Overview & Non-Negotiables

**Learning Tree** converts a pasted subject outline into an interactive, dark-mode "skill tree" where main topics form a horizontal spine and expand downward into root-style sub-topic branches. Completed nodes and their connecting pathways energize with glowing cyan/electric-blue circuitry.

### Core Invariants

* **Zero-auth MVP:** No accounts, login walls, or server-side databases in v1.
* **Multi-subject by default:** Users can store and switch between multiple subjects without overwriting previous trees.
* **Outline-grounded AI:** Main topics stay anchored to the submitted outline; sub-topic additions are bounded and tagged.
* **Deterministic status derivation:** Completion lighting rolls up from children to parents and cascades from parents to children without state drift.
* **Minimalist HUD:** Floating glass controls only; no persistent sidebars or settings panels.

---

## 2. Stack & Directory Blueprint

| Layer | Technology | Role |
| --- | --- | --- |
| **App & API** | Next.js (App Router) + TypeScript | UI routes and server-side `/api/generate-tree` endpoint (keeps Gemini API key off the client). |
| **Canvas** | React Flow (`@xyflow/react`) | Infinite pan/zoom viewport, custom hexagon nodes, and custom SVG electric edges. |
| **Layout** | Dagre (or ELKjs) | Computes non-overlapping spine and descending root coordinates on expand/collapse. |
| **State & Storage** | Zustand (`persist` middleware) | Recursive tree mutations + `localStorage` persistence under a single storage key. |
| **Styling** | Tailwind CSS + Custom SVG | Dark-mode tokens, glass HUD pills, multi-layer glow/lightning edge effects. |
| **AI Parsing** | Gemini API + JSON Schema | Enforces structured tree output (`responseMimeType: "application/json"`). |

Suggested layout:

```text
src/
  app/
    api/generate-tree/route.ts
    page.tsx
    globals.css
  components/
    canvas/
      LearningTreeCanvas.tsx
      HexagonNode.tsx
      ElectricEdge.tsx
    hud/
      TopLeftHud.tsx          # Subject switcher pill + "+ NEW OUTLINE"
      TopRightHud.tsx         # Global progress readout + energy bar
      BottomLeftHud.tsx       # Zoom / pan / fit-to-canvas controls
      OutlineModal.tsx        # Paste outline + JSON import/export
  lib/
    gemini-schema.ts          # Prompt, schema, depth clamping, ID normalization
    tree-status.ts            # Roll-up, cascade, and effective state selectors
    tree-layout.ts            # Tree -> React Flow nodes/edges + Dagre positioning
  store/
    useLearningTreeStore.ts   # Multi-subject Zustand store + localStorage persist
  types/
    learning-tree.ts

```

---

## 3. Domain Types & Multi-Subject Persistence

### 3.1 Core Types (`src/types/learning-tree.ts`)

```ts
export type NodeSource = "outline" | "suggested";
export type ImportanceLevel = "critical" | "high" | "medium";
export type EffectiveNodeStatus = "unstarted" | "in_progress" | "completed";

export interface TreeNodeData {
  id: string;                 // Unique across the tree (e.g., UUID or scoped slug)
  title: string;              // Concise 2-4 word label (no index prefix)
  order: number;              // 1-based sequence within sibling group
  importance: ImportanceLevel;
  source: NodeSource;         // "outline" | "suggested"
  whyHere?: string;           // 1-sentence hover explanation
  completed: boolean;         // Direct completion flag for leaf/cascade checks
  expanded: boolean;          // Whether downward root branches are visible
  children: TreeNodeData[];   // Max depth: 3 total levels (0, 1, 2)
}

export interface LearningTree {
  id: string;
  subjectTitle: string;
  createdAt: string;
  updatedAt: string;
  rootNodes: TreeNodeData[];
}

export interface PersistedTreeState {
  version: 1;
  activeTreeId: string | null;
  trees: Record<string, LearningTree>; // O(1) lookup/update/delete by subject ID
}

```

### 3.2 Store Contract (`src/store/useLearningTreeStore.ts`)

* **Storage key:** `learning-tree-storage` via Zustand `persist`.
* **Actions:**
* `createTreeFromOutline(tree: LearningTree)`: Inserts into `trees[tree.id]` and sets `activeTreeId = tree.id`.
* `setActiveTree(treeId: string)`: Switches the canvas to another saved subject.
* `deleteTree(treeId: string)`: Removes a subject and reassigns `activeTreeId` (or `null` if empty).
* `toggleExpand(treeId: string, nodeId: string)`: Toggles `expanded` on the target node and updates `updatedAt`.
* `toggleComplete(treeId: string, nodeId: string)`: Applies cascade down to descendants (if toggling a branch/parent) and recomputes ancestor roll-up.
* `resetTreeProgress(treeId: string)`: Sets `completed = false` recursively across `rootNodes`.
* `importTree(json: unknown)` / `exportTree(treeId: string)`: Mitigates browser-local `localStorage` (~5 MB/origin) fragility across devices or cache clears.



---

## 4. Completion Roll-Up, Cascade & Edge State Rules

Compute `EffectiveNodeStatus` dynamically from a node and its subtree so UI lighting never diverges from stored flags:

```ts
export function getEffectiveStatus(node: TreeNodeData): EffectiveNodeStatus {
  if (node.children.length === 0) {
    return node.completed ? "completed" : "unstarted";
  }

  const childStatuses = node.children.map(getEffectiveStatus);
  const completedCount = childStatuses.filter((s) => s === "completed").length;

  if (completedCount === node.children.length && node.completed) {
    return "completed";
  }
  if (completedCount > 0 || node.completed || childStatuses.some((s) => s === "in_progress")) {
    return "in_progress";
  }
  return "unstarted";
}

```

### Cascade & Roll-Up Semantics

* **Checking a node (`completed: true`):** Sets `completed = true` on the node and all descendants; walks up to ancestors and sets `ancestor.completed = true` only when **every** child of that ancestor is `completed`.
* **Unchecking a node (`completed: false`):** Sets `completed = false` on the node and all descendants; walks up to ancestors and clears `ancestor.completed = false` so a parent cannot remain falsely "lit" after a child is undone.
* **Edge status:** An edge from `parent` to `child` inherits `"completed"` if both endpoints are completed, `"in_progress"` if either is active/completed, and `"unstarted"` otherwise.

---

## 5. Layout Engine (Spine + Root Branches)

`src/lib/tree-layout.ts` translates the active `LearningTree` into React Flow `nodes` and `edges`:

1. **Visibility filter:** Traverse `rootNodes` depth-first. Emit a node if it is in `rootNodes` or its parent has `expanded === true`.
2. **Spine links:** Connect `rootNodes[i]` → `rootNodes[i + 1]` horizontally (`01 → 02 → 03...`) as the primary study sequence.
3. **Root links:** For every expanded node with `children.length > 0`, emit edges from the parent's bottom handle to each child's top handle.
4. **Dagre pass:** Run Dagre with generous horizontal and vertical node separation (`nodesep`, `ranksep`) sized to the hexagon dimensions so parallel expanded root fans do not collide.
5. **Collapsed stubs:** If a node has `children.length > 0` and `expanded === false`, render a subtle dashed root stub indicator on the hexagon rather than spawning child nodes.

---

## 6. Visual & HUD Specification

### 6.1 Color & Surface Tokens

| Token | Value | Purpose |
| --- | --- | --- |
| `--bg-obsidian` | `#05090F` | Canvas background |
| `--bg-grid` | `#0F1A26` | Subtle blueprint grid overlay |
| `--surface-hud` | `rgba(10, 18, 28, 0.78)` | Floating glass HUD panels |
| `--border-hud` | `rgba(56, 189, 248, 0.18)` | 1px HUD hairline border |
| `--surface-node-lit` | `#071A26` | Active/completed hexagon fill |
| `--surface-node-dim` | `#0C1219` | Unstarted hexagon fill |
| `--glow-cyan` | `#22D3EE` | Completed nodes, checkmarks, primary arcs |
| `--glow-blue` | `#3B82F6` | Secondary gradient & in-progress conduit |
| `--glow-core` | `#E0F2FE` | Inner electric filament highlight |
| `--slate-dim` | `#334155` | Unstarted borders & dashed connectors |

### 6.2 Hexagon Nodes & Electric Edges

* **Sizes:** Level 0 spine (`~150×168px`), Level 1 branches (`~112×126px`), Level 2 leaves (`~92×104px`).
* **Typography:** `Inter` or `Space Grotesk` for titles; `JetBrains Mono` for `01 //` indices, HUD counters, and zoom readouts.
* **Edges (3 SVG layers):** (1) blurred outer bloom (`#22D3EE` / `#3B82F6`), (2) crisp conduit stroke, (3) animated `#E0F2FE` electric pulse (`stroke-dashoffset` / turbulence) when energized.
* **HUD chrome:** Top-left (subject switcher dropdown + `+ NEW OUTLINE` + `LEARNING TREE // v1.0`), top-right (`PROGRESS: X / Y NODES COMPLETED [Z%]` + bar), bottom-left (`[ ZOOM ]`, `[ PAN ACTIVE ]`, `[ FIT TO CANVAS ]`).

---

## 7. Gemini API Contract (`/api/generate-tree`)

### 7.1 Request & Response

* **Request:** `POST /api/generate-tree` with `{ "outline": string }` (reject empty or overly short payloads with `400`).
* **Model config:** `responseMimeType: "application/json"` with `responseSchema` enforcing `subjectTitle` and recursive `TreeNode` (`id`, `title`, `order`, `importance`, `source`, `whyHere`, `completed`, `expanded`, `children`).
* **Post-processing (server-side):**
1. Clamp tree depth to `<= 3` levels (`depth 0, 1, 2`).
2. Cap `children.length <= 5` per node.
3. Normalize `completed: false` and `expanded: false` on all nodes.
4. Replace/namespace IDs with `crypto.randomUUID()` to avoid collisions across re-generated outlines.



### 7.2 System Instruction

```text
You are the curriculum-structuring engine for Learning Tree, an app that turns a raw subject outline into a horizontal hexagon spine with descending root-branch sub-topics.

Rules:
1. Strip administrative fluff (course codes, CLOs, grading rubrics, dates, textbook editions, filler text).
2. Extract main topics anchored in the outline and order them left-to-right by logical study sequence (prerequisites first, then core concepts, then applied/advanced topics).
3. Build root-style sub-topic branches under each main topic: mark syllabus-derived nodes as "outline" and tightly scoped, prerequisite/clarifying sub-topics as "suggested". Never invent unrelated chapters.
4. Enforce limits: max 3 depth levels (0, 1, 2), max 5 children per node, concise 2-4 word titles with no numbering prefixes (the UI renders indices).
5. Include `importance` ("critical" | "high" | "medium") and a 1-sentence `whyHere` note.
6. Set `completed: false` and `expanded: false` on every node.
7. Output strictly valid JSON matching the schema.

```

---

## 8. Edge Cases, Guardrails & Build Sequence

* **Oversized outlines:** Truncate or reject with guidance before hitting Gemini so token costs and layout density stay predictable.
* **Malformed/non-JSON output:** Validate with Zod on the server before returning `200`; return a clean `502` on schema failure.
* **Build order:**
1. `POST /api/generate-tree` + Zod validation + depth/ID sanitizer.
2. Zustand multi-subject store with `localStorage` persistence + JSON import/export.
3. `HexagonNode`, `ElectricEdge`, and Dagre layout in `LearningTreeCanvas`.
4. Floating HUD controls + `OutlineModal` + power-up surge animations.


* **Deferred to v2:** Auth, Postgres/Supabase `jsonb` sync, PDF/DOCX ingestion, shareable links, and per-node AI tutors.