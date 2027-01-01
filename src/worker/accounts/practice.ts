import {
  endOf,
  isOpen,
  MAX_DAYS_AHEAD,
  MAX_PICKS,
  MAX_PLANNED,
  mostAtOnce,
  ownPicks,
  parsePicksText,
  PICK_MS,
  type PickWish,
} from '../../app/core/accounts/practice-picks';
import type { D1Database } from './db';
import { kidsOfGroups } from './groups-db';
import { badRequest, notFound } from './http';
import { iso } from './rows';
import { levelStats, picksOf, writePicks } from './sync-db';

/**
 * The levels a grown-up picked for the kids of a group, now or for a later day, and which of them
 * were played since. The website (`practice-handlers.ts`) and an assistant (`../assistant`) both
 * read and change them here, for a group the caller has checked.
 */

export async function practiceOf(db: D1Database, groupId: string, now: number) {
  const [kids, saved, stats] = await Promise.all([
    kidsOfGroups(db, [groupId]),
    savedPicks(db, groupId),
    levelStats(db, groupId, now - PICK_MS, now),
  ]);
  return kids.map(({ id, name }) => ({
    id,
    name,
    picks: (saved.get(id) ?? [])
      .filter((pick) => pick.by === groupId && isOpen(pick, now))
      .map((pick) => {
        const { level, at } = pick;
        const last = stats.find((stat) => stat.player_id === id && stat.level === level);
        return {
          level,
          from: iso(at),
          until: iso(endOf(pick)),
          played: !!last && last.last_played_at >= at,
        };
      }),
  }));
}

/** Gives kids of the group new lists of picks; 404 for any other kid, and then nobody changes. */
export async function savePractice(
  db: D1Database,
  groupId: string,
  change: ReadonlyMap<string, readonly PickWish[]>,
  now: number,
) {
  const [kids, saved] = await Promise.all([kidsOfGroups(db, [groupId]), savedPicks(db, groupId)]);
  const members = new Set(kids.map((kid) => kid.id));
  if ([...change.keys()].some((id) => !members.has(id))) throw notFound();
  const changes = [...change].map(([playerId, wishes]) => ({
    playerId,
    picks: ownPicks(saved.get(playerId) ?? [], groupId, wishes, now),
  }));
  for (const { picks } of changes) {
    if (picks.length > MAX_PLANNED || mostAtOnce(picks) > MAX_PICKS)
      throw badRequest('too_many_levels');
    if (picks.some(({ at }) => at > now + MAX_DAYS_AHEAD * 24 * 3600_000))
      throw badRequest('too_far_ahead');
  }
  await writePicks(db, groupId, changes, now);
}

async function savedPicks(db: D1Database, groupId: string) {
  const rows = await picksOf(db, groupId);
  return new Map(rows.map((row) => [row.player_id, parsePicksText(row.value)]));
}
