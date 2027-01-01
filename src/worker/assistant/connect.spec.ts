// @vitest-environment node
import { getMigrations } from 'better-auth/db/migration';
import { vi } from 'vite-plus/test';
import { MANAGE_SCOPE, READ_SCOPE } from '../../app/core/accounts/assistants';
import { ORIGIN } from '../accounts/testing/harness';
import { createAssistantAuth } from './oauth';
import { ALL_SCOPES, assistantHarness, CHATGPT, CLAUDE } from './testing/harness';

afterEach(() => vi.unstubAllGlobals());

describe('connecting an assistant', () => {
  it('tells an assistant without a token where to sign in', async () => {
    const h = assistantHarness();
    const response = await h.open('/mcp', { method: 'POST', body: '{}' });
    expect(response.status).toBe(401);
    const challenge = response.headers.get('WWW-Authenticate') ?? '';
    const metadata = /resource_metadata="([^"]+)"/.exec(challenge)?.[1];
    expect(metadata).toBe(`${ORIGIN}/.well-known/oauth-protected-resource/mcp`);
    expect(challenge).toContain(READ_SCOPE);

    const resource = await (await h.open(metadata!)).json();
    expect(resource).toMatchObject({ resource: `${ORIGIN}/mcp` });
    const server = new URL(resource.authorization_servers[0]);
    const found = await h.open(
      `/.well-known/oauth-authorization-server${server.pathname.replace(/\/$/, '')}`,
    );
    expect(await found.json()).toMatchObject({
      issuer: server.href.replace(/\/$/, ''),
      client_id_metadata_document_supported: true,
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: expect.arrayContaining(['none']),
      scopes_supported: expect.arrayContaining([READ_SCOPE, MANAGE_SCOPE]),
    });
  });

  it('sends a person who opens the address to the page about assistants', async () => {
    const h = assistantHarness();
    const response = await h.open('/mcp', { headers: { Accept: 'text/html,*/*' } });
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe(`${ORIGIN}/account/assistants`);
  });

  it('asks the grown-up, then lets the assistant in and keeps it in', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const start = await h.authorize(mama);
    expect(start.to.pathname).toBe('/account/connect');
    expect(start.to.searchParams.get('client_id')).toBe(CLAUDE);
    const { url } = await h.consent(mama, start.to);
    expect(url?.href).toMatch(/^https:\/\/claude\.ai\/api\/mcp\/auth_callback\?/);
    expect(url?.searchParams.get('state')).toBe('state-from-claude');
    expect(url?.searchParams.get('iss')).toBeTruthy();

    const first = await h.connect(mama);
    expect(first.scope.split(' ')).toEqual(expect.arrayContaining(ALL_SCOPES.split(' ')));
    const hello = await h.rpc(first.access_token, 'initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'spec', version: '1' },
    });
    expect(hello.body.result.serverInfo.name).toBe('scoluna');
    const fresh = await h.token({
      grant_type: 'refresh_token',
      refresh_token: first.refresh_token!,
      client_id: CLAUDE,
      resource: `${ORIGIN}/mcp`,
    });
    expect(fresh.status).toBe(200);
    expect(await h.tool(fresh.body.access_token, 'list_groups')).toMatchObject({ groups: [] });
  });

  it('brings a grown-up who signs in first to the same page', async () => {
    const h = assistantHarness();
    const start = await h.authorize(undefined);
    expect(start.to.pathname).toBe('/account/connect');
    const mama = await h.signUp('Mama', 'mama@example.com');
    const { url } = await h.consent(mama, start.to);
    expect(url?.searchParams.get('code')).toBeTruthy();
  });

  it('knows ChatGPT and Claude Code', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    for (const query of [
      {
        client_id: CHATGPT,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
      },
      {
        client_id: 'https://claude.ai/oauth/claude-code-client-metadata',
        redirect_uri: 'http://localhost:51234/callback',
      },
    ]) {
      const { to } = await h.authorize(mama, query);
      expect(to.searchParams.get('client_id')).toBe(query.client_id);
      const { url } = await h.consent(mama, to);
      expect(url?.href.startsWith(query.redirect_uri)).toBe(true);
      expect(url?.searchParams.get('code')).toBeTruthy();
    }
  });

  it('lets nobody else in, and does not even fetch their document', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    for (const client_id of [
      'https://evil.example/client.json',
      'https://claude.ai.evil.example/client.json',
      'https://claude.ai:8443/client.json',
      'http://claude.ai/client.json',
      'scoluna',
    ]) {
      const { to, status } = await h.authorize(mama, { client_id });
      // Said on the connect page, or a plain refusal.
      expect(status === 400 || to.searchParams.has('error'), client_id).toBe(true);
      expect(to.searchParams.get('code')).toBeNull();
      if (status !== 400) expect(to.origin).toBe(ORIGIN);
    }
    expect(h.asked).toEqual([]);
    const elsewhere = await h.authorize(mama, { redirect_uri: 'https://evil.example/callback' });
    expect(elsewhere.to.href).toMatch(/\/account\/connect\?error=invalid_redirect/);
    for (const path of ['register', 'create-client', 'public-client', 'get-clients']) {
      const response = await h.open(`/api/auth/oauth2/${path}`, {
        method: 'POST',
        headers: { Cookie: mama, Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ redirect_uris: ['https://evil.example/callback'] }),
      });
      expect(response.status, path).toBe(404);
    }
  });

  it('gives nothing when the grown-up says no', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const { to } = await h.authorize(mama);
    const { url } = await h.consent(mama, to, { accept: false });
    expect(url?.searchParams.get('error')).toBe('access_denied');
    expect(url?.searchParams.get('code')).toBeNull();
  });

  it('only looks when that is all the grown-up allows', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const { access_token } = await h.connect(mama, `${READ_SCOPE} offline_access`);
    const { body } = await h.rpc(access_token, 'tools/list');
    expect(body.result.tools.map(({ name }: { name: string }) => name)).toEqual([
      'list_groups',
      'get_progress',
      'find_levels',
      'get_plan',
    ]);
    const refused = await h.rpc(access_token, 'tools/call', {
      name: 'create_group',
      arguments: { kind: 'family', name: 'X' },
    });
    expect(JSON.stringify(refused.body)).toMatch(/not found/i);
  });

  it('describes every tool the way ChatGPT and Claude ask for', async () => {
    const h = assistantHarness();
    const { access_token } = await h.connect(await h.signUp('Mama', 'mama@example.com'));
    const { body } = await h.rpc(access_token, 'tools/list');
    expect(body.result.tools).toHaveLength(10);
    for (const { name, title, description, annotations, inputSchema } of body.result.tools) {
      expect(name).toMatch(/^[a-z_]{1,64}$/);
      expect(title && description, name).toBeTruthy();
      expect(annotations, name).toMatchObject({
        readOnlyHint: expect.any(Boolean),
        destructiveHint: expect.any(Boolean),
        openWorldHint: false,
      });
      expect(inputSchema.type, name).toBe('object');
    }
  });

  it('shows what is connected, and takes it back at once', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const papa = await h.signUp('Papa', 'papa@example.com');
    const { access_token, refresh_token } = await h.connect(mama);
    const { body } = await h.call('GET', '/api/assistants', { cookie: mama });
    expect(body.assistants).toMatchObject([{ name: 'Claude', since: expect.any(String) }]);
    expect(body.assistants[0].scopes).toContain(MANAGE_SCOPE);
    expect((await h.call('GET', '/api/assistants', { cookie: papa })).body.assistants).toEqual([]);
    expect((await h.call('GET', '/api/assistants')).status).toBe(401);

    const path = `/api/assistants/${body.assistants[0].id}`;
    expect((await h.call('DELETE', path, { cookie: papa })).status).toBe(404);
    expect((await h.rpc(access_token, 'tools/list')).status).toBe(200);
    expect((await h.call('DELETE', path, { cookie: mama })).status).toBe(204);

    const after = await h.post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, access_token);
    expect(after.status).toBe(401);
    expect(after.headers.get('WWW-Authenticate')).toContain('resource_metadata');
    const fresh = await h.token({
      grant_type: 'refresh_token',
      refresh_token: refresh_token!,
      client_id: CLAUDE,
    });
    expect(fresh.status).toBeGreaterThanOrEqual(400);
  });

  it('ends with the account', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const { access_token } = await h.connect(mama);
    const gone = await h.call('DELETE', '/api/account', {
      cookie: mama,
      body: { password: 'correct horse battery' },
    });
    expect(gone.status).toBe(204);
    const after = await h.post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, access_token);
    expect(after.status).toBe(401);
    for (const table of ['oauthConsent', 'oauthRefreshToken', 'oauthAccessToken'])
      expect(h.db.sqlite.prepare(`SELECT * FROM "${table}"`).all(), table).toEqual([]);
  });

  it('has every table and column the sign-in needs in migrations/', async () => {
    const h = assistantHarness();
    const auth = createAssistantAuth(h.env, ORIGIN, h.env.BETTER_AUTH_SECRET);
    const missing = await getMigrations(auth.options);
    expect(missing.toBeCreated.map(({ table }) => table)).toEqual([]);
    expect(missing.toBeAdded.map(({ table, fields }) => [table, Object.keys(fields)])).toEqual([]);
  });

  it('leaves the ordinary sign-in alone', async () => {
    const h = assistantHarness();
    const mama = await h.signUp('Mama', 'mama@example.com');
    const session = await h.call('GET', '/api/auth/get-session', { cookie: mama });
    expect(session.body.user.name).toBe('Mama');
    expect((await h.call('GET', '/api/auth/token', { cookie: mama })).status).toBe(404);
    expect(h.db.sqlite.prepare('SELECT * FROM "jwks"').all()).toEqual([]);
  });
});
