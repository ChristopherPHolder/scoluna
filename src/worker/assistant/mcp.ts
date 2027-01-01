import { requireMcpAuth } from '@better-auth/mcp';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import {
  ASSISTANT_PATH,
  ASSISTANTS_PAGE,
  MANAGE_SCOPE,
  READ_SCOPE,
} from '../../app/core/accounts/assistants';
import type { D1Database } from '../accounts/db';
import { allowedScopes } from './connections';
import type { AssistantAuth } from './oauth';
import { addManageTools } from './manage-tools';
import { addReadTools } from './read-tools';

/** What every assistant is told once, before it uses a tool. */
const INSTRUCTIONS = `Scoluna is a free learning game for children of about 5 to 10: maths, and some reading, nature and logic. You help a parent or a teacher plan levels and see how the children are getting on.

How planning works: a planned level turns up in the child's daily adventure from its start day, marked "picked for you", at most two a day. It stays for a few days and then quietly disappears. Nothing is ever overdue, and every other game stays open, so do not call anything homework that is late.

- Look at list_groups first to learn the groups and the ids of the children.
- Choose levels with find_levels and never make up an id. Match the school year and what get_progress says is tricky. Two levels a day are plenty, one is fine.
- Before you save a plan or change anything, show it in words and ask whether it is right, unless the grown-up already said exactly what to save.
- Answer in the grown-up's language and pass it as "language", so that levels have the names the child sees.
- Say how a child is doing kindly and as a fact. "Right first try" is not a grade. Do not compare children unless asked.
- You see first names only. Login cards and pattern locks are on the website, and so is deleting a child or a group: give the link.`;

/**
 * `/mcp` (docs/architecture/assistants.md). A token alone is not enough: what the grown-up
 * allows is looked up on every request, so disconnecting works at once and not when it runs out.
 */
export async function handleMcp(
  request: Request,
  auth: AssistantAuth,
  db: D1Database,
  now: number = Date.now(),
): Promise<Response> {
  const { origin } = new URL(request.url);
  // Somebody opened the address in a browser to see what it is.
  if (
    request.method === 'GET' &&
    !request.headers.has('Authorization') &&
    request.headers.get('Accept')?.includes('text/html')
  )
    return Response.redirect(`${origin}${ASSISTANTS_PAGE}`, 302);

  const guarded: (request: Request) => Promise<Response> = requireMcpAuth(
    auth,
    async (authorized, claims) => {
      const userId = claims.sub;
      const clientId = claims['azp'] ?? claims['client_id'];
      const allowed =
        userId && typeof clientId === 'string' ? await allowedScopes(db, userId, clientId) : null;
      // Disconnected, or the account is gone: ask to connect again, as without a token.
      if (!userId || !allowed?.includes(READ_SCOPE))
        return guarded(new Request(request.url, { method: 'POST' }));
      const { scope } = claims;
      const granted = typeof scope === 'string' ? scope.split(' ') : [];
      const manages = allowed.includes(MANAGE_SCOPE) && granted.includes(MANAGE_SCOPE);
      const handler = createMcpHandler(() => {
        const server = new McpServer(
          { name: 'scoluna', title: 'Scoluna', version: '1.0.0', websiteUrl: origin },
          { instructions: INSTRUCTIONS },
        );
        const desk = { db, userId, origin, now };
        addReadTools(server, desk);
        if (manages) addManageTools(server, desk);
        return server;
      });
      return handler.fetch(authorized);
    },
    {
      resource: `${origin}${ASSISTANT_PATH}`,
      requiredScopes: [READ_SCOPE],
      challengeScopes: [READ_SCOPE, MANAGE_SCOPE],
    },
  );
  return guarded(request);
}
