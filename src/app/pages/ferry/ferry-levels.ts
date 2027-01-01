import type { MessageKey } from '../../core/messages';
import { stagesFrom } from '../../core/level-cards';
import { ferryLevels } from './ferry-cards';
export { ferryLevels, TOTAL_STAGES } from './ferry-cards';

// The level list is in the start bundle, for the catalog. What makes and judges the trips is in
// `ferry-tasks.ts`, which loads with the game.

/** Both ends included. */
export type Span = readonly [number, number];

/** How one turn of a level is made. */
export type Recipe =
  /** Call the penguins aboard, ferry by ferry, until the next one would not be full. */
  | { readonly kind: 'board'; readonly seats: readonly number[]; readonly trips: Span }
  /** How many ferries sail full, and how many penguins have to wait? */
  | {
      readonly kind: 'trips';
      readonly seats: readonly number[];
      readonly trips: Span;
      /** Fish crates stand on so many seats of every ferry. */
      readonly cargo?: Span;
      /** The crowd fills every ferry: plain sharing, and nobody is asked who waits. */
      readonly even?: true;
    }
  /** The last ferry is not full yet: how many penguins still have to come? */
  | { readonly kind: 'fill'; readonly seats: readonly number[]; readonly trips: Span }
  /** The night ferry also sails half empty: how many trips until everyone is home? */
  | { readonly kind: 'home'; readonly seats: readonly number[]; readonly trips: Span }
  /** The night ferry sails only so many times: which of three is just big enough? */
  | { readonly kind: 'moon'; readonly seats: readonly number[]; readonly trips: Span }
  /** Several ferries leave at once, with the same number on each. */
  | {
      readonly kind: 'share';
      readonly ferries: readonly number[];
      readonly each: Span;
      /** Nobody stays: those left over spread out, so some ferries carry one more. */
      readonly night?: boolean;
    }
  /** Which of three ferries leaves nobody behind, or exactly so many? */
  | {
      readonly kind: 'pick';
      readonly seats: readonly number[];
      readonly crowd: Span;
      readonly rest: Span;
    }
  /** The ferries are full and some wait: how many penguins are there? */
  | {
      readonly kind: 'crowd';
      readonly seats: readonly number[];
      readonly trips: Span;
      readonly rest: Span;
      /** At night nobody waits: `rest` is the number of empty seats on the last ferry. */
      readonly night?: boolean;
    }
  /** Ferries of different sizes: every seat taken and nobody left behind. */
  | {
      readonly kind: 'fleet';
      readonly fleets: readonly (readonly number[])[];
      readonly crowd: Span;
      /** Only numbers where always sending the biggest ferry does not work. */
      readonly tricky?: boolean;
    }
  /** The same, but exactly so many ferries sail: every landing place gets one. */
  | {
      readonly kind: 'fleet';
      readonly fleets: readonly (readonly number[])[];
      readonly docks: Span;
    };
export type TaskKind = Recipe['kind'];
/** The films: one for each kind, and one for each twist on it. */
export type DemoKind = TaskKind | 'leave' | 'cargo' | 'fair' | 'gaps' | 'docks' | 'table' | 'even';

export interface FerryStage {
  readonly stage: number;
  readonly group: MessageKey;
  /** The crowds of a round; the last one brings the special passenger and pays double. */
  readonly turns: readonly Recipe[];
  /** The turns before the last come in any order. */
  readonly mixed?: boolean;
  readonly example: string;
  /** The film on the level card. */
  readonly demo: DemoKind;
  readonly masteryStars: 2 | 3;
  /** The levels about one times table: how the level row names it, after × or ÷. */
  readonly table?: string;
  /** The level only shares: its name starts with ÷. */
  readonly shares?: true;
}
/** Whether the level is about one times table, like a page of the school book. */
export const isTableStage = ({ table }: FerryStage): boolean => table !== undefined;

