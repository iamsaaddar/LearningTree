

# Learning Tree — Visual & UI Design Specification

> **Version:** 1.0 (Visual Direction Lock)
> **Aesthetic:** Minimalist Sci-Fi / Bioluminescent Circuitry
> **Core Motif:** Horizontal primary spine of **hexagonal nodes** with organic, descending **root-style sub-topic branches** that ignite with **flowing electricity** as progress is completed.

---

## 1. Visual Theme & Color Palette

The interface is **dark-mode only** by default. Low-contrast obsidian backgrounds make the glowing cyan/blue pathways pop without causing eye strain during long study sessions.

| Role | Token Name | Hex Value | Usage |
| --- | --- | --- | --- |
| **Canvas Base** | `bg-obsidian` | `#05090F` | Infinite canvas background |
| **Grid Lines** | `bg-grid` | `#0F1A26` | Subtle 32–40px blueprint grid overlay (`opacity: 0.45`) |
| **HUD Glass** | `surface-hud` | `rgba(10, 18, 28, 0.78)` | Floating top/bottom corner pills (`backdrop-blur-md`) |
| **HUD Border** | `border-hud` | `rgba(56, 189, 248, 0.18)` | Crisp 1px hairline borders on floating controls |
| **Node Fill (Active)** | `surface-node-lit` | `#071A26` | Interior fill of completed or in-progress hexagons |
| **Node Fill (Idle)** | `surface-node-dim` | `#0C1219` | Interior fill of unstarted hexagons |
| **Electric Cyan (Primary)** | `glow-cyan` | `#22D3EE` | Completed hexagons, checkmarks, primary energy arcs |
| **Electric Blue (Flow)** | `glow-blue` | `#3B82F6` | Secondary gradient tone, in-progress/partial pathways |
| **Energy Core** | `glow-core` | `#E0F2FE` | Bright inner white-blue filament inside active lightning/edges |
| **Dimmed Slate (Idle)** | `slate-dim` | `#334155` | Unstarted hexagon borders and dashed root connectors |
| **Text Primary** | `text-primary` | `#F1F5F9` | Active node titles, HUD labels |
| **Text Muted** | `text-muted` | `#64748B` | Unstarted node titles and secondary metadata |

---

## 2. Node Geometry: The Hexagon System

Every topic and sub-topic is rendered as a **flat-top or pointy-top regular hexagon** (vertical pointy-top hexagons read cleanly inside descending root columns and give the top/bottom vertices natural anchor points for incoming/outgoing root edges).

### Hierarchy Sizing

| Level | Example Label | Approximate Size | Label Format |
| --- | --- | --- | --- |
| **Level 0 (Main Spine)** | `01 // FOUNDATIONS` | `150px × 168px` | `01 // TITLE` (uppercase, tracked out) |
| **Level 1 (Major Branch)** | `1.1 // CORE CONCEPTS` | `112px × 126px` | `1.1 // TITLE` |
| **Level 2+ (Leaf Roots)** | `1.1.1 // VARIABLES` | `92px × 104px` | `TITLE` (compact 1–2 words or `1.1.1 // TITLE`) |

### Node Anatomy & States

* **Outer Ring & Inner Frame:** Double-lined hexagon border (a crisp 1.5–2px outer SVG stroke plus a subtle inset border ring at `opacity: 0.35`) to give that sleek sci-fi HUD precision.
* **Completion Badge:** Tiny circular checkmark badge pinned to the **top-right facet** of the hexagon (`#22D3EE` fill with dark check icon) when completed.
* **Three Visual States:**
1. **Unstarted:** Single dim slate border (`#334155`), muted `#64748B` text, no glow filter.
2. **In Progress (Partial Roll-Up):** Gradient border from `#22D3EE` to `#3B82F6`, soft outer ambient drop shadow, subtle pulsing energy at the bottom anchor handle.
3. **Completed:** Bright `#22D3EE` / `#E0F2FE` double border, strong electric outer bloom (`drop-shadow(0 0 12px rgba(34, 211, 238, 0.55))`), checkmark badge active.



---

## 3. Structural Layout: Spine + Root Architecture

This is the signature layout that separates **Learning Tree** from a generic vertical checklist:

1. **The Main Horizontal Spine (`Level 0`):**
* Main topics sit along a single clean horizontal axis (`01 → 02 → 03 → 04 → 05`) flowing left to right in logical study order.
* Connected horizontally from right vertex to left vertex with straight **energy conduit arrows**.


