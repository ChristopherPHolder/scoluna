// @vitest-environment node
import { vi } from 'vite-plus/test';
import { PICKS_KEY } from '../../app/core/accounts/practice-picks';
import { SKILL_IDS } from '../../app/core/skills/skills';
import { ORIGIN } from '../accounts/testing/harness';
import { assistantHarness } from './testing/harness';

afterEach(() => vi.unstubAllGlobals());

const DAY = 24 * 3600_000;
type Row = Record<string, never> & { id: string; name: string };

/** Frau Berg's class, connected to her assistant on Monday, 7 December 2026, at ten o'clock. */
async function setUp(names = ['Ida Huber', 'Mia Hofer', 'Mia Auer']) {
  const h = assistantHarness();
  const berg = await h.signUp('Frau Berg', 'berg@example.com');
  const { access_token } = await h.connect(berg);
  const ask = (name: string, args: object = {}) => h.tool(access_token, name, args);
  const { id: group_id } = await ask('create_group', { kind: 'classroom', name: '2b' });
  const made = await h.call('POST', `/api/groups/${group_id}/kids`, {
    cookie: berg,
    body: { kids: names.map((name) => ({ name, age: 7, classYear: 2 })) },
  });
  const kids = made.body.kids as {
    id: string;
    name: string;
    username: string;
    pattern: number[];
  }[];
  const login = async (at: number) => {
    const { username, pattern } = kids[at]!;
    const { body } = await h.call('POST', '/api/players/login', { body: { username, pattern } });
    return body.token as string;
  };
  const play = async (at: number, level: string, correct: number, mistakes: number) =>
    h.call('POST', '/api/players/me/events', {
      token: await login(at),
      body: {
        events: [
          { game: 'clock', level, startedAt: h.now, seconds: 90, correct, mistakes, stars: 2 },
        ],
      },
    });
  return { h, berg, ask, group_id, kids, login, play };
}

describe('what an assistant sees', () => {
  it('knows the children by first name only, and never how they sign in', async () => {
    const { ask, kids, group_id, h } = await setUp();
    const { groups, today } = await ask('list_groups');
    expect(today).toBe('2026-12-07');
    expect(groups).toMatchObject([
      { id: group_id, kind: 'classroom', name: '2b', link: `${ORIGIN}/account/groups/${group_id}` },
    ]);
    const names = groups[0].children.map(({ name }: Row) => name);
    expect(names.sort()).toEqual(['Ida', 'Mia A.', 'Mia H.']);
    const added = await ask('add_children', {
      group_id,
      children: [{ name: 'Leo', age: 8, school_year: 2 }],
    });
    expect(added.added).toMatchObject([{ name: 'Leo', age: 8, school_year: 2 }]);
    expect(added.login_cards).toBe(`${ORIGIN}/account/groups/${group_id}/cards`);

    const progress = await ask('get_progress', { group_id });
    const plan = await ask('get_plan', { group_id });
    const said = JSON.stringify([groups, added, progress, plan]);
    for (const secret of ['Huber', 'Hofer', 'Auer', 'berg@example.com', 'Frau Berg', 'pattern":'])
      expect(said).not.toContain(secret);
    const usernames = h.db.sqlite.prepare('SELECT username FROM player').all();
    expect(usernames.length).toBeGreaterThanOrEqual(kids.length + 1);
    for (const { username } of usernames) expect(said).not.toContain(username);
  });

  it('tells how a child is getting on', async () => {
    const { ask, group_id, kids, play } = await setUp();
    await play(0, 'clock-1', 19, 1);
    await play(0, 'clock-2', 3, 9);
    const { children } = await ask('get_progress', { group_id, child_ids: [kids[0]!.id] });
    expect(children).toHaveLength(1);
    expect(children[0]).toMatchObject({ name: 'Ida', rounds: 2, minutes: 3 });
    expect(children[0].levels).toHaveLength(2);
    expect(children[0].levels[0]).toMatchObject({
      game: 'The Clock Tower',
      right_first_try: expect.stringMatching(/%$/),
      best_stars: 2,
      last_played: '2026-12-07',
    });
    const judged = [...children[0].skills.can, ...children[0].skills.almost];
    expect(judged[0]).toMatchObject({ skill: 'time', practise_next: { id: 'clock-2' } });
  });

  it('keeps to skills for a whole class', async () => {
    const { ask, group_id, play } = await setUp(Array.from({ length: 8 }, (_, n) => `Kid${n}`));
    await play(0, 'clock-1', 9, 1);
    const { children } = await ask('get_progress', { group_id, days: 7 });
    expect(children).toHaveLength(8);
    expect(children.every((child: object) => !('levels' in child))).toBe(true);
  });

  it('finds levels by words, skill, year, game and page, in every language', async () => {
    const { ask } = await setUp();
    const words = await ask('find_levels', { query: 'clock' });
    expect(words.levels[0]).toMatchObject({
      id: expect.stringMatching(/^clock-/),
      game: 'The Clock Tower',
      link: expect.stringContaining(`${ORIGIN}/adventure/`),
    });
    for (const [language, query] of [
      ['de', 'Uhr'],
      ['es', 'reloj'],
      ['fr', 'horloge'],
    ])
      expect((await ask('find_levels', { query, language })).found, language).toBeGreaterThan(0);
    const page = await ask('find_levels', { book_page: 31, language: 'de' });
    expect(page.found).toBeGreaterThan(0);
    const times = await ask('find_levels', { skill: 'times', school_year: 2, limit: 3 });
    expect(times.levels).toHaveLength(3);
    for (const level of times.levels) expect(level.school_year).toBe(2);
    const game = await ask('find_levels', { game: 'bakery', limit: 40 });
    expect(game.levels.every(({ id }: Row) => id.startsWith('bakery'))).toBe(true);
    expect(await ask('find_levels', { game: 'chess' })).toMatch(/There is no game.*bakery/);
    expect(await ask('find_levels')).toMatch(/Say what to look for/);
  });

  it('has levels for every skill, each with a name and no gaps left in its text', async () => {
    const { ask } = await setUp();
    for (const skill of SKILL_IDS) {
      const { levels } = await ask('find_levels', { skill, limit: 40, language: 'fr' });
      expect(levels.length, skill).toBeGreaterThan(0);
      expect(JSON.stringify(levels), skill).not.toMatch(/\{\w+\}|undefined/);
    }
  });
});

