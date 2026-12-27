import { z } from 'zod';
import type { LearningTree, TreeNodeData } from '@/types/learning-tree';
import { MAX_CHILDREN_PER_NODE } from '@/lib/tree-status';

export const MIN_OUTLINE_LENGTH = 12;
export const MAX_OUTLINE_LENGTH = 20000;
export const MAX_PAST_PAPERS_LENGTH = 20000;
export const MAX_ROOT_NODES = 10;

export const LEARNING_TREE_SYSTEM_INSTRUCTION = `You are the curriculum-organizing engine for LearningTree. Your job is to read the user's submitted outline (plus optional past-paper or priority text) and organize strictly the outline content into a horizontal spine of main topics with descending sub-topics.

Rules:
1. STRICT OUTLINE-ONLY FIDELITY:
   - Use ONLY the topics, concepts, and sub-topics explicitly present in the provided Raw Outline.
   - DO NOT invent, add, suggest, or extrapolate any external topics, prerequisites, examples, or sub-topics of your own.
   - If optional Past Papers / Priority Topics text is provided, use it ONLY to weight importance and refine ordering among matching outline topics. STRICTLY IGNORE any topic that appears only in the past-paper/priority text and NOT in the Raw Outline — never create new nodes from it.
   - If a topic has no sub-topics mentioned in the outline, leave its "children" array empty ([]). Never fabricate filler children to make the tree look fuller.
2. Clean & Deduplicate:
   - Strip only non-topic administrative fluff (course codes, CLOs, grading rubrics, instructor names, office hours, dates, textbook editions, boilerplate prose).
   - Merge exact duplicate mentions of the same concept while preserving every distinct topic and sub-topic from the outline.
3. Logical & Importance Ordering:
   - Keep prerequisite and foundational outline topics earlier on the left spine so learning progression stays logical.
   - Within each foundational stage (and among sibling sub-topics under each parent), order topics from highest exam/outline priority to lowest: "critical" -> "high" -> "medium" -> "low".
4. Divide Into Sub-Topics Without Losing Content:
   - Respect any hierarchy already in the outline, and cleanly divide dense sections or comma-separated topic lists into clear Level 1 sub-topics and Level 2 leaf concepts.
   - Keep limits clean: at most 10 main spine topics (rootNodes) and at most 5 children per node (max 3 total levels: Level 0 spine, Level 1 sub-topics, Level 2 leaves).
   - If the outline contains more than 10 small items or more than 5 sub-items under one heading, group closely related items from the outline together under concise parent headings from the outline rather than dropping items or inventing unrelated ones.
5. Four-Tier Importance Scoring & Parent Roll-Up:
   - When Past Papers / Priority Topics text IS provided:
     * "critical": Heavily repeated across the pasted papers/notes, explicitly marked high-priority, or tied to major/long exam questions.
     * "high": Appears consistently or carries strong exam weight / multiple mentions.
     * "medium": Mentioned once or occasionally as a short or supporting tested topic.
     * "low": MUST be used for any outline topic that is NOT mentioned in the pasted past papers / priority text (even if it is foundational).
   - When NO Past Papers / Priority Topics text is provided:
     * Spread topics honestly across "critical", "high", "medium", and "low" based on each topic's structural centrality and weight within the outline alone.
   - Parent roll-up: A parent node's importance must be at least as high as the highest importance tier among its children so an important sub-topic never sits beneath a "low" parent.
6. Labels & Unique Rationale:
   - Keep titles concise (2 to 4 words ideal, never longer than 6 words), faithful to the outline's own terminology, with NO numbering prefixes like "01", "1.1", or "Week 1:" (the UI adds indices automatically).
   - Write a UNIQUE, topic-specific 1-sentence "whyHere" note for EACH node (never repeat the same sentence across nodes). State specifically how that exact topic relates to the pasted past papers (e.g., whether it appeared in long/short questions or was absent) and/or its logical role among the other outline concepts.
   - Always set "source" to "outline" on every single node.
   - Set "order" as a 1-based sequential integer within each sibling list.
   - Derive a clean "subjectTitle" (1 to 4 words) from the outline if none is supplied.
7. Output strictly valid JSON matching the provided schema.`;

const importanceJsonSchema = {
  type: 'string',
  enum: ['critical', 'high', 'medium', 'low'],
  description:
    'Relative importance tier ("critical", "high", "medium", or "low") derived from the outline and optional past-paper/priority context.',
} as const;

const sourceJsonSchema = {
  type: 'string',
  enum: ['outline'],
  description:
    'Always "outline". Every node must be grounded strictly in the submitted outline.',
} as const;

/**
 * Explicit non-recursive 3-level JSON Schema (Levels 0, 1, 2) for reliable
 * structured output from Gemini Interactions API.
 */
