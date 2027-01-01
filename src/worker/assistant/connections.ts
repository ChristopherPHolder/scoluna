import { assistantOf } from '../../app/core/accounts/assistants';
import type { GrownUp } from '../accounts/auth';
import { param, type Context } from '../accounts/context';
import { type D1Database, row, rows, statement } from '../accounts/db';
import { json, noContent, notFound } from '../accounts/http';

/** What a grown-up agreed to, as `oauthConsent` keeps it. */

interface ConsentRow {
  readonly id: string;
  readonly clientId: string;
  /** A JSON list. */
  readonly scopes: string;
  readonly createdAt: string | number;
}

function scopesOf({ scopes }: ConsentRow): readonly string[] {
  try {
    const list: unknown = JSON.parse(scopes);
    return Array.isArray(list) ? list.filter((scope) => typeof scope === 'string') : [];
  } catch {
    return [];
  }
}

/** What this grown-up allows this assistant now; null once it is disconnected. */
export async function allowedScopes(db: D1Database, userId: string, clientId: string) {
  const found = await row<ConsentRow>(
    db,
    'SELECT * FROM "oauthConsent" WHERE "userId" = ? AND "clientId" = ?',
    userId,
    clientId,
  );
  return found && assistantOf(clientId) ? scopesOf(found) : null;
}

/** `GET /api/assistants`: the assistants this grown-up has connected. */
export async function listAssistants({ db }: Context, user: GrownUp) {
  const found = await rows<ConsentRow>(
    db,
    'SELECT * FROM "oauthConsent" WHERE "userId" = ? ORDER BY "createdAt"',
    user.id,
  );
  return json({
    assistants: found.flatMap((consent) => {
      const assistant = assistantOf(consent.clientId);
      if (!assistant) return [];
      const { id, createdAt } = consent;
      return [
        {
          id,
          name: assistant.name,
          scopes: scopesOf(consent),
          since: new Date(createdAt).toISOString(),
        },
      ];
    }),
  });
}

/** `DELETE /api/assistants/:id`: takes back what was allowed. Its next request gets nothing. */
export async function disconnectAssistant(context: Context, user: GrownUp) {
  const { db } = context;
  const found = await row<ConsentRow>(
    db,
    'SELECT * FROM "oauthConsent" WHERE "id" = ? AND "userId" = ?',
    param(context, 0),
    user.id,
  );
  if (!found) throw notFound();
  await db.batch(
    ['oauthConsent', 'oauthRefreshToken', 'oauthAccessToken'].map((table) =>
      statement(
        db,
        `DELETE FROM "${table}" WHERE "userId" = ? AND "clientId" = ?`,
        user.id,
        found.clientId,
      ),
    ),
  );
  return noContent();
}
