import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { GROUP_KINDS } from '../../app/core/accounts/accounts-api';
import {
  MAX_DAYS_AHEAD,
  MAX_PICKS,
  MAX_PLANNED,
  mostAtOnce,
  PICK_DAYS,
} from '../../app/core/accounts/practice-picks';
import { createGroup, kidsOfGroups, renameGroup } from '../accounts/groups-db';
import { createChildren } from '../accounts/players';
import { canManageKid, updatePlayer } from '../accounts/players-db';
import { practiceOf, savePractice } from '../accounts/practice';
import {
  MAX_GROUP_NAME_LENGTH,
  MAX_KIDS_PER_CALL,
  parseGroupName,
  parseKidFields,
  parseNewKids,
} from '../accounts/validation';
import { dayOf, startOfDay } from './days';
import {
  ADDS,
  addTool,
  childrenOf,
  chosen,
  describeChild,
  type Desk,
  fields,
  groupOf,
  Refusal,
  REPLACES,
} from './desk';
import { isPlanLevel, levelBook } from './levels';

/**
 * The tools that change something (docs/architecture/assistants.md), only for an assistant that
 * may. None of them deletes a child or a group, and none hands out a login.
 */

const DAY_MS = 24 * 3600_000;

interface Planned {
  readonly level: string;
  readonly at: number;
  readonly days: number;
}