2. **Organic Descending Roots (`Level 1+`):**
* Clicking a main topic expands its children **downward in a symmetrical root/delta flare**, branching out from the parent's bottom vertex into evenly spaced child hexagons below.
* Sub-topics that have their own children (`2.1`, `3.1`, `3.4`, etc.) repeat the exact same root-branching fan downward, creating a true multi-tiered **tree root diagram**.
* Multiple main topics can be expanded at once—their root systems sit side-by-side underneath their respective spine hexagons without colliding (computed automatically via layout spacing).


3. **Unstarted Collapsed Previews (Optional Subtle Hint):**
* Collapsed main topics with hidden sub-topics can display faint dashed root stubs underneath them (as shown under `04` and `05` in the reference visual) so users instantly know a branch is expandable.



---

## 4. Pathway & "Electricity" Edge Styling

Connecting lines are rendered as custom **SVG Bezier / organic curved paths** in React Flow:

* **Unstarted Pathway:**
* Thin `1.5px` dashed stroke (`stroke-dasharray: 4 4`) in muted slate (`#334155`). Static, zero glow.


* **In-Progress Pathway:**
* Solid `2px` curve in dimmed `#3B82F6` with a slow, subtle traveling pulse dot moving from parent toward active children.


* **Completed Pathway ("Energized Root"):**
* Multi-layered SVG edge effect:
1. **Outer Bloom Layer:** Thick `6–8px` stroke in `#22D3EE` / `#3B82F6` with Gaussian blur (`opacity: 0.35`).
2. **Mid Conduit Layer:** Crisp `2.5px` solid stroke transitioning from `#22D3EE` to `#3B82F6`.
3. **Electric Filament / Lightning Layer:** Animated jagged or pulsing high-contrast `#E0F2FE` inner stroke (`stroke-dashoffset` animation or light SVG turbulence) giving the illusion of **live electricity surging** from the parent down into every completed root node.


* When all child roots under a parent light up, the **main horizontal spine conduit** leading out to the next main topic energizes automatically.



---

## 5. Minimalist HUD & Floating Chrome

Zero sidebars, zero toolbars, zero modal clutter. Only three lightweight floating glass HUD panels sit anchored over the infinite canvas:

1. **Top-Left Control Pill:**
* `+ NEW OUTLINE` button (opens clean paste-your-syllabus modal).
* App wordmark: `LEARNING TREE // v1.0` in crisp monospace.


2. **Top-Right Progress Readout:**
* Label: `PROGRESS: 24 / 45 NODES COMPLETED [53%]`
* Slim glowing horizontal energy bar (`4px` height, `#22D3EE` fill with subtle outer glow over `#1E293B` track).


3. **Bottom-Left Canvas Status Bar:**
* Compact interactive text/chips: `[ ZOOM: 85% ]` · `[ PAN ACTIVE ]` · `[ FIT TO CANVAS ]`
* Optional subtle corner L-brackets framing the viewport edges for the sci-fi HUD signature without blocking any canvas space.



---

## 6. Typography

Pair one clean geometric sans with one crisp monospace for the authentic technical/sci-fi balance:

* **Display / Node Titles:** `Inter` or `Space Grotesk` (SemiBold, uppercase, `letter-spacing: 0.04em`).
* **Indices, HUD & Metrics:** `JetBrains Mono` (Medium, `01 //`, `1.1 //`, progress percentages, zoom readout).

---

## 7. Interaction & Motion Rules

* **Branch Expand / Collapse:** Clicking a hexagon toggles its downward root branches smoothly (`200ms` ease-out scale + fade-in). Auto-layout smoothly shifts neighboring spines horizontally if needed so roots never overlap.
* **Power-Up Animation (On Check):** Checking a leaf or parent node triggers a brief `300–400ms` **surge animation** traveling along the connecting root edge before locking into its steady electric glow.
* **Hover Tooltip:** Hovering any hexagon softly raises its border brightness and shows a tiny floating glass card underneath with the AI's 1-sentence `whyHere` note (and a subtle `SUGGESTED` badge if it wasn't explicitly in the original syllabus).
* **Fit to Canvas:** Clicking `[ FIT TO CANVAS ]` smoothly animates the viewport zoom and pan so every expanded root fits comfortably on screen.