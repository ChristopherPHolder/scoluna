import { cimd } from '@better-auth/cimd';
import { mcp } from '@better-auth/mcp';
import { betterAuth } from 'better-auth';
import { jwt } from 'better-auth/plugins';
import {
  ASSISTANT_PATH,
  assistantOf,
  CONNECT_PAGE,
  MANAGE_SCOPE,
  READ_SCOPE,
} from '../../app/core/accounts/assistants';
import { authOptions, type AuthEnv } from '../accounts/auth';

/**
 * How an assistant gets in (docs/architecture/assistants.md): OAuth, by Better Auth's provider for
 * MCP. An assistant names itself by the address of a document on its own site, and only those in
 * `ASSISTANTS` are let in; there is no open registration. The grown-up signs in and agrees on
 * `CONNECT_PAGE`.
 *
 * It is a Better Auth of its own beside `createAuth`, on the same tables and sessions, so plain
 * sign-ins do not load or query any of this.
 */
export function createAssistantAuth(env: AuthEnv, origin: string, secret: string) {
  const options = authOptions(env, origin, secret);
  return betterAuth({
    ...options,
    // The provider signs with the same keys; nobody needs a token for a website session.
    disabledPaths: ['/token'],
    onAPIError: { errorURL: `${origin}${CONNECT_PAGE}` },
    plugins: [
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        resource: `${origin}${ASSISTANT_PATH}`,
        loginPage: CONNECT_PAGE,
        consentPage: CONNECT_PAGE,
        scopes: [READ_SCOPE, MANAGE_SCOPE, 'offline_access'],
        grantTypes: ['authorization_code', 'refresh_token'],
        // Somebody who makes an account first needs longer than the usual ten minutes.
        signedQueryExpiresIn: 30 * 60,
        // An assistant refreshes for all its users from a few addresses.
        rateLimit: { token: { window: 60, max: 600 } },
      }),
      cimd({
        metadataProfile: 'mcp-2026-07-28',
        isMetadataDocumentUrlAllowed: (url) => assistantOf(url) !== undefined,
        fetchClientMetadataResource: fetchFromAssistant,
      }),
    ],
  });
}

export type AssistantAuth = ReturnType<typeof createAssistantAuth>;

/**
 * Fetches an assistant's document or keys. Workers cannot look up and pin an address as the
 * plugin asks, and need not: only hosts of `ASSISTANTS` are fetched, a redirect is not followed,
 * and a Worker's `fetch` reaches nothing but the public internet.
 */
const fetchFromAssistant = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const request = new Request(input, { ...init, redirect: 'manual' });
  if (!assistantOf(request.url)) throw new TypeError('not an assistant');
  return fetch(request);
};
