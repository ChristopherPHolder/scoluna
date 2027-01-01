import { pickSources } from '../../app/core/adventure/pickable-levels';
import { levelYear } from '../../app/core/adventure/level-years';
import type { Chapter, Level, Translate } from '../../app/core/catalog';
import { loadMessages, type Locale, type Messages, messagesFor } from '../../app/core/messages';
import { heroTable, NO_HERO } from '../../app/core/players/hero-words';
import { localQuestion, questionWords } from '../../app/core/practice';
import { bookPagesOf } from '../../app/core/schoolbook/book-links';
import { skillText } from '../../app/core/skills/skill-messages';
import { type SkillId, skillOf } from '../../app/core/skills/skills';
import { worlds } from '../../app/game-catalog';
import { type IndexedGame, indexGames, searchGames } from '../../app/pages/games/find/game-search';
import { SEARCH_WORDS } from '../../app/pages/games/find/search-words';

/**
 * The levels an assistant can plan: the same ones the "Practise this week" page offers, from the
 * app's own catalog, in the words the app uses for them.
 */

/** Zahlenreise 2 is the book of grade 2. */
const BOOK_LAST_PAGE = 202;

interface PlanLevel {
  readonly level: Level;
  readonly chapter: Chapter;
  readonly skill: SkillId | null;
  /** School-book pages, like "31–32". */
  readonly pages: string | undefined;
  /** 1 is the start of grade 1, 2 the start of grade 2. */
  readonly year: number;
}

/** What an assistant hears about a level. */
export interface LevelInfo {
  readonly id: string;
  readonly name: string;
  readonly game: string;
  readonly practises?: string;
  readonly example?: string;
  readonly about?: string;
  readonly school_book_pages?: string;
  readonly school_year?: number;
  readonly link?: string;
}

const firstPageOf = (pages: string) => Number(/\d+/.exec(pages)?.[0] ?? 0);

const LEVELS: ReadonlyMap<string, PlanLevel> = new Map(
  pickSources(worlds).flatMap(({ levels }) =>
    levels.map(({ level, chapter }): [string, PlanLevel] => {
      const pages = level.pages ?? bookPagesOf(level.id);
      return [
        level.id,
        {
          level,
          chapter,
          skill: skillOf(level),
          pages,
          year: level.pages
            ? 2 + firstPageOf(level.pages) / BOOK_LAST_PAGE
            : levelYear(chapter, level),
        },
      ];
    }),
  ),
);

export const isPlanLevel = (id: string) => LEVELS.has(id);

/** Every level by id, with those nobody can plan too: a child may have played them. */
const ALL = new Map(
  worlds.flatMap((world) =>
    world.chapters.flatMap((chapter) =>
      chapter.levels.map((level) => [level.id, { level, chapter }] as const),
    ),
  ),
);

/** "31–32, 95" covers 31, 32 and 95. */
function covers(pages: string, page: number): boolean {
  return [...pages.matchAll(/(\d+)(?:\s*[–-]\s*(\d+))?/g)].some(
    ([, from, to]) => page >= Number(from) && page <= Number(to ?? from),
  );
}

export interface LevelSearch {
  readonly words?: string;
  readonly skill?: SkillId;
  readonly game?: string;
  readonly schoolYear?: number;
  readonly bookPage?: number;
}

/** The levels in one language. */
export interface LevelBook {
  readonly skillName: (skill: SkillId) => string;
  readonly games: () => readonly { readonly id: string; readonly name: string }[];
  /** Id, name and game; a level that is gone keeps its id as its name. */
  readonly brief: (id: string) => Pick<LevelInfo, 'id' | 'name' | 'game'>;
  readonly full: (id: string, origin: string) => LevelInfo;
  /** The ids that fit, the best first. */
  readonly find: (search: LevelSearch) => readonly string[];
}

const books = new Map<Locale, LevelBook>();

/** Kept for as long as the Worker lives: the levels only change with a deploy. */
export async function levelBook(locale: Locale): Promise<LevelBook> {
  await loadMessages(locale);
  const book = books.get(locale) ?? makeBook(locale, messagesFor(locale)!);
  books.set(locale, book);
  return book;
}

function makeBook(locale: Locale, messages: Messages): LevelBook {
  const table = heroTable(messages, NO_HERO);
  const t: Translate = (key, values = {}) =>
    Object.entries(values).reduce(
      (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
      table[key],
    );
  const words = questionWords((key) => t(key));
  const skillName = (skill: SkillId) => skillText(locale, `skill_${skill}`);

  const exampleOf = ({ example, practice }: Level) => {
    if (typeof example === 'function') return example(t);
    const sum = example ?? practice?.example;
    return sum && localQuestion(sum, words);
  };
  const brief = (id: string) => {
    const found = ALL.get(id);
    return {
      id,
      name: found ? t(found.level.title) : id,
      game: found ? t(found.chapter.title) : '',
    };
  };

  let index: readonly IndexedGame[] | undefined;
  const indexed = () =>
    (index ??= indexGames(
      [...LEVELS].map(([id, { level, chapter, skill, pages }]) => ({
        id,
        title: `${t(level.title)} ${t(chapter.title)}`,
        practises: skill ? `${skillName(skill)} ${SEARCH_WORDS[skill]?.[locale] ?? ''}` : '',
        share: 1,
        touches: pages ?? '',
        world: '',
        topics: level.group ? t(level.group) : '',
        description: t(level.description),
        levels: exampleOf(level) ?? '',
      })),
    ));

  return {
    skillName,
    brief,
    games: () =>
      [...new Map([...LEVELS.values()].map(({ chapter }) => [chapter.id, chapter])).values()].map(
        (chapter) => ({ id: chapter.id, name: t(chapter.title) }),
      ),
    full(id, origin) {
      const found = LEVELS.get(id);
      if (!found) return brief(id);
      const { level, skill, pages, year } = found;
      const example = exampleOf(level);
      return {
        ...brief(id),
        ...(skill && { practises: skillName(skill) }),
        ...(example && { example }),
        // A lesson of the school book only says that it is one.
        ...(!level.pages && { about: t(level.description) }),
        ...(pages && { school_book_pages: pages }),
        school_year: Math.max(1, Math.min(4, Math.floor(year))),
        link: `${origin}/adventure/${id}`,
      };
    },
    find({ words: query, skill, game, schoolYear, bookPage }) {
      const ids = query?.trim() ? searchGames(indexed(), query) : [...LEVELS.keys()];
      return ids.filter((id) => {
        const level = LEVELS.get(id)!;
        return (
          (!skill || level.skill === skill) &&
          (!game || level.chapter.id === game) &&
          (!schoolYear || Math.max(1, Math.min(4, Math.floor(level.year))) === schoolYear) &&
          (!bookPage || (level.pages !== undefined && covers(level.pages, bookPage)))
        );
      });
    },
  };
}