export function addManageTools(server: McpServer, desk: Desk) {
  const { db, userId, origin, now } = desk;

  /** What each child of a group has now. */
  const plans = async (groupId: string) =>
    new Map(
      (await practiceOf(db, groupId, now)).map(({ id, picks }) => [
        id,
        picks.map(({ level, from, until }): Planned => {
          const at = Date.parse(from);
          return { level, at, days: Math.round((Date.parse(until) - at) / DAY_MS) };
        }),
      ]),
    );

  const save = (groupId: string, changed: ReadonlyMap<string, readonly Planned[]>) =>
    savePractice(
      db,
      groupId,
      new Map(
        [...changed].map(([id, levels]) => [
          id,
          levels.map(({ level, at, days }) => ({ level, from: at, days })),
        ]),
      ),
      now,
    );

  addTool(
    server,
    'plan_levels',
    {
      title: 'Plan levels',
      description: `Adds levels to the plan of some or all children of a group, each from a start day (today up to ${MAX_DAYS_AHEAD} days ahead). Keeps what is planned already. A child can have ${MAX_PICKS} waiting at the same time and is shown two a day. Ask before you save a plan the grown-up has not agreed to.`,
      annotations: ADDS,
      input: z.object({
        group_id: fields.group,
        child_ids: fields.children,
        levels: z
          .array(
            z.object({
              level_id: z.string().describe('From find_levels.'),
              start_date: fields.day.optional().describe('YYYY-MM-DD; today without it.'),
            }),
          )
          .min(1)
          .max(MAX_PLANNED),
        days: z
          .number()
          .int()
          .min(1)
          .max(PICK_DAYS)
          .optional()
          .describe(
            `For how many days each level waits. Leave it out: then it is ${PICK_DAYS}, or as many as fit when the plan is full.`,
          ),
        language: fields.language,
        time_zone: fields.timeZone,
      }),
    },
    async ({ group_id, child_ids, levels, days, language, time_zone }) => {
      const { children } = await groupOf(desk, group_id);
      const wanted = chosen(children, child_ids);
      const unknown = levels.filter(({ level_id }) => !isPlanLevel(level_id));
      if (unknown.length)
        throw new Refusal(
          `There is no level ${unknown.map(({ level_id }) => `"${level_id}"`).join(', ')}. Use the ids from find_levels. Nothing was saved.`,
        );
      const today = dayOf(now, time_zone);
      const wishes = levels.map(({ level_id, start_date = today }) => {
        if (start_date < today)
          throw new Refusal(`${start_date} is over; today is ${today}. Nothing was saved.`);
        const start = startOfDay(start_date, time_zone)!;
        if (start > now + MAX_DAYS_AHEAD * DAY_MS)
          throw new Refusal(
            `${start_date} is too far away: at most ${MAX_DAYS_AHEAD} days ahead. Nothing was saved.`,
          );
        return { level: level_id, at: Math.max(start, now) };
      });
      const before = await plans(group_id);

      const withNew = (childId: string, stay: number) => {
        const plan = [...(before.get(childId) ?? [])];
        const added: Planned[] = [];
        for (const { level, at } of wishes) {
          const end = at + stay * DAY_MS;
          const there = plan.some(
            (old) => old.level === level && old.at < end && old.at + old.days * DAY_MS > at,
          );
          if (there) continue;
          const pick = { level, at, days: stay };
          plan.push(pick);
          added.push(pick);
        }
        return { plan, added };
      };
      const overfull = (stay: number) =>
        wanted.filter(({ id }) => {
          const { plan, added } = withNew(id, stay);
          return added.length > 0 && (mostAtOnce(plan) > MAX_PICKS || plan.length > MAX_PLANNED);
        });
      let stay = days ?? PICK_DAYS;
      while (days === undefined && stay > 1 && overfull(stay).length) stay--;
      const tooMany = overfull(stay);
      if (tooMany.length)
        throw new Refusal(
          `Too much at once for ${tooMany.map(({ name }) => name).join(', ')}: at most ${MAX_PICKS} levels can wait at the same time. Spread them over more days, let them wait for fewer days, or remove some. Nothing was saved.`,
        );

      const results = wanted.map((child) => ({ child, ...withNew(child.id, stay) }));
      const changed = results.filter(({ added }) => added.length);
      if (changed.length)
        await save(group_id, new Map(changed.map(({ child, plan }) => [child.id, plan])));
      const book = await levelBook(language);
      return {
        saved: wishes.map((wish) => {
          const got = ({ added }: (typeof results)[number]) =>
            added.some(({ level, at }) => level === wish.level && at === wish.at);
          return {
            ...book.brief(wish.level),
            start_date: dayOf(wish.at, time_zone),
            last_day: dayOf(wish.at + stay * DAY_MS - 1, time_zone),
            planned_for: results.filter(got).map(({ child }) => child.name),
            had_it_already: results.filter((r) => !got(r)).map(({ child }) => child.name),
          };
        }),
        link: `${origin}/account/groups/${group_id}/practice`,
      };
    },
  );

  addTool(
    server,
    'remove_planned_levels',
    {
      title: 'Take levels out of the plan',
      description:
        'Takes planned levels out again, by level, by start day or both. What the children already played stays in their progress. To move a level to another day, remove it and plan it again.',
      annotations: REPLACES,
      input: z.object({
        group_id: fields.group,
        child_ids: fields.children,
        level_ids: z.array(z.string()).min(1).optional(),
        from_date: fields.day.optional().describe('Only levels that start on this day or later.'),
        to_date: fields.day.optional().describe('Only levels that start on this day or earlier.'),
        everything: z
          .literal(true)
          .optional()
          .describe('Needed to empty the plan: when no level and no day is given.'),
        time_zone: fields.timeZone,
      }),
    },
    async ({ group_id, child_ids, level_ids, from_date, to_date, everything, time_zone }) => {
      if (!level_ids && !from_date && !to_date && !everything)
        throw new Refusal('Say which levels or days, or set "everything". Nothing was removed.');
      const { children } = await groupOf(desk, group_id);
      const wanted = chosen(children, child_ids);
      const before = await plans(group_id);
      const goes = ({ level, at }: Planned) => {
        const day = dayOf(at, time_zone);
        return (
          (!level_ids || level_ids.includes(level)) &&
          (!from_date || day >= from_date) &&
          (!to_date || day <= to_date)
        );
      };
      const changed = wanted.flatMap(({ id, name }) => {
        const plan = before.get(id) ?? [];
        const removed = plan.filter(goes).length;
        return removed ? [{ id, name, removed, plan: plan.filter((pick) => !goes(pick)) }] : [];
      });
      if (changed.length) await save(group_id, new Map(changed.map(({ id, plan }) => [id, plan])));
      return { removed: changed.map(({ name, removed }) => ({ child: name, levels: removed })) };
    },
  );

  addTool(
    server,
    'create_group',
    {
      title: 'Make a family or class',
      description: 'Makes a new, empty family or class. Add the children with add_children.',
      annotations: ADDS,
      input: z.object({
        kind: z.enum(GROUP_KINDS),
        name: z.string().max(MAX_GROUP_NAME_LENGTH),
      }),
    },
    async ({ kind, name }) => {
      const group = await createGroup(db, userId, { kind, name: parseGroupName(name) }, now);
      return { id: group.id, name: group.name, link: `${origin}/account/groups/${group.id}` };
    },
  );

  addTool(
    server,
    'rename_group',
    {
      title: 'Rename a family or class',
      description: 'Gives a family or class a new name.',
      annotations: REPLACES,
      input: z.object({ group_id: fields.group, name: z.string().max(MAX_GROUP_NAME_LENGTH) }),
    },
    async ({ group_id, name }) => {
      const { group } = await groupOf(desk, group_id);
      const parsed = parseGroupName(name);
      await renameGroup(db, group.id, parsed);
      return { id: group.id, name: parsed };
    },
  );

  addTool(
    server,
    'add_children',
    {
      title: 'Add children',
      description:
        'Adds children to a family or class. First names are enough; leave surnames out. Each child gets a login card, which the grown-up opens with the link in the answer.',
      annotations: ADDS,
      input: z.object({
        group_id: fields.group,
        children: z
          .array(
            z.object({
              name: fields.childName,
              age: fields.age.optional(),
              school_year: fields.schoolYear.optional(),
            }),
          )
          .min(1)
          .max(MAX_KIDS_PER_CALL),
        time_zone: fields.timeZone,
      }),
    },
    async ({ group_id, children, time_zone }) => {
      const { group } = await groupOf(desk, group_id);
      const kids = parseNewKids({
        kids: children.map(({ name, age, school_year }) => ({
          name,
          age,
          classYear: school_year,
        })),
      });
      const made = new Set((await createChildren(db, group.id, kids, now)).map(({ id }) => id));
      const all = childrenOf(await kidsOfGroups(db, [group.id]));
      return {
        added: all.filter(({ id }) => made.has(id)).map((child) => describeChild(child, time_zone)),
        login_cards: `${origin}/account/groups/${group.id}/cards`,
        next: 'The grown-up opens login_cards, makes a pattern for each child and prints or shows the card. You never see the logins.',
      };
    },
  );

  addTool(
    server,
    'update_child',
    {
      title: 'Change a child’s details',
      description:
        'Changes the name, age or school year of a child. A new name replaces the whole name, also a surname you do not see.',
      annotations: REPLACES,
      input: z.object({
        child_id: z.string().describe('From list_groups.'),
        name: fields.childName.optional(),
        age: fields.age.optional(),
        school_year: fields.schoolYear.optional(),
      }),
    },
    async ({ child_id, name, age, school_year }) => {
      if (!(await canManageKid(db, userId, child_id)))
        throw new Refusal('There is no such child here. Look up list_groups.');
      const changes = parseKidFields({ name, age, classYear: school_year }, [
        'name',
        'age',
        'classYear',
      ]);
      if (!Object.keys(changes).length) throw new Refusal('Say what to change.');
      await updatePlayer(db, child_id, changes, now);
      return { changed: child_id, ...(name && { name }), age, school_year };
    },
  );
}
