import { z } from 'zod';
import type { LearningTree, TreeNodeData } from '@/types/learning-tree';
import { MAX_CHILDREN_PER_NODE } from '@/lib/tree-status';

export const MIN_OUTLINE_LENGTH = 12;
export const MAX_OUTLINE_LENGTH = 20000;
export const MAX_ROOT_NODES = 10;

export const LEARNING_TREE_SYSTEM_INSTRUCTION = `You are the curriculum-structuring engine for LearningTree, an app that turns a raw subject outline into a horizontal hexagon spine with descending root-branch sub-topics.

Rules:
1. Strip all administrative fluff (course codes, CLOs, grading rubrics, instructor names, office hours, dates, textbook editions, filler text).
2. Extract the core main topics strictly anchored in the provided outline. Order them left-to-right in the most logical study sequence (prerequisites first, then core concepts, then applied/advanced topics). Set their "source" to "outline". Never hallucinate unrelated chapters.
3. Under each main topic, break out clear sub-topics (up to 2 nested levels below the main spine: level 1 branches and level 2 leaf concepts). Keep syllabus-derived nodes marked as "outline". If a topic is vague or benefits from essential tightly scoped clarifying sub-topics, you may add helpful ones marked as "suggested".
4. Enforce strict limits:
   - At most 10 main spine topics (rootNodes).
   - At most 5 children per node.
   - Keep titles concise (2 to 4 words ideal, never longer than 6 words) with NO numbering prefixes like "01", "1.1", or "Week 1:" because the UI renders indices automatically.
5. Assign "importance" ("critical", "high", or "medium") and a crisp 1-sentence "whyHere" note explaining why the topic sits in this position in the learning order.
6. Set "order" as a 1-based sequential integer within each sibling list.
7. Derive a concise, clean "subjectTitle" (1 to 4 words) if none is supplied.
8. Output strictly valid JSON matching the provided schema.`;

const importanceJsonSchema = {
  type: 'string',
  enum: ['critical', 'high', 'medium'],
  description: 'Relative study importance of this topic.',
} as const;

const sourceJsonSchema = {
  type: 'string',
  enum: ['outline', 'suggested'],
  description:
    'Use "outline" if grounded in the submitted syllabus, or "suggested" if added to clarify a prerequisite or sub-concept.',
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
      description: 'Short subject name (1 to 4 words), e.g., Operating Systems.',
    },
    rootNodes: {
      type: 'array',
      description: 'Ordered main horizontal spine topics (prerequisites first).',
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
            description: 'One concise sentence explaining sequencing.',
          },
          children: {
            type: 'array',
            description: 'Up to 5 Level-1 sub-topics under this main topic.',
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
                  description: 'Up to 5 Level-2 leaf concepts.',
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
  importance: z.enum(['critical', 'high', 'medium']).default('medium'),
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

/**
 * Converts validated raw AI JSON into a normalized LearningTree with fresh
 * UUIDs, depth <= 3, <= 5 children per node, and reset completion/expansion flags.
 */
export function normalizeGeneratedTree(
  raw: RawGeneratedTree,
  subjectTitleOverride?: string
): LearningTree {
  const now = new Date().toISOString();

  const buildNode = (
    node: {
      title: string;
      importance: 'critical' | 'high' | 'medium';
      source: 'outline' | 'suggested';
      whyHere?: string;
    },
    index: number,
    children: TreeNodeData[]
  ): TreeNodeData => ({
    id: `node-${crypto.randomUUID()}`,
    title: cleanNodeTitle(node.title),
    order: index + 1,
    importance: node.importance,
    source: node.source,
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
