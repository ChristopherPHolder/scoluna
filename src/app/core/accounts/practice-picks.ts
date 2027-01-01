/**
 * "Practise this week" (issue #637): the levels a grown-up picked for a child. The Worker writes
 * them as one of the child's synced saves, so they reach every device like the rest of the
 * progress; the app only reads them. Plain TypeScript: the Worker imports this file too.
 */
export const PICKS_KEY = 'feenland.picks.v1';
/** Up to this many wait at the same time for one child, from one group. */
export const MAX_PICKS = 6;
const DAY_MS = 24 * 3600_000;
/** After this many days a pick quietly disappears, played or not; a shorter one says so itself. */
export const PICK_DAYS = 7;
export const PICK_MS = PICK_DAYS * DAY_MS;
/** A pick can start up to this many days ahead (issue #944). */
export const MAX_DAYS_AHEAD = 60;
/** More than this for one child is no plan any more: two a day for a month. */
export const MAX_PLANNED = 60;
/** A child's device may be slow by this much and still shows what was picked just now. */
const SLOW_CLOCK_MS = 10 * 60_000;

export interface PracticePick {
  readonly level: string;
  /** The group whose grown-up picked it: a family and a class keep their own picks. */
  readonly by: string;
  /** When it starts, epoch milliseconds: when it was picked, or the planned day. */
  readonly at: number;
  /** How many days it stays; `PICK_DAYS` without it. */
  readonly days?: number;
}

/** What a grown-up asks for: a level that waits from now on, or from a day. */
export interface PickWish {
  readonly level: string;
  /** Epoch milliseconds; the past means now. Without it, a pick of this level that is there stays. */
  readonly from?: number;
  readonly days?: number;
}

export const PICK_LEVEL = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/;

/** The picks in a save, oldest first; anything that is not a pick is dropped. */
export function parsePicks(stored: unknown): readonly PracticePick[] {
  if (!stored || typeof stored !== 'object') return [];
  const { version, picks } = stored as Record<string, unknown>;
  if (version !== 1 || !Array.isArray(picks)) return [];
  return picks
    .flatMap((pick: unknown): PracticePick[] => {
      if (!pick || typeof pick !== 'object') return [];
      const { level, by, at, days } = pick as Record<string, unknown>;
      return typeof level === 'string' &&
        PICK_LEVEL.test(level) &&
        typeof by === 'string' &&
        typeof at === 'number'
        ? [{ level, by, at, ...(isShort(days) && { days }) }]
        : [];
    })
    .sort((a, b) => a.at - b.at);
}

export function parsePicksText(text: string | null): readonly PracticePick[] {
  try {
    return parsePicks(JSON.parse(text ?? 'null'));
  } catch {
    return [];
  }
}

const isShort = (days: unknown): days is number =>
  typeof days === 'number' && Number.isInteger(days) && days >= 1 && days < PICK_DAYS;

/** When a pick disappears. */
export const endOf = ({ at, days }: Pick<PracticePick, 'at' | 'days'>) =>
  at + (days ?? PICK_DAYS) * DAY_MS;

/** Not over yet: it waits for the child, or for its day. */
export const isOpen = (pick: PracticePick, now: number) => endOf(pick) > now;

/** The child sees it now. */
export const isActive = (pick: PracticePick, now: number) =>
  isOpen(pick, now) && pick.at <= now + SLOW_CLOCK_MS;

/** How many picks wait together on the fullest day: at most `MAX_PICKS` are fine. */
export function mostAtOnce(picks: readonly Pick<PracticePick, 'at' | 'days'>[]): number {
  return Math.max(
    0,
    ...picks.map(({ at }) => picks.filter((other) => other.at <= at && endOf(other) > at).length),
  );
}

/** One group's picks after its grown-up chose these: one that stays keeps its days. */
export function ownPicks(
  picks: readonly PracticePick[],
  by: string,
  wishes: readonly PickWish[],
  now: number,
): readonly PracticePick[] {
  const mine = picks.filter((pick) => pick.by === by && isOpen(pick, now));
  const same = ({ level, from }: PickWish) =>
    mine.find((pick) => pick.level === level && pick.at === from);
  const kept = new Set(wishes.map(same));
  const wanted = wishes.map((wish): PracticePick => {
    const { level, from, days } = wish;
    const old =
      same(wish) ?? (from === undefined && mine.find((p) => p.level === level && !kept.has(p)));
    if (old) return old;
    return { level, by, at: Math.max(from ?? now, now), ...(isShort(days) && { days }) };
  });
  return wanted.filter(
    (pick, index) =>
      wanted.findIndex((other) => other.level === pick.level && other.at === pick.at) === index,
  );
}
