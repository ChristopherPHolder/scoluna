import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { MANAGE_SCOPE, READ_SCOPE } from '../../core/accounts/assistants';
import { mockAccountsFetch } from '../../core/accounts/testing-fetch';
import { LocaleService } from '../../core/locale';
import { locales, loadMessages } from '../../core/messages';
import { openRoute } from '../../testing/route-harness';
import { accountRoutes } from './account-routes';
import { LEAVE_APP } from './connect-page';

const anna = { id: 'u1', name: 'Anna', email: 'anna@example.com' };
const CLAUDE = 'https://claude.ai/oauth/mcp-oauth-client-metadata';
const ALL = `${READ_SCOPE} ${MANAGE_SCOPE} offline_access`;
/** A signed query as the server writes it: with `+`, `%2B` and a name that comes twice. */
const queryOf = (more: Record<string, string> = {}) =>
  `${new URLSearchParams({ client_id: CLAUDE, scope: ALL, ...more })}&ba_param=client_id&ba_param=scope&sig=a%2Bb%3D`;

const words = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

async function flush(harness: RouterTestingHarness) {
  for (let round = 0; round < 6; round++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.fixture.detectChanges();
    await harness.fixture.whenStable();
  }
}

async function open(path: string, answers: Parameters<typeof mockAccountsFetch>[0] = {}) {
  const sent = mockAccountsFetch({
    'GET /api/auth/get-session': { body: { session: {}, user: anna } },
    ...answers,
  });
  const left: string[] = [];
  // The test router keeps its address to itself; the page reads the real one.
  history.replaceState(null, '', path);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([...accountRoutes, { path: '**', children: [] }]),
      { provide: LEAVE_APP, useValue: (url: string) => left.push(url) },
    ],
  });
  const harness = await openRoute(path);
  await flush(harness);
  return { sent, left, harness, page: harness.routeNativeElement as HTMLElement };
}

const button = (page: HTMLElement, name: string) =>
  [...page.querySelectorAll('button')].find((one) => words(one) === name)!;

// The routes load the pages in `@defer`: compiling them on a busy machine can outlast one test.
beforeAll(() => import('./account-page'), 60_000);
beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/');
});

describe('the connect page', () => {
  const answer = { 'POST /api/auth/oauth2/consent': { body: { url: 'https://claude.ai/back' } } };

  it('says who asks and for what, and sends the signed query back as it came', async () => {
    const query = queryOf();
    const { sent, left, harness, page } = await open(`/account/connect?${query}`, answer);
    expect(words(page.querySelector('h1'))).toBe('Connect Claude to Scoluna?');
    expect(words(page)).toContain('anna@example.com');
    expect(words(page)).toContain('goes to Anthropic');
    button(page, 'Allow').click();
    await flush(harness);
    expect(sent.at(-1)).toMatchObject({
      path: '/api/auth/oauth2/consent',
      body: { accept: true, scope: ALL, oauth_query: query },
    });
    expect(left).toEqual(['https://claude.ai/back']);
  });

  it('leaves planning out when the grown-up wants that', async () => {
    const { sent, harness, page } = await open(`/account/connect?${queryOf()}`, answer);
    page.querySelector<HTMLInputElement>('.manage input')!.click();
    button(page, 'Allow').click();
    await flush(harness);
    expect(sent.at(-1)?.body).toMatchObject({ scope: `${READ_SCOPE} offline_access` });
  });

  it('takes no for an answer', async () => {
    const { sent, left, harness, page } = await open(`/account/connect?${queryOf()}`, answer);
    button(page, 'Not now').click();
    await flush(harness);
    expect(sent.at(-1)?.body).toEqual({ accept: false, oauth_query: queryOf() });
    expect(left).toHaveLength(1);
  });

  it('asks to sign in first, and comes back here', async () => {
    const { page } = await open(`/account/connect?${queryOf()}`, {
      'GET /api/auth/get-session': { body: null },
    });
    expect(page.querySelector('app-auth-form')).not.toBeNull();
    const signUp = page.querySelector<HTMLAnchorElement>('.switch a')!;
    const next = new URL(signUp.href).searchParams.get('next')!;
    const back = new URLSearchParams(next.split('?')[1]);
    expect(back.get('sig')).toBe('a+b=');
    expect(back.getAll('ba_param')).toEqual(['client_id', 'scope']);
    expect(back.get('scope')).toBe(ALL);
  });

  it('offers nothing to anybody else, or when something went wrong', async () => {
    for (const query of [
      queryOf({ client_id: 'https://evil.example/client.json' }),
      'error=invalid_client',
      '',
    ]) {
      const { page } = await open(`/account/connect?${query}`);
      expect(words(page.querySelector('h1')), query).toBe('That did not work');
      expect(button(page, 'Allow')).toBeUndefined();
      TestBed.resetTestingModule();
    }
  });

  it('says so when the link is too old, and keeps the question when offline', async () => {
    const old = await open(`/account/connect?${queryOf()}`, {
      'POST /api/auth/oauth2/consent': { status: 400, body: { error: 'invalid_signature' } },
    });
    button(old.page, 'Allow').click();
    await flush(old.harness);
    expect(words(old.page.querySelector('h1'))).toBe('That did not work');
    TestBed.resetTestingModule();

    const busy = await open(`/account/connect?${queryOf()}`, {
      'POST /api/auth/oauth2/consent': { status: 503, body: { error: 'accounts_unavailable' } },
    });
    button(busy.page, 'Allow').click();
    await flush(busy.harness);
    expect(busy.page.querySelector('[role="alert"]')).not.toBeNull();
    expect(button(busy.page, 'Allow').getAttribute('aria-disabled')).toBeNull();
  });
});

describe('the assistants page', () => {
  const claude = {
    id: 'c1',
    name: 'Claude',
    scopes: [READ_SCOPE, MANAGE_SCOPE],
    since: '2027-01-02T09:00:00.000Z',
  };

  it('shows the address and the steps in every language', async () => {
    for (const locale of locales) {
      await loadMessages(locale);
      const { harness, page } = await open('/account/assistants', {
        'GET /api/assistants': { body: { assistants: [] } },
      });
      TestBed.inject(LocaleService).select(locale);
      await flush(harness);
      const address = page.querySelector<HTMLInputElement>('#assistant-address')!;
      expect(address.value).toBe(`${TestBed.inject(DOCUMENT).location.origin}/mcp`);
      expect(page.querySelectorAll('.how li')).toHaveLength(8);
      expect(words(page)).not.toMatch(/\{\w+\}/);
      TestBed.resetTestingModule();
    }
  });

  it('copies the address', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const { harness, page } = await open('/account/assistants', {
      'GET /api/assistants': { body: { assistants: [] } },
    });
    button(page, 'Copy').click();
    await flush(harness);
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/mcp$/));
    expect(words(page.querySelector('.told'))).toBe('Copied');
  });

  it('disconnects', async () => {
    let list = [claude];
    const { sent, harness, page } = await open('/account/assistants', {
      'GET /api/assistants': () => ({ body: { assistants: list } }),
      'DELETE /api/assistants/c1': () => {
        list = [];
        return { status: 204 };
      },
    });
    expect(words(page.querySelector('.connected'))).toMatch(/Claude.*sees and plans.*2027/);
    page.querySelector<HTMLButtonElement>('.connected button')!.click();
    await flush(harness);
    expect(sent.some(({ method }) => method === 'DELETE')).toBe(true);
    expect(page.querySelector('.connected')).toBeNull();
    expect(words(page.querySelector('.gone'))).toContain('Claude is disconnected');
  });
});
