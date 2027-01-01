import type { GrownUp } from './auth';
import type { Context } from './context';
import { requireGroup } from './group-access';
import { json, readObject } from './http';
import { practiceOf, savePractice } from './practice';
import { parsePracticeChange } from './validation';

/**
 * "Practise this week" on the website (issue #637). A grown-up sees and changes only their own
 * group's picks.
 */

export async function getPractice(context: Context, user: GrownUp) {
  const group = await requireGroup(context, user);
  return json({ kids: await practiceOf(context.db, group.id, context.now) });
}

/** `{ kids: { <kid id>: [<pick>, …] } }`; a kid who is not named keeps their picks. */
export async function setPractice(context: Context, user: GrownUp) {
  const group = await requireGroup(context, user);
  const change = parsePracticeChange(await readObject(context.request));
  await savePractice(context.db, group.id, change, context.now);
  return json({ kids: await practiceOf(context.db, group.id, context.now) });
}
