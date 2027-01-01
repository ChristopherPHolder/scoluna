import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { routes } from '../../../app.routes';
import { worlds } from '../../../game-catalog';
import { navigate, openRoute } from '../../../testing/route-harness';
import { GamesViewChoice, type GamesView } from '../games-view-choice';

const games = worlds.filter((world) => world.id !== 'school').flatMap((world) => world.chapters);

describe('Games map', () => {
  const view = signal<GamesView>('map');
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('feenland.calm-motion', 'true');
    view.set('map');
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        // jsdom has no WebGL, so the real choice would always be the list.
        {
          provide: GamesViewChoice,
          useValue: { mapAvailable: true, view, show: (to: GamesView) => view.set(to) },
        },
      ],
    });
  });
  const page = (h: Awaited<ReturnType<typeof openRoute>>) => h.routeNativeElement!;
  const texts = (root: HTMLElement, selector: string) =>
    [...root.querySelectorAll(selector)].map((element) => element.textContent?.trim() ?? '');
  const picked = (root: HTMLElement) => root.querySelector('.panel h2')?.textContent?.trim();

  it('has an island button for every game, the book and the dragons', async () => {
    const h = await openRoute('/games');
    expect(page(h).querySelectorAll('.island')).toHaveLength(games.length + 2);
    expect(page(h).querySelectorAll('.island[aria-current]')).toHaveLength(1);
    expect(page(h).querySelector('.locked, [aria-label*="unlock" i]')).toBeNull();
    // Whatever is picked can be played at once.
    expect(page(h).querySelector('.panel a.primary')?.getAttribute('href')).toContain(
      '/adventure/',
    );
  }, 20_000);

  it('picks an island with a tap and opens its levels with a second one', async () => {
    const h = await openRoute('/games');
    const island = [...page(h).querySelectorAll<HTMLButtonElement>('.island')].find((button) =>
      button.textContent?.includes('The Hungry Crocodile'),
    )!;
    island.click();
    await h.fixture.whenStable();
    expect(picked(page(h))).toBe('The Hungry Crocodile');
    expect(TestBed.inject(Router).url).toBe('/games');
    island.click();
    await vi.waitFor(() => expect(page(h).querySelectorAll('.stone')).toHaveLength(20));
    expect(TestBed.inject(Router).url).toBe('/games?game=compare-crocodile');
    expect(texts(page(h), 'h1')).toEqual(['The Hungry Crocodile']);
  }, 20_000);

  it('opens a game’s map on the linked level, with the way to play it', async () => {
    const h = await openRoute('/games#crocodile-3');
    const link = page(h).querySelector('.panel a.primary');
    expect(link?.getAttribute('href')).toBe('/adventure/crocodile-3');
    expect(page(h).querySelectorAll('.stone[aria-current]')).toHaveLength(1);
    // The buttons beside Play walk through the levels without touching the map.
    const steps = page(h).querySelectorAll<HTMLButtonElement>('.panel .step');
    steps[1]!.click();
    await h.fixture.whenStable();
    expect(page(h).querySelector('.panel a.primary')?.getAttribute('href')).not.toBe(
      '/adventure/crocodile-3',
    );
    // Back to the archipelago, on the same game.
    page(h).querySelector<HTMLButtonElement>('.top .ui-pill')!.click();
    await vi.waitFor(() => expect(page(h).querySelector('.island')).toBeTruthy());
    expect(picked(page(h))).toBe('The Hungry Crocodile');
  }, 20_000);

  it('names the school-book pages of a level, on the map and in the list', async () => {
    const h = await openRoute('/games#bakery-26');
    expect(texts(page(h), '.panel .kicker app-book-pages')).toEqual(['Book p. 95–96']);
    view.set('list');
    await h.fixture.whenStable();
    const levelPages = (id: string) =>
      page(h).querySelector(`[id="${id}"] app-book-pages`)?.textContent?.trim();
    await vi.waitFor(() => expect(levelPages('bakery-26')).toBe('Book p. 95–96'));
    expect(levelPages('bakery-27')).toBe('Book p. 97–98');
  }, 20_000);

  it('lands on a game’s island for a chapter link', async () => {
    const h = await openRoute('/games#beaver-bridge');
    expect(picked(page(h))).toBe('Beaver Bridge');
    await navigate(h, '/games#market');
    expect(picked(page(h))).toBe('The Fairy Market');
  }, 20_000);

  it('flies to a world of games, and to a game from the finder', async () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
    const h = await openRoute('/games');
    const press = async (selector: string, name: string) => {
      const button = [...page(h).querySelectorAll<HTMLButtonElement>(selector)].find((entry) =>
        entry.textContent!.includes(name),
      )!;
      button.click();
      await h.fixture.whenStable();
    };
    const world = () => page(h).querySelector('.worlds [aria-pressed="true"]')?.textContent?.trim();
    await press('.worlds button', 'Inventors');
    expect(world()).toContain('Inventors');
    expect(picked(page(h))).toBe('The Bathtub Harbour');

    const finder = () => page(h).querySelector<HTMLDialogElement>('app-game-finder dialog')!;
    await press('.find', '');
    expect(finder().open).toBe(true);
    await press('app-game-finder button', 'Words and reading');
    expect(finder().querySelectorAll('[data-found]')).toHaveLength(3);
    const field = finder().querySelector('input')!;
    field.value = 'multiplication';
    field.dispatchEvent(new Event('input'));
    await h.fixture.whenStable();
    expect(finder().querySelectorAll('[data-found]').length).toBeGreaterThan(3);
    await press('[data-found]', 'The Fairy Bakery');
    expect(finder().open).toBe(false);
    expect(picked(page(h))).toBe('The Fairy Bakery');
    expect(world()).toContain('Times and sharing');
  }, 20_000);

  it('lands in a world for an old link to it', async () => {
    const h = await openRoute('/worlds/shapes');
    expect(picked(page(h))).toBe('The Pattern Weaver');
  }, 20_000);

  it('links every magic wall level into the wall game', async () => {
    const h = await openRoute('/games?game=number-walls');
    const hrefs = new Set<string>();
    for (const stone of page(h).querySelectorAll<HTMLButtonElement>('.stone')) {
      stone.click();
      await h.fixture.whenStable();
      hrefs.add(page(h).querySelector('.panel a.primary')!.getAttribute('href')!);
    }
    expect(hrefs.size).toBe(20);
    expect([...hrefs].every((href) => href.startsWith('/adventure/number-wall?level='))).toBe(true);
  }, 20_000);

  it('stays on the archipelago when the dive into a game is cut short', async () => {
    localStorage.removeItem('feenland.calm-motion');
    const h = await openRoute('/games');
    const router = TestBed.inject(Router);
    const host = page(h).querySelector('app-games-map') ?? page(h);
    await router.navigateByUrl('/games?game=compare-crocodile');
    await h.fixture.whenStable();
    expect(host.classList.contains('is-veiled')).toBe(true);
    await router.navigateByUrl('/games#compare-crocodile');
    await h.fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 600));
    await h.fixture.whenStable();
    expect(host.classList.contains('is-veiled')).toBe(false);
    expect(page(h).querySelector('.stone')).toBeNull();
    expect(page(h).querySelector('.island')).toBeTruthy();
  }, 20_000);

  it('leads to the game for two, from the map and from the list', async () => {
    const h = await openRoute('/games');
    const way = () => page(h).querySelector<HTMLAnchorElement>('a[href="/together"]');
    expect(way()!.textContent).toContain('Play together');
    page(h).querySelector<HTMLButtonElement>('.list-button')!.click();
    await vi.waitFor(() => expect(page(h).querySelector('section.game')).toBeTruthy());
    expect(way()!.textContent).toContain('Play together');
  }, 20_000);

  it('changes to the list and back', async () => {
    const h = await openRoute('/games');
    page(h).querySelector<HTMLButtonElement>('.list-button')!.click();
    await vi.waitFor(() => expect(page(h).querySelector('section.game')).toBeTruthy());
    page(h).querySelector<HTMLButtonElement>('.map-button')!.click();
    await vi.waitFor(() => expect(page(h).querySelector('.island')).toBeTruthy());
  }, 20_000);
});