export const GENERATED_TREE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    subjectTitle: {
      type: 'string',
      description: 'Short subject name (1 to 4 words) derived from the outline.',
    },
    rootNodes: {
      type: 'array',
      description:
        'Up to 10 main spine topics taken strictly from the outline, ordered logically and by importance (foundational/critical first).',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Concise 2-4 word topic title without numbering prefix.',
          },
          order: { type: 'integer' },
          importance: importanceJsonSchema,
          source: sourceJsonSchema,
          whyHere: {
            type: 'string',
            description: 'One concise sentence explaining its logical/importance placement using only outline concepts.',
          },
          children: {
            type: 'array',
            description:
              'Up to 5 Level-1 sub-topics strictly divided from this topic in the outline. Leave empty ([]) if none are present.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                order: { type: 'integer' },
                importance: importanceJsonSchema,
                source: sourceJsonSchema,
                whyHere: { type: 'string' },
                children: {
                  type: 'array',
                  description:
                    'Up to 5 Level-2 leaf concepts strictly from the outline. Leave empty ([]) if none are present.',
                  items: {
                    type: 'object',
                    properties: {
                      title: { type: 'string' },
                      order: { type: 'integer' },
                      importance: importanceJsonSchema,
                      source: sourceJsonSchema,
                      whyHere: { type: 'string' },
                    },
                    required: [
                      'title',
                      'order',
                      'importance',
                      'source',
                      'whyHere',
                    ],
                  },
                },
              },
              required: [
                'title',
                'order',
                'importance',
                'source',
                'whyHere',
                'children',
              ],
            },
          },
        },
        required: [
          'title',
          'order',
          'importance',
          'source',
          'whyHere',
          'children',
        ],
      },
    },
  },
  required: ['subjectTitle', 'rootNodes'],
};

const rawLeafSchema = z.object({
  title: z.string().min(1).max(100),
  order: z.number().finite().optional(),
  importance: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  source: z.enum(['outline', 'suggested']).default('outline'),
  whyHere: z.string().max(320).optional(),
});

const rawLevel1Schema = rawLeafSchema.extend({
  children: z.array(rawLeafSchema).default([]),
});

const rawLevel0Schema = rawLeafSchema.extend({
  children: z.array(rawLevel1Schema).default([]),
});

export const rawGeneratedTreeSchema = z.object({
  subjectTitle: z.string().min(1).max(120),
  rootNodes: z.array(rawLevel0Schema).min(1).max(20),
});

export type RawGeneratedTree = z.infer<typeof rawGeneratedTreeSchema>;

/**
 * Strips stray leading numeric prefixes (e.g. "01 // ", "1.2 ", "Week 3: ")
 * so rendered hexagon labels remain clean alongside UI-computed indices.
 */
function cleanNodeTitle(title: string): string {
  const cleaned = title
    .replace(/^(week\s+\d+|unit\s+\d+|chapter\s+\d+|module\s+\d+)\s*[:.-]\s*/i, '')
    .replace(/^\d+(\.\d+)*\s*(\/\/|:|-|\.)\s*/, '')
    .trim();

  return (cleaned || title.trim()).slice(0, 80);
}

const IMPORTANCE_RANK = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
} as const;

function maxImportanceWithChildren(
  own: 'critical' | 'high' | 'medium' | 'low',
  children: TreeNodeData[]
): 'critical' | 'high' | 'medium' | 'low' {
  let highest = own;
  for (const child of children) {
    if (IMPORTANCE_RANK[child.importance] > IMPORTANCE_RANK[highest]) {
      highest = child.importance;
    }
  }
  return highest;
}

/**
 * Converts validated raw AI JSON into a normalized LearningTree with fresh
 * UUIDs, depth <= 3, <= 5 children per node, rolled-up parent importance,
 * and reset completion/expansion flags.
 */
export function normalizeGeneratedTree(
  raw: RawGeneratedTree,
  subjectTitleOverride?: string
): LearningTree {
  const now = new Date().toISOString();

  const buildNode = (
    node: {
      title: string;
      importance: 'critical' | 'high' | 'medium' | 'low';
      source: 'outline' | 'suggested';
      whyHere?: string;
    },
    index: number,
    children: TreeNodeData[]
  ): TreeNodeData => ({
    id: `node-${crypto.randomUUID()}`,
    title: cleanNodeTitle(node.title),
    order: index + 1,
    importance: maxImportanceWithChildren(node.importance, children),
    source: 'outline',
    whyHere: node.whyHere?.trim() || undefined,
    completed: false,
    expanded: false,
    children,
  });

  const rootNodes: TreeNodeData[] = raw.rootNodes
    .slice(0, MAX_ROOT_NODES)
    .map((level0, i) => {
      const level1Nodes = level0.children
        .slice(0, MAX_CHILDREN_PER_NODE)
        .map((level1, j) => {
          const level2Nodes = level1.children
            .slice(0, MAX_CHILDREN_PER_NODE)
            .map((leaf, k) => buildNode(leaf, k, []));

          return buildNode(level1, j, level2Nodes);
        });

      return buildNode(level0, i, level1Nodes);
    });

  const resolvedTitle =
    subjectTitleOverride?.trim() || raw.subjectTitle.trim() || 'Untitled Subject';

  return {
    id: `tree-${crypto.randomUUID()}`,
    subjectTitle: resolvedTitle.slice(0, 120),
    createdAt: now,
    updatedAt: now,
    rootNodes,
  };
}
