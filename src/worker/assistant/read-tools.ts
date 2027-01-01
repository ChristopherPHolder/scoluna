import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { REPORT_DAYS, type SkillResult, skillReport } from '../../app/core/skills/skill-report';
import { SKILL_IDS } from '../../app/core/skills/skills';
import { skillText } from '../../app/core/skills/skill-messages';
import { worlds } from '../../app/game-catalog';
import { groupsOfUser, kidsOfGroups } from '../accounts/groups-db';
import { practiceOf } from '../accounts/practice';
import { type LevelStatsRow, levelStats, savedStars } from '../accounts/sync-db';
import { parseSavedStars } from '../accounts/validation';
import { dayOf } from './days';
import {
  addTool,
  childrenOf,
  chosen,
  describeChild,
  type Desk,
  fields,
  groupOf,
  READS,
  Refusal,
} from './desk';
import { type LevelBook, levelBook } from './levels';

/** The tools that only look (docs/architecture/assistants.md). */

const DAY_MS = 24 * 3600_000;
/** With more children than this, progress is skills only: every level of a class is a book. */
const LEVELS_UP_TO = 6;
const LEVELS_PER_CHILD = 30;

export function addReadTools(server: McpServer, desk: Desk) {
  const { db, userId, origin, now } = desk;

  addTool(
    server,
    'list_groups',
    {
      title: 'Groups and children',
      description:
        'The families and classes of this grown-up with their children: first name, age, school year and the day they last played. Start here to learn the ids.',
      annotations: READS,
      input: z.object({ time_zone: fields.timeZone }),
    },
    async ({ time_zone }) => {
      const groups = await groupsOfUser(db, userId);
      const kids = await kidsOfGroups(
        db,
        groups.map(({ id }) => id),
      );
      return {
        today: dayOf(now, time_zone),
        groups: groups.map(({ id, kind, name }) => ({
          id,
          kind,
          name,
          link: `${origin}/account/groups/${id}`,
          children: childrenOf(kids.filter((kid) => kid.group_id === id)).map((child) =>
            describeChild(child, time_zone),
          ),
        })),
      };
    },
  );

  addTool(
    server,
    'get_progress',
    {
      title: 'How the children are getting on',
      description: `What children played in the last days and how it went: rounds, minutes, and per skill whether they can do it, almost can, or find it tricky, with the level to practise next. Skills look back ${REPORT_DAYS} days. For up to ${LEVELS_UP_TO} children it also lists the levels they played, most recent first.`,
      annotations: READS,
      input: z.object({
        group_id: fields.group,
        child_ids: fields.children,
        days: z.number().int().min(1).max(90).default(30).describe('How many days to look back.'),
        language: fields.language,
        time_zone: fields.timeZone,
      }),
    },
    async ({ group_id, child_ids, days, language, time_zone }) => {
      const { children } = await groupOf(desk, group_id);
      const wanted = chosen(children, child_ids);
      const since = (back: number) => levelStats(db, group_id, now - back * DAY_MS, now);
      const [book, period, recent, stars] = await Promise.all([
        levelBook(language),
        since(days),
        since(REPORT_DAYS),
        savedStars(db, group_id),
      ]);
      return {
        days,
        children: wanted.map((child) => {
          const mine = (rows: readonly LevelStatsRow[]) =>
            rows.filter((row) => row.player_id === child.id);
          const played = mine(period);
          const report = skillReport(worlds, {
            recent: mine(recent).map(toSum),
            week: [],
            stars: parseSavedStars(stars.find((row) => row.player_id === child.id)?.stars),
          });
          const total = (of: (row: LevelStatsRow) => number) =>
            played.reduce((sum, row) => sum + of(row), 0);
          const skills = (results: readonly SkillResult[]) =>
            results.map((result) => describeSkill(result, book));
          return {
            ...describeChild(child, time_zone),
            rounds: total((row) => row.rounds),
            minutes: Math.ceil(total((row) => row.seconds) / 60),
            skills: {
              can: skills(report.can),
              almost: skills(report.almost),
              tricky: skills(report.tricky),
              too_early_to_say: report.early.map(book.skillName),
            },
            ...(wanted.length <= LEVELS_UP_TO && {
              levels: played.slice(0, LEVELS_PER_CHILD).map((row) => ({
                ...book.brief(row.level),
                rounds: row.rounds,
                minutes: Math.ceil(row.seconds / 60),
                right_first_try: percent(row.correct, row.correct + row.mistakes),
                best_stars: row.best_stars,
                last_played: dayOf(row.last_played_at, time_zone),
              })),
            }),
          };
        }),
      };
    },
  );

  addTool(
    server,
    'find_levels',
    {
      title: 'Find levels',
      description:
        'Searches the levels that can be planned, by words, skill, school year, game or page of the school book "Zahlenreise 2" (Austria, grade 2). Give at least one of them. Returns ids for plan_levels, what each level practises, an example and a link to try it.',
      annotations: READS,
      input: z.object({
        query: z
          .string()
          .max(100)
          .optional()
          .describe('Words in the chosen language, like "times table of 7" or "clock".'),
        skill: z
          .enum(SKILL_IDS)
          .optional()
          .describe(SKILL_IDS.map((id) => `${id}: ${skillText('en', `skill_${id}`)}`).join('; ')),
        school_year: fields.schoolYear.optional(),
        game: z.string().optional().describe('The id of a game: the part before the number.'),
        book_page: z.number().int().min(1).max(250).optional(),
        limit: z.number().int().min(1).max(40).default(12),
        language: fields.language,
      }),
    },
    async ({ query, skill, school_year, game, book_page, limit, language }) => {
      const book = await levelBook(language);
      const games = book.games();
      if (game && !games.some(({ id }) => id === game))
        throw new Refusal(
          `There is no game "${game}". The games: ${games.map(({ id, name }) => `${id} (${name})`).join(', ')}.`,
        );
      if (!query?.trim() && !skill && !school_year && !game && !book_page)
        throw new Refusal('Say what to look for: words, a skill, a school year, a game or a page.');
      const found = book.find({
        words: query,
        skill,
        game,
        schoolYear: school_year,
        bookPage: book_page,
      });
      return {
        found: found.length,
        levels: found.slice(0, limit).map((id) => book.full(id, origin)),
      };
    },
  );

  addTool(
    server,
    'get_plan',
    {
      title: 'What is planned',
      description:
        'The levels this group has planned: for today and for later days, for whom, and who has played them since. "to_play" are the children who have not played it yet; that is never late.',
      annotations: READS,
      input: z.object({
        group_id: fields.group,
        child_ids: fields.children,
        language: fields.language,
        time_zone: fields.timeZone,
      }),
    },
    async ({ group_id, child_ids, language, time_zone }) => {
      const { children } = await groupOf(desk, group_id);
      const wanted = chosen(children, child_ids);
      const [book, kids] = await Promise.all([levelBook(language), practiceOf(db, group_id, now)]);
      const plan = new Map<
        string,
        { level: string; start: string; last: string; toPlay: string[]; played: string[] }
      >();
      for (const { id, name } of wanted) {
        for (const pick of kids.find((kid) => kid.id === id)?.picks ?? []) {
          const start = dayOf(Date.parse(pick.from), time_zone);
          const last = dayOf(Date.parse(pick.until) - 1, time_zone);
          const key = `${start} ${last} ${pick.level}`;
          const entry = plan.get(key) ?? { level: pick.level, start, last, toPlay: [], played: [] };
          plan.set(key, entry);
          (pick.played ? entry.played : entry.toPlay).push(name);
        }
      }
      return {
        today: dayOf(now, time_zone),
        levels: [...plan.values()]
          .sort((a, b) => a.start.localeCompare(b.start))
          .map(({ level, start, last, toPlay, played }) => ({
            ...book.brief(level),
            start_date: start,
            last_day: last,
            to_play: toPlay,
            played,
          })),
      };
    },
  );
}

const toSum = (row: LevelStatsRow) => ({
  level: row.level,
  rounds: row.rounds,
  seconds: row.seconds,
  correct: row.correct,
  mistakes: row.mistakes,
  bestStars: row.best_stars,
});

/** Rounds from before the games counted answers have none: then there is nothing to say. */
const percent = (part: number, whole: number) =>
  whole ? `${Math.round((100 * part) / whole)} %` : null;

function describeSkill({ skill, tasks, correct, practise }: SkillResult, book: LevelBook) {
  const { id, name } = book.brief(practise.id);
  return {
    skill,
    name: book.skillName(skill),
    ...(tasks && { tasks, right_first_try: percent(correct, tasks) }),
    practise_next: { id, name },
  };
}
