import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { locales } from '../../app/core/messages';
import type { D1Database } from '../accounts/db';
import { groupOfUser, kidsOfGroups } from '../accounts/groups-db';
import { ApiError } from '../accounts/http';
import type { PlayerRow } from '../accounts/rows';
import { dayOf, isTimeZone } from './days';
import { firstNames } from './first-names';

/** What the tools of an assistant share: whose desk it is, and how they answer and refuse. */

export interface Desk {
  readonly db: D1Database;
  /** The grown-up who connected the assistant. Every tool sees only their groups. */
  readonly userId: string;
  readonly origin: string;
  readonly now: number;
}

/** Why a tool did not do it, in words the assistant can act on. */
export class Refusal extends Error {}

export const READS = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
export const ADDS = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
/** Replaces or takes away what was there. */
export const REPLACES = { readOnlyHint: false, destructiveHint: true, openWorldHint: false };

/** The API's own refusals that a tool can run into. */
const REFUSALS: Readonly<Record<string, string>> = {
  not_found: 'There is no such group or child here. Look up the ids with list_groups.',
  invalid_name: 'That name does not work: 1 to 30 letters for a child, up to 40 for a group.',
  invalid_age: 'The age has to be between 4 and 11.',
  invalid_class_year: 'The school year has to be between 1 and 4.',
  invalid_kids: 'Add between 1 and 40 children at a time.',
  too_many_levels: 'That is too much at once for one child. Plan fewer levels or spread them out.',
  too_far_ahead: 'Levels can be planned up to 60 days ahead.',
};

export const fields = {
  group: z.string().describe('The id of the group, from list_groups.'),
  children: z
    .array(z.string())
    .min(1)
    .optional()
    .describe('The ids of the children, from list_groups. Leave it out for everyone in the group.'),
  language: z
    .enum(locales)
    .default('en')
    .describe('The language for names of levels and skills: the one you talk in.'),
  timeZone: z
    .string()
    .refine(isTimeZone, 'not a time zone')
    .default('Europe/Vienna')
    .describe('Where the family or class is, as an IANA time zone. It decides when a day starts.'),
  day: z.iso.date(),
  childName: z.string().max(30).describe('The first name is enough.'),
  age: z.number().int().min(4).max(11),
  schoolYear: z.number().int().min(1).max(4),
};

/** Adds a tool that answers with JSON, or says why not. */
export function addTool<Input extends z.ZodObject>(
  server: McpServer,
  name: string,
  config: {
    readonly title: string;
    readonly description: string;
    readonly annotations: typeof READS;
    readonly input: Input;
  },
  run: (input: z.output<Input>) => Promise<unknown>,
) {
  const { title, description, annotations, input } = config;
  server.registerTool<z.ZodType, z.ZodType>(
    name,
    { title, description, annotations: { title, ...annotations }, inputSchema: input },
    async (given: unknown) => {
      try {
        const answer = await run(given as z.output<Input>);
        return { content: [{ type: 'text' as const, text: JSON.stringify(answer) }] };
      } catch (error) {
        return { isError: true, content: [{ type: 'text' as const, text: whyNot(error) }] };
      }
    },
  );
}

function whyNot(error: unknown): string {
  if (error instanceof Refusal) return error.message;
  if (error instanceof ApiError)
    return REFUSALS[error.code] ?? `Scoluna refused this: ${error.code}.`;
  console.error('assistant error', error);
  return 'Something went wrong at Scoluna. Nothing was changed; try again in a moment.';
}

export interface Child {
  readonly id: string;
  /** What the assistant calls them: never more than the first name and an initial. */
  readonly name: string;
  readonly row: PlayerRow;
}

/** A group of this grown-up with its children; any other id is refused. */
export async function groupOf({ db, userId }: Desk, groupId: string) {
  const [group, rows] = await Promise.all([
    groupOfUser(db, groupId, userId),
    kidsOfGroups(db, [groupId]),
  ]);
  if (!group) throw new Refusal(REFUSALS['not_found']);
  return { group, children: childrenOf(rows) };
}

export function childrenOf(rows: readonly PlayerRow[]): readonly Child[] {
  const names = firstNames(rows);
  return rows.map((row) => ({ id: row.id, name: names.get(row.id)!, row }));
}

/** The children a tool was asked about: these, or all of the group. */
export function chosen(children: readonly Child[], ids: readonly string[] | undefined) {
  if (!children.length) throw new Refusal('There are no children in this group yet.');
  if (!ids) return children;
  if (ids.some((id) => !children.some((child) => child.id === id)))
    throw new Refusal('One of these children is not in this group. Look up list_groups.');
  return children.filter(({ id }) => ids.includes(id));
}

export const describeChild = ({ id, name, row }: Child, timeZone: string) => ({
  id,
  name,
  age: row.age,
  school_year: row.class_year,
  last_played: row.last_played_at === null ? null : dayOf(row.last_played_at, timeZone),
});
