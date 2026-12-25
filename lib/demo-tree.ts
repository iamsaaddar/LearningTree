import type { LearningTree } from '@/types/learning-tree';

export const DEMO_ALGORITHMS_TREE_ID = 'demo-algorithms-01';

/**
 * Returns a fresh reference Algorithms sample tree mirroring the 5-topic
 * spine and descending root hierarchy from the visual specification.
 * Completion flags strictly obey the bottom-up roll-up invariant.
 */
export function createDemoAlgorithmsTree(): LearningTree {
  const now = new Date().toISOString();

  return {
    id: DEMO_ALGORITHMS_TREE_ID,
    subjectTitle: 'Algorithms',
    createdAt: now,
    updatedAt: now,
    rootNodes: [
      {
        id: 'alg-01',
        title: 'Foundations',
        order: 1,
        importance: 'critical',
        source: 'outline',
        whyHere:
          'Establishes core programming mechanics required before studying memory layouts and algorithms.',
        completed: true,
        expanded: true,
        children: [
          {
            id: 'alg-01-01',
            title: 'Core Concepts',
            order: 1,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Variables and control flow underpin every algorithmic expression.',
            completed: true,
            expanded: true,
            children: [
              {
                id: 'alg-01-01-01',
                title: 'Variables',
                order: 1,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Understanding typed state and mutation comes before logic branching.',
                completed: true,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-01-01-02',
                title: 'Control Flow',
                order: 2,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Loops and conditionals power iteration and stopping criteria.',
                completed: true,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-01-02',
            title: 'Environment Setup',
            order: 2,
            importance: 'medium',
            source: 'suggested',
            whyHere:
              'A working compiler or runtime lets you test complexity assumptions directly.',
            completed: true,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-01-03',
            title: 'Syntax Basics',
            order: 3,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Fluent syntax keeps cognitive focus on algorithmic design rather than boilerplate.',
            completed: true,
            expanded: false,
            children: [],
          },
        ],
      },
      {
        id: 'alg-02',
        title: 'Data Structures',
        order: 2,
        importance: 'critical',
        source: 'outline',
        whyHere:
          'Choosing the right representation determines the time and space bounds of algorithms.',
        completed: false,
        expanded: true,
        children: [
          {
            id: 'alg-02-01',
            title: 'Linear Structures',
            order: 1,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Sequential layouts introduce pointer vs. contiguous memory trade-offs.',
            completed: false,
            expanded: true,
            children: [
              {
                id: 'alg-02-01-01',
                title: 'Arrays',
                order: 1,
                importance: 'critical',
                source: 'outline',
                whyHere:
                  'Contiguous storage unlocks O(1) indexed access used across sorting and DP.',
                completed: false,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-02-01-02',
                title: 'Linked Lists',
                order: 2,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Dynamic node links prepare you for trees and adjacency lists.',
                completed: false,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-02-02',
            title: 'Non-Linear',
            order: 2,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Hierarchical and networked data require recursive traversal strategies.',
            completed: true,
            expanded: true,
            children: [
              {
                id: 'alg-02-02-01',
                title: 'Trees',
                order: 1,
                importance: 'critical',
                source: 'outline',
                whyHere:
                  'Acyclic hierarchies model search indexes, ASTs, and priority queues.',
                completed: true,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-02-02-02',
                title: 'Graphs',
                order: 2,
                importance: 'critical',
                source: 'outline',
                whyHere:
                  'General vertex-edge models generalize trees to networks and dependencies.',
                completed: true,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-02-03',
            title: 'Hash Tables',
            order: 3,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Amortized O(1) lookups drastically accelerate graph tracking and memoization.',
            completed: true,
            expanded: false,
            children: [],
          },
        ],
      },
      {
        id: 'alg-03',
        title: 'Algorithms',
        order: 3,
        importance: 'critical',
        source: 'outline',
        whyHere:
          'Core problem-solving paradigms build directly on foundational data structures.',
        completed: false,
        expanded: true,
        children: [
          {
            id: 'alg-03-01',
            title: 'Search & Sort',
            order: 1,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Ordering and binary search introduce logarithmic time reductions.',
            completed: true,
            expanded: true,
            children: [
              {
                id: 'alg-03-01-01',
                title: 'Binary Search',
                order: 1,
                importance: 'critical',
                source: 'outline',
                whyHere:
                  'Halving sorted search spaces demonstrates classic O(log n) efficiency.',
                completed: true,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-03-01-02',
                title: 'Quick Sort',
                order: 2,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'In-place partitioning introduces average-case vs. worst-case analysis.',
                completed: true,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-03-02',
            title: 'Recursion',
            order: 2,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Self-referential decomposition is required for trees, graphs, and DP.',
            completed: false,
            expanded: true,
            children: [
              {
                id: 'alg-03-02-01',
                title: 'Divide & Conquer',
                order: 1,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Splitting independent sub-problems scales merge sort and binary trees.',
                completed: true,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-03-02-02',
                title: 'Call Stack',
                order: 2,
                importance: 'high',
                source: 'suggested',
                whyHere:
                  'Visualizing stack frames prevents overflow bugs and clarifies backtracking.',
                completed: false,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-03-03',
            title: 'Graph Traversals',
            order: 3,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Systematic exploration enables shortest-path, cycle, and connectivity checks.',
            completed: false,
            expanded: true,
            children: [
              {
                id: 'alg-03-03-01',
                title: 'BFS',
                order: 1,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Level-by-level queue traversal finds shortest paths in unweighted graphs.',
                completed: false,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-03-03-02',
                title: 'DFS',
                order: 2,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Depth-first exploration unlocks topological sort and cycle detection.',
                completed: false,
                expanded: false,
                children: [],
              },
            ],
          },
          {
            id: 'alg-03-04',
            title: 'Dynamic Programming',
            order: 4,
            importance: 'critical',
            source: 'outline',
            whyHere:
              'Caches overlapping sub-problems to reduce exponential recursion to polynomial time.',
            completed: false,
            expanded: true,
            children: [
              {
                id: 'alg-03-04-01',
                title: 'Memoization',
                order: 1,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Top-down caching turns intuitive recursive definitions into fast code.',
                completed: false,
                expanded: false,
                children: [],
              },
              {
                id: 'alg-03-04-02',
                title: 'Tabulation',
                order: 2,
                importance: 'high',
                source: 'outline',
                whyHere:
                  'Bottom-up state tables remove recursion overhead and enable space compression.',
                completed: false,
                expanded: false,
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: 'alg-04',
        title: 'Systems Architecture',
        order: 4,
        importance: 'high',
        source: 'outline',
        whyHere:
          'Applies algorithmic efficiency to distributed storage, routing, and reliability.',
        completed: false,
        expanded: false,
        children: [
          {
            id: 'alg-04-01',
            title: 'Distributed Cache',
            order: 1,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Hash rings and LRU eviction scale read throughput across nodes.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-04-02',
            title: 'Load Balancing',
            order: 2,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Traffic distribution prevents single-node saturation under load.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-04-03',
            title: 'Message Queues',
            order: 3,
            importance: 'medium',
            source: 'suggested',
            whyHere:
              'Asynchronous buffers decouple producers and absorb bursty workloads.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-04-04',
            title: 'Fault Tolerance',
            order: 4,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Replication, retries, and consensus keep services available during failures.',
            completed: false,
            expanded: false,
            children: [],
          },
        ],
      },
      {
        id: 'alg-05',
        title: 'Applied Design',
        order: 5,
        importance: 'high',
        source: 'outline',
        whyHere:
          'Synthesizes data structures, algorithms, and architecture into real-world systems.',
        completed: false,
        expanded: false,
        children: [
          {
            id: 'alg-05-01',
            title: 'Rate Limiter',
            order: 1,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Token buckets and sliding windows protect APIs from abuse.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-05-02',
            title: 'Search Index',
            order: 2,
            importance: 'high',
            source: 'outline',
            whyHere:
              'Inverted indexes and tries power low-latency text queries.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-05-03',
            title: 'Feed Ranking',
            order: 3,
            importance: 'medium',
            source: 'suggested',
            whyHere:
              'Fan-out strategies blend graph traversal with priority heaps.',
            completed: false,
            expanded: false,
            children: [],
          },
          {
            id: 'alg-05-04',
            title: 'Stream Processing',
            order: 4,
            importance: 'medium',
            source: 'outline',
            whyHere:
              'Windowed aggregations process unbounded event streams efficiently.',
            completed: false,
            expanded: false,
            children: [],
          },
        ],
      },
    ],
  };
}
