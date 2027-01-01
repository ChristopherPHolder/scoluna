import { createHash, randomBytes } from 'node:crypto';
import { vi } from 'vite-plus/test';
import { CONNECT_PAGE, MANAGE_SCOPE, READ_SCOPE } from '../../../app/core/accounts/assistants';
import { accountsHarness, ORIGIN } from '../../accounts/testing/harness';
import worker from '../../index';
import { handleMcp } from '../mcp';
import { createAssistantAuth } from '../oauth';

/** The documents Claude and ChatGPT publish about themselves, as read on 1 January 2027. */
export const CLAUDE = 'https://claude.ai/oauth/mcp-oauth-client-metadata';
export const CHATGPT = 'https://chatgpt.com/oauth/client.json';
const DOCUMENTS: Readonly<Record<string, object>> = {
  [CLAUDE]: {
    client_id: CLAUDE,
    client_name: 'Claude',
    client_uri: 'https://claude.ai',
    redirect_uris: ['https://claude.ai/api/mcp/auth_callback'],
    grant_types: [
      'authorization_code',
      'refresh_token',
      'urn:ietf:params:oauth:grant-type:jwt-bearer',
    ],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  },
  'https://claude.ai/oauth/claude-code-client-metadata': {
    client_id: 'https://claude.ai/oauth/claude-code-client-metadata',
    client_name: 'Claude Code',
    client_uri: 'https://claude.ai',
    redirect_uris: ['http://localhost/callback', 'http://127.0.0.1/callback'],
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
    application_type: 'native',
  },
  [CHATGPT]: {
    client_id: CHATGPT,
    client_name: 'ChatGPT',
    client_uri: 'https://chatgpt.com/',
    redirect_uris: ['https://chatgpt.com/connector_platform_oauth_redirect'],
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'private_key_jwt',
    token_endpoint_auth_signing_alg: 'RS256',
    jwks_uri: 'https://chatgpt.com/oauth/jwks.json',
  },
};

export const ALL_SCOPES = `${READ_SCOPE} ${MANAGE_SCOPE} offline_access`;

/** The accounts harness with an assistant that connects and calls tools as Claude does. */
export function assistantHarness() {
  const h = accountsHarness();
  const asked: string[] = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL) => {
    const { url } = new Request(input);
    asked.push(url);
    const document = DOCUMENTS[url];
    return Promise.resolve(
      document ? Response.json(document) : new Response('not found', { status: 404 }),
    );
  });

  const open = (path: string, init: RequestInit = {}) =>
    worker.fetch(new Request(new URL(path, ORIGIN), init), h.env);

  /** Opens the authorize address as the browser of a grown-up; where it sends them. */
  const authorize = async (cookie: string | undefined, query: Record<string, string> = {}) => {
    const verifier = randomBytes(32).toString('base64url');
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: CLAUDE,
      redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      scope: ALL_SCOPES,
      state: 'state-from-claude',
      resource: `${ORIGIN}/mcp`,
      ...query,
    });
    const response = await open(`/api/auth/oauth2/authorize?${params}`, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    return {
      verifier,
      clientId: params.get('client_id')!,
      redirect: params.get('redirect_uri')!,
      status: response.status,
      to: new URL(response.headers.get('Location') ?? 'about:blank', ORIGIN),
    };
  };

  /** What the connect page sends when the grown-up agrees or not; where to go next. */
  const consent = async (
    cookie: string,
    page: URL,
    body: { accept: boolean; scope?: string } = { accept: true },
  ) => {
    const response = await open('/api/auth/oauth2/consent', {
      method: 'POST',
      headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, oauth_query: page.search.slice(1) }),
    });
    const answer = (await response.json()) as { url?: string; message?: string };
    return { status: response.status, url: answer.url ? new URL(answer.url) : null, answer };
  };

  const token = async (form: Record<string, string>) => {
    const response = await open('/api/auth/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(form).toString(),
    });
    return {
      status: response.status,
      // oxlint-disable-next-line typescript/no-explicit-any -- specs read whatever came back
      body: (await response.json()) as any,
    };
  };

  /** The whole way in: authorize, agree, and trade the code for a token. */
  const connect = async (
    cookie: string,
    scope = `${READ_SCOPE} ${MANAGE_SCOPE} offline_access`,
  ) => {
    const start = await authorize(cookie);
    // Who agreed before is not asked again.
    const asks = start.to.pathname === CONNECT_PAGE;
    const url = asks ? (await consent(cookie, start.to, { accept: true, scope })).url : start.to;
    const code = url?.searchParams.get('code');
    if (!code) throw new Error(`no code: ${url}`);
    const { body } = await token({
      grant_type: 'authorization_code',
      code,
      client_id: start.clientId,
      redirect_uri: start.redirect,
      code_verifier: start.verifier,
      resource: `${ORIGIN}/mcp`,
    });
    return body as { access_token: string; refresh_token?: string; scope: string };
  };

  let id = 0;
  const post = (body: unknown, accessToken?: string) =>
    handleMcp(
      new Request(`${ORIGIN}/mcp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
          'MCP-Protocol-Version': '2025-11-25',
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: JSON.stringify(body),
      }),
      createAssistantAuth(h.env, ORIGIN, h.env.BETTER_AUTH_SECRET),
      h.db,
      h.now,
    );
  const rpc = async (accessToken: string, method: string, params: object = {}) => {
    const response = await post({ jsonrpc: '2.0', id: ++id, method, params }, accessToken);
    const text = await response.text();
    const data = /^data: (\{.*\})$/m.exec(text)?.[1] ?? text;
    // oxlint-disable-next-line typescript/no-explicit-any -- specs read whatever came back
    return { status: response.status, headers: response.headers, body: JSON.parse(data) as any };
  };
  /** Calls a tool: its answer, or the words it refused with. */
  const tool = async (accessToken: string, name: string, args: object = {}) => {
    const { body } = await rpc(accessToken, 'tools/call', { name, arguments: args });
    if (!body.result) throw new Error(JSON.stringify(body));
    const text = body.result.content[0].text as string;
    // oxlint-disable-next-line typescript/no-explicit-any -- specs read whatever came back
    return body.result.isError ? text : (JSON.parse(text) as any);
  };

  return {
    ...h,
    get now() {
      return h.now;
    },
    asked,
    open,
    authorize,
    consent,
    token,
    connect,
    post,
    rpc,
    tool,
  };
}