const board = (seats: number, ...trips: Span): Recipe => ({ kind: 'board', seats: [seats], trips });
const trips = (seats: readonly number[], ...span: Span): Recipe => ({
  kind: 'trips',
  seats,
  trips: span,
});
/** A sum of the times table: full ferries, and nobody waits. */
const table = (seats: number, ...span: Span): Recipe => ({
  kind: 'crowd',
  seats: [seats],
  trips: span,
  rest: [0, 0],
});
/** The same the other way round: how many ferries does the crowd fill? */
const even = (seats: readonly number[], ...span: Span): Recipe => ({
  kind: 'trips',
  seats,
  trips: span,
  even: true,
});
/** One times table, from small to big. */
const tableTurns = (seats: number, most = 10): readonly Recipe[] => [
  table(seats, 2, 5),
  table(seats, 2, 6),
  table(seats, 3, 7),
  table(seats, 3, 7),
  table(seats, 3, most),
  table(seats, 5, most),
];
/** One times table, forwards and back. */
const bothWays = (seats: number): readonly Recipe[] => [
  table(seats, 2, 5),
  even([seats], 2, 5),
  table(seats, 3, 8),
  even([seats], 3, 8),
  table(seats, 5, 10),
  even([seats], 5, 10),
];
const load = (seats: readonly number[], cargo: Span, ...span: Span): Recipe => ({
  kind: 'trips',
  seats,
  trips: span,
  cargo,
});
const fill = (seats: readonly number[], ...span: Span): Recipe => ({
  kind: 'fill',
  seats,
  trips: span,
});
const moon = (seats: readonly number[], ...span: Span): Recipe => ({
  kind: 'moon',
  seats,
  trips: span,
});
const home = (seats: readonly number[], ...span: Span): Recipe => ({
  kind: 'home',
  seats,
  trips: span,
});
const share = (ferries: readonly number[], ...each: Span): Recipe => ({
  kind: 'share',
  ferries,
  each,
});
const fair = (ferries: readonly number[], ...each: Span): Recipe => ({
  kind: 'share',
  ferries,
  each,
  night: true,
});
const pick = (seats: readonly number[], crowd: Span, rest: Span = [0, 0]): Recipe => ({
  kind: 'pick',
  seats,
  crowd,
  rest,
});
const crowd = (seats: readonly number[], span: Span, rest: Span): Recipe => ({
  kind: 'crowd',
  seats,
  trips: span,
  rest,
});
const gaps = (seats: readonly number[], span: Span, rest: Span): Recipe => ({
  kind: 'crowd',
  seats,
  trips: span,
  rest,
  night: true,
});
const docks = (fleets: readonly (readonly number[])[], ...span: Span): Recipe => ({
  kind: 'fleet',
  fleets,
  docks: span,
});
const fleet = (fleets: readonly (readonly number[])[], span: Span, tricky?: boolean): Recipe => ({
  kind: 'fleet',
  fleets,
  crowd: span,
  tricky,
});