describe('planning', () => {
  it('plans days ahead, and the children’s devices get it', async () => {
    const { h, ask, group_id, login, kids } = await setUp();
    const levels = ['2026-12-07', '2026-12-08', '2026-12-10'].map((start_date, n) => ({
      level_id: `clock-${n + 1}`,
      start_date,
    }));
    const { saved, link } = await ask('plan_levels', { group_id, levels, language: 'de' });
    expect(link).toBe(`${ORIGIN}/account/groups/${group_id}/practice`);
    expect(saved).toHaveLength(3);
    expect(saved[1]).toMatchObject({
      id: 'clock-2',
      start_date: '2026-12-08',
      last_day: '2026-12-14',
      had_it_already: [],
    });
    expect(saved[1].planned_for).toHaveLength(3);

    const pull = await h.call('GET', '/api/players/me/saves', { token: await login(0) });
    const save = pull.body.docs.find(({ key }: { key: string }) => key === PICKS_KEY);
    expect(JSON.parse(save.value).picks).toEqual([
      { level: 'clock-1', by: group_id, at: h.now },
      // Midnight in Vienna.
      { level: 'clock-2', by: group_id, at: Date.parse('2026-12-07T23:00:00Z') },
      { level: 'clock-3', by: group_id, at: Date.parse('2026-12-09T23:00:00Z') },
    ]);
    const plan = await ask('get_plan', { group_id, child_ids: [kids[0]!.id] });
    expect(plan.levels.map(({ start_date }: Record<string, string>) => start_date)).toEqual(
      levels.map(({ start_date }) => start_date),
    );
  });

  it('keeps what is there, and does not plan a level twice', async () => {
    const { ask, group_id, kids } = await setUp();
    await ask('plan_levels', {
      group_id,
      child_ids: [kids[0]!.id],
      levels: [{ level_id: 'clock-1' }],
    });
    const { saved } = await ask('plan_levels', {
      group_id,
      levels: [{ level_id: 'clock-1' }, { level_id: 'clock-2' }],
    });
    expect(saved[0].had_it_already).toEqual(['Ida']);
    expect(saved[0].planned_for).toHaveLength(2);
    expect(saved[1].planned_for).toHaveLength(3);
  });

  it('shows who has played', async () => {
    const { h, ask, group_id, play } = await setUp();
    await ask('plan_levels', { group_id, levels: [{ level_id: 'clock-1' }] });
    h.advance(60_000);
    await play(0, 'clock-1', 9, 1);
    const { levels } = await ask('get_plan', { group_id });
    expect(levels).toMatchObject([{ id: 'clock-1', played: ['Ida'] }]);
    expect(levels[0].to_play).toHaveLength(2);
  });

  it('fits two a day for two weeks by letting each wait for fewer days', async () => {
    const { ask, group_id } = await setUp();
    const levels = Array.from({ length: 20 }, (_, n) => ({
      level_id: n % 2 ? `clock-${(n + 1) / 2}` : `bakery-${n / 2 + 1}`,
      start_date: new Date(Date.UTC(2026, 11, 7 + Math.floor(n / 2))).toISOString().slice(0, 10),
    }));
    expect(await ask('plan_levels', { group_id, levels, days: 7 })).toMatch(/Too much at once/);
    const { saved } = await ask('plan_levels', { group_id, levels });
    expect(saved[19]).toMatchObject({ start_date: '2026-12-16', last_day: '2026-12-17' });
    expect(saved[19].planned_for).toHaveLength(3);
  });

  it('refuses what cannot be, and saves nothing then', async () => {
    const { ask, group_id } = await setUp();
    const plan = (levels: object[], more = {}) => ask('plan_levels', { group_id, levels, ...more });
    expect(await plan([{ level_id: 'clock-1' }, { level_id: 'clock-999' }])).toMatch(
      /no level "clock-999"/,
    );
    expect(await plan([{ level_id: 'clock-1', start_date: '2026-12-06' }])).toMatch(/is over/);
    expect(await plan([{ level_id: 'clock-1', start_date: '2027-06-01' }])).toMatch(/too far/);
    const seven = Array.from({ length: 7 }, (_, n) => ({ level_id: `clock-${n + 1}` }));
    expect(await plan(seven)).toMatch(/Too much at once for .*Ida/);
    expect((await ask('get_plan', { group_id })).levels).toEqual([]);
  });

  it('takes levels out by day or by level, for the children asked for', async () => {
    const { ask, group_id, kids } = await setUp();
    await ask('plan_levels', {
      group_id,
      levels: [
        { level_id: 'clock-1' },
        { level_id: 'clock-2', start_date: '2026-12-09' },
        { level_id: 'clock-3', start_date: '2026-12-10' },
      ],
    });
    expect(await ask('remove_planned_levels', { group_id })).toMatch(/Nothing was removed/);
    const one = await ask('remove_planned_levels', {
      group_id,
      child_ids: [kids[0]!.id],
      level_ids: ['clock-1'],
    });
    expect(one.removed).toEqual([{ child: 'Ida', levels: 1 }]);
    await ask('remove_planned_levels', { group_id, from_date: '2026-12-10' });
    const left = (await ask('get_plan', { group_id })).levels;
    expect(
      left.map(({ id, to_play }: Row & { to_play: string[] }) => [id, to_play.length]),
    ).toEqual([
      ['clock-1', 2],
      ['clock-2', 3],
    ]);
    await ask('remove_planned_levels', { group_id, everything: true });
    expect((await ask('get_plan', { group_id })).levels).toEqual([]);
  });

  it('starts a day where the family is', async () => {
    const { h, ask, group_id } = await setUp();
    h.advance(14 * 3600_000); // 23:00 in London, midnight in Vienna.
    const day = async (time_zone: string) => (await ask('list_groups', { time_zone })).today;
    expect(await day('Europe/London')).toBe('2026-12-07');
    expect(await day('Europe/Vienna')).toBe('2026-12-08');
    await ask('plan_levels', {
      group_id,
      time_zone: 'America/New_York',
      levels: [{ level_id: 'clock-1', start_date: '2026-12-09' }],
    });
    const { levels } = await ask('get_plan', { group_id, time_zone: 'America/New_York' });
    expect(levels[0]).toMatchObject({ start_date: '2026-12-09', last_day: '2026-12-15' });
    h.advance(DAY);
  });
});

