import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { LocaleService } from '../../../core/locale';
import { locales, type Locale } from '../../../core/messages';
import { skillOf } from '../../../core/skills/skills';
import { worlds } from '../../../game-catalog';
import { FindGames } from './find-games';
import { SEARCH_WORDS } from './search-words';

const games = worlds.filter((world) => world.id !== 'school').flatMap((world) => world.chapters);

describe('Finding a game', () => {
  let finds: FindGames;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    finds = TestBed.inject(FindGames);
  });
  const speak = (locale: Locale) => TestBed.inject(LocaleService).select(locale);
  const ids = (query: string) => finds.search(query).map((game) => game.chapter.id);

  it('sorts every game into a world of a size that fits one screen', () => {
    expect(finds.games()).toHaveLength(games.length);
    expect(finds.worlds().flatMap((entry) => entry.games)).toHaveLength(games.length);
    for (const { world, games } of finds.worlds()) {
      expect(games.length, world.id).toBeGreaterThanOrEqual(3);
      expect(games.length, world.id).toBeLessThanOrEqual(12);
    }
  });

  it.each(locales)('finds every game by its name in %s', (locale) => {
    speak(locale);
    const i = TestBed.inject(LocaleService);
    for (const game of games) expect(ids(i.t(game.title))[0], game.id).toBe(game.id);
  });

  it('says what every game practises, and has other words for it', () => {
    for (const game of finds.games()) expect(game.practises, game.chapter.id).not.toBe('');
    for (const game of games) {
      const skills = game.levels.map((level) => skillOf(level));
      expect(
        skills.some((skill) => skill && SEARCH_WORDS[skill]),
        game.id,
      ).toBe(true);
    }
  });

  const asked: readonly (readonly [Locale, string, string])[] = [
    ['en', 'clock', 'clock-tower'],
    ['en', 'cro', 'compare-crocodile'],
    ['en', 'unicorn', 'unicorn-race'],
    ['en', 'socks', 'washing-day'],
    ['en', 'lion', 'around-the-world'],
    ['en', 'memory', 'pack-my-suitcase'],
    ['en', 'memory game', 'pack-my-suitcase'],
    ['en', 'multiplication', 'bakery'],
    ['en', 'fractions', 'picnic'],
    ['en', 'reading', 'ghost-hotel'],
    ['en', 'space', 'runaway-planets'],
    ['en', 'electricity', 'dark-dollhouse'],
    ['en', 'money', 'market'],
    ['en', '÷', 'penguin-ferry'],
    ['de', 'Uhr', 'clock-tower'],
    ['de', 'einmaleins', 'bakery'],
    ['de', '1x1', 'bakery'],
    ['de', 'mauer', 'number-walls'],
    ['de', 'Weltall', 'runaway-planets'],
    ['de', 'lesen', 'ghost-hotel'],
    ['de', 'Geld', 'market'],
    ['de', 'Körper', 'xray-clinic'],
    ['es', 'reloj', 'clock-tower'],
    ['es', 'dinero', 'market'],
    ['es', 'pinguino', 'penguin-ferry'],
    ['fr', 'horloge', 'clock-tower'],
    ['fr', 'fée', 'friends-of-ten'],
    ['fr', 'fee', 'friends-of-ten'],
    ['fr', 'électricité', 'dark-dollhouse'],
  ];
  it.each(asked)('%s: “%s” finds %s near the top', (locale, query, game) => {
    speak(locale);
    expect(ids(query).slice(0, 4)).toContain(game);
  });

  it('forgives a typing mistake', () => {
    expect(ids('cocodile')[0]).toBe('compare-crocodile');
    expect(ids('dragno')).toContain('dragon-duel');
    speak('de');
    expect(ids('Krokodiel')[0]).toBe('compare-crocodile');
    expect(ids('Rechenn').length).toBeGreaterThan(0);
  });

  it('wants every word to fit, and takes one when nothing has them all', () => {
    expect(ids('dragon post')[0]).toBe('dragon-post');
    expect(ids('dragon submarine')).toContain('deep-dive');
  });

  it('puts a game that is all about something before one with a bit of everything', () => {
    expect(ids('mul').slice(0, 3)).toContain('bakery');
    const practises = new Map(finds.games().map((game) => [game.chapter.id, game.practises]));
    expect(practises.get('bakery')).toBe('Times tables');
    expect(practises.get('friends-of-ten')).toBe('Mixed tasks');
  });

  it('finds the games of a world by its name', () => {
    const found = ids('brain teasers');
    for (const { id } of worlds.find((world) => world.id === 'puzzles')!.chapters)
      expect(found).toContain(id);
  });

  it('finds nothing for nonsense and for nothing', () => {
    expect(ids('qqzzxx')).toEqual([]);
    expect(ids('  ')).toEqual([]);
    expect(ids('?!')).toEqual([]);
  });
});