export const ferryStages = stagesFrom<FerryStage>(ferryLevels, [
  // One times table at a time, in the order of the school book. Sharing comes in where the book
  // teaches it (page 81), and `book-links.spec.ts` checks every level against its pages.
  { stage: 21, table: '2', turns: tableTurns(2), demo: 'table', masteryStars: 2 },
  { stage: 22, table: '10', turns: tableTurns(10, 9), demo: 'table', masteryStars: 2 },
  {
    stage: 32,
    table: '2 + 1',
    turns: [
      crowd([2], [2, 5], [1, 1]),
      crowd([2], [2, 6], [1, 1]),
      crowd([2], [3, 8], [1, 1]),
      crowd([2], [4, 9], [1, 1]),
      crowd([2], [2, 6], [1, 1]),
      crowd([2], [6, 9], [1, 1]),
    ],
    demo: 'crowd',
    masteryStars: 2,
  },
  { stage: 23, table: '5', turns: tableTurns(5), demo: 'table', masteryStars: 2 },
  {
    stage: 24,
    table: ' 2, 5, 10',
    shares: true,
    turns: [
      even([2], 2, 6),
      even([5], 2, 5),
      even([10], 2, 6),
      even([2], 5, 10),
      even([5], 4, 10),
      even([2, 5, 10], 6, 9),
    ],
    demo: 'even',
    masteryStars: 2,
  },
  { stage: 25, table: '4', turns: bothWays(4), demo: 'table', masteryStars: 2 },
  { stage: 26, table: '3', turns: bothWays(3), demo: 'table', masteryStars: 2 },
  { stage: 27, table: '6', turns: bothWays(6), demo: 'table', masteryStars: 2 },
  { stage: 28, table: '8', turns: bothWays(8), demo: 'table', masteryStars: 2 },
  { stage: 29, table: '9', turns: bothWays(9), demo: 'table', masteryStars: 2 },
  { stage: 30, table: '7', turns: tableTurns(7), demo: 'table', masteryStars: 2 },
  {
    stage: 31,
    table: ' 3–9',
    shares: true,
    turns: [
      even([7], 2, 5),
      even([3, 4], 4, 10),
      even([6, 8], 2, 6),
      even([7], 4, 10),
      even([9], 3, 9),
      even([6, 7, 8, 9], 6, 10),
    ],
    demo: 'even',
    masteryStars: 2,
  },
  {
    stage: 1,
    turns: [board(5, 2, 2), board(2, 3, 4), board(5, 2, 3), board(3, 3, 4), board(10, 2, 3)],
    demo: 'board',
    masteryStars: 2,
  },
  {
    stage: 2,
    turns: [
      trips([5], 2, 4),
      trips([2], 3, 7),
      trips([10], 2, 4),
      trips([5], 3, 6),
      trips([2], 5, 9),
      trips([10, 5], 5, 8),
    ],
    demo: 'trips',
    masteryStars: 2,
  },
  {
    stage: 3,
    turns: [
      trips([3], 2, 4),
      trips([4], 2, 4),
      trips([3], 4, 7),
      trips([4], 4, 6),
      trips([3], 6, 9),
      trips([4], 6, 9),
    ],
    demo: 'trips',
    masteryStars: 2,
  },
  {
    stage: 15,
    turns: [
      fill([5], 2, 3),
      fill([10], 1, 3),
      fill([3], 3, 6),
      fill([4], 3, 6),
      fill([5, 10], 4, 7),
      fill([3, 4], 5, 8),
    ],
    demo: 'fill',
    masteryStars: 2,
  },
  {
    stage: 4,
    turns: [
      trips([6], 2, 4),
      trips([9], 2, 4),
      trips([7], 2, 5),
      trips([8], 3, 5),
      trips([6, 7], 4, 7),
      trips([8, 9], 5, 8),
    ],
    demo: 'trips',
    masteryStars: 2,
  },
  {
    stage: 16,
    turns: [
      load([6], [1, 1], 2, 4),
      load([7], [2, 2], 3, 5),
      load([5], [1, 2], 3, 6),
      load([8], [2, 4], 3, 6),
      load([9], [1, 3], 3, 6),
      load([10], [1, 4], 4, 7),
    ],
    demo: 'cargo',
    masteryStars: 2,
  },
  {
    stage: 5,
    turns: [
      home([5], 2, 4),
      home([2], 3, 6),
      home([10], 2, 5),
      home([3], 3, 6),
      home([4], 3, 6),
      home([5, 4], 5, 8),
    ],
    demo: 'home',
    masteryStars: 2,
  },
  {
    stage: 6,
    mixed: true,
    turns: [
      trips([3, 4], 3, 6),
      home([3, 4], 3, 6),
      trips([6], 2, 5),
      home([5, 6], 3, 6),
      home([7, 8], 2, 4),
      trips([7, 8, 9], 3, 6),
    ],
    demo: 'home',
    masteryStars: 2,
  },
  {
    stage: 17,
    turns: [
      moon([2, 5, 10], 2, 3),
      moon([3, 4, 5, 6], 2, 3),
      moon([3, 4, 5, 6, 10], 3, 4),
      moon([5, 6, 7, 8], 2, 4),
      moon([4, 5, 6, 7], 4, 6),
      moon([6, 7, 8, 9], 3, 6),
    ],
    demo: 'moon',
    masteryStars: 2,
  },
  {
    stage: 7,
    turns: [
      share([2], 3, 5),
      share([3], 2, 4),
      share([2], 5, 8),
      share([4], 2, 4),
      share([5], 2, 4),
      share([3], 4, 7),
    ],
    demo: 'share',
    masteryStars: 2,
  },
  {
    stage: 8,
    turns: [
      share([4], 3, 6),
      share([5], 3, 6),
      share([3], 6, 9),
      share([6], 3, 5),
      share([4, 5], 6, 8),
      share([6], 5, 8),
    ],
    demo: 'share',
    masteryStars: 2,
  },
  {
    stage: 18,
    turns: [
      fair([3], 2, 4),
      fair([4], 2, 4),
      fair([3], 4, 7),
      fair([5], 3, 5),
      fair([4, 5], 4, 7),
      fair([6], 4, 7),
    ],
    demo: 'fair',
    masteryStars: 2,
  },
  {
    stage: 9,
    turns: [
      pick([2, 3, 5, 10], [9, 20]),
      pick([2, 3, 4, 5], [9, 24]),
      pick([3, 4, 5, 6], [12, 30]),
      pick([3, 4, 5, 10], [12, 32]),
      pick([4, 5, 6, 7], [16, 42]),
      pick([6, 7, 8, 9], [24, 64]),
    ],
    demo: 'pick',
    masteryStars: 2,
  },
  {
    stage: 10,
    turns: [
      pick([2, 3, 5], [8, 18], [1, 1]),
      pick([3, 4, 5], [10, 24], [1, 2]),
      pick([3, 4, 5, 6], [12, 30], [1, 3]),
      pick([4, 5, 6, 10], [16, 36], [2, 4]),
      pick([5, 6, 7, 8], [20, 48], [1, 4]),
      pick([6, 7, 8, 9], [25, 60], [2, 5]),
    ],
    demo: 'leave',
    masteryStars: 2,
  },
  {
    stage: 11,
    turns: [
      crowd([5], [2, 4], [1, 4]),
      crowd([10], [2, 6], [1, 9]),
      crowd([3, 4], [3, 6], [1, 3]),
      crowd([6], [3, 6], [1, 5]),
      crowd([7, 8], [2, 5], [1, 6]),
      crowd([8, 9], [4, 8], [1, 7]),
    ],
    demo: 'crowd',
    masteryStars: 2,
  },
  {
    stage: 19,
    turns: [
      gaps([5], [2, 4], [1, 3]),
      gaps([10], [2, 5], [1, 4]),
      gaps([4], [3, 6], [1, 2]),
      gaps([6], [3, 6], [1, 4]),
      gaps([7, 8], [3, 5], [1, 4]),
      gaps([8, 9], [4, 8], [1, 5]),
    ],
    demo: 'gaps',
    masteryStars: 2,
  },
  {
    stage: 12,
    turns: [
      fleet([[2, 5]], [7, 12]),
      fleet([[3, 5]], [11, 16]),
      fleet([[2, 5]], [11, 17], true),
      fleet([[3, 4]], [10, 18], true),
      fleet([[3, 5]], [14, 23], true),
    ],
    demo: 'fleet',
    masteryStars: 2,
  },
  {
    stage: 13,
    turns: [
      fleet([[3, 4]], [13, 20], true),
      fleet([[4, 5]], [16, 27], true),
      fleet([[3, 7]], [15, 28], true),
      fleet(
        [
          [4, 6, 9],
          [3, 5, 8],
        ],
        [19, 32],
        true,
      ),
      fleet(
        [
          [4, 7, 9],
          [5, 6, 9],
        ],
        [24, 40],
        true,
      ),
    ],
    demo: 'fleet',
    masteryStars: 2,
  },
  {
    stage: 20,
    turns: [
      docks([[2, 5]], 3, 4),
      docks([[3, 5]], 4, 4),
      docks(
        [
          [2, 4],
          [3, 6],
        ],
        4,
        5,
      ),
      docks(
        [
          [4, 7],
          [3, 8],
        ],
        4,
        5,
      ),
      docks(
        [
          [4, 6, 9],
          [3, 5, 8],
        ],
        5,
        6,
      ),
    ],
    demo: 'docks',
    masteryStars: 2,
  },
  {
    stage: 14,
    mixed: true,
    turns: [
      load([7, 8, 9, 10], [1, 3], 4, 7),
      home([6, 7, 8, 9], 3, 6),
      fair([4, 5, 6], 5, 8),
      pick([5, 6, 7, 8, 9], [24, 56], [1, 4]),
      gaps([6, 7, 8], [4, 7], [1, 4]),
      fleet(
        [
          [4, 7],
          [5, 8],
          [4, 9],
        ],
        [20, 36],
        true,
      ),
    ],
    demo: 'trips',
    masteryStars: 3,
  },
]);

export function ferryStage(id: string | null | undefined): FerryStage | undefined {
  return ferryStages.find((stage) => `ferry-${stage.stage}` === id);
}
export const ferryPosition = (stage: FerryStage): number => ferryStages.indexOf(stage) + 1;