describe('groups and children', () => {
  it('renames a group and changes a child', async () => {
    const { ask, group_id, kids } = await setUp();
    await ask('rename_group', { group_id, name: '3b' });
    await ask('update_child', { child_id: kids[0]!.id, name: 'Ida-Marie', school_year: 3 });
    const { groups } = await ask('list_groups');
    expect(groups[0].name).toBe('3b');
    expect(groups[0].children.find(({ id }: Row) => id === kids[0]!.id)).toMatchObject({
      name: 'Ida-Marie',
      age: 7,
      school_year: 3,
    });
    expect(await ask('update_child', { child_id: kids[0]!.id })).toMatch(/what to change/);
  });

  it('reaches nobody else’s children, whatever id it is given', async () => {
    const { h, group_id, kids, ask } = await setUp();
    const { access_token } = await h.connect(await h.signUp('Papa', 'papa@example.com'));
    const other = (name: string, args: object) => h.tool(access_token, name, args);
    const child_ids = [kids[0]!.id];
    const levels = [{ level_id: 'clock-1' }];
    const mine = await other('create_group', { kind: 'family', name: 'Wir' });
    await other('add_children', { group_id: mine.id, children: [{ name: 'Ben' }] });
    for (const [tool, args] of [
      ['get_progress', { group_id }],
      ['get_progress', { group_id: mine.id, child_ids }],
      ['get_plan', { group_id }],
      ['get_plan', { group_id: mine.id, child_ids }],
      ['plan_levels', { group_id, levels }],
      ['plan_levels', { group_id: mine.id, child_ids, levels }],
      ['remove_planned_levels', { group_id, everything: true }],
      ['rename_group', { group_id, name: 'X' }],
      ['add_children', { group_id, children: [{ name: 'X' }] }],
      ['update_child', { child_id: kids[0]!.id, name: 'X' }],
    ] as const)
      expect(await other(tool, args), tool).toMatch(/no such|not in this group/);
    const { groups } = await ask('list_groups');
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ name: '2b' });
    expect(groups[0].children).toHaveLength(3);
    expect((await ask('get_plan', { group_id })).levels).toEqual([]);
  });
});
