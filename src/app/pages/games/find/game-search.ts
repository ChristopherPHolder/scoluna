/** What a game can be found by, the most telling first. */
export interface SearchText {
  readonly id: string;
  readonly title: string;
  /** What it practises most, and other words people use for that. */
  readonly practises: string;
  /** How much of the game that is, from 0 to 1. */
  readonly share: number;
  /** The same for what only some of its levels practise. */
  readonly touches: string;
  readonly world: string;
  readonly topics: string;
  readonly description: string;
  readonly levels: string;
}

type Field = Exclude<keyof SearchText, 'id' | 'share'>;

/** How much a hit counts: the whole word, its beginning, or somewhere inside it. */
const WEIGHTS: Readonly<Record<Field, readonly [whole: number, start: number, inside: number]>> = {
  title: [100, 85, 55],
  practises: [80, 60, 30],
  touches: [45, 35, 15],
  world: [40, 35, 20],
  topics: [35, 28, 0],
  description: [30, 24, 0],
  levels: [12, 9, 0],
};
const FIELDS = Object.keys(WEIGHTS) as Field[];
/** A word with a typing mistake counts this much of the right one. */
const TYPO = 0.5;
/** Games this much worse than the best one are left out: they only share a small word. */
const TAIL = 0.25;
/** Words that say nothing about a game, in all four languages. */
const FILLERS = new Set(
  'a an the of for with game games play spiel spiele spielen der die das den ein eine mit und and el la los las un una de del con juego juegos jugar y le les des du et avec jeu jeux jouer'.split(
    ' ',
  ),
);

export interface IndexedGame {
  readonly id: string;
  readonly share: number;
  readonly fields: Readonly<Record<Field, readonly string[]>>;
}

/** Lower case, without accents: "Où" and "ou", "Größe" and "grosse" are the same word. */
function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ß', 'ss')
    .replaceAll('œ', 'oe');
}

/** The words of a text; a sign on its own, like + or ×, is a word too. */
export function wordsOf(text: string): readonly string[] {
  return plain(text)
    .split(/\s+/)
    .flatMap((part) => {
      const words = part.match(/[\p{L}\p{N}]+/gu);
      if (words) return words;
      const sign = part.replaceAll(/[−–]/g, '-').replaceAll('*', '×').replaceAll('/', '÷');
      return sign.match(/^[-+×÷:<>=]$/) ? [sign] : [];
    });
}

export function indexGames(games: readonly SearchText[]): readonly IndexedGame[] {
  return games.map((game) => ({
    id: game.id,
    share: game.share,
    fields: Object.fromEntries(
      FIELDS.map((field) => [field, [...new Set(wordsOf(game[field]))]]),
    ) as Record<Field, string[]>,
  }));
}

/** How many letters are wrong, missing, extra or swapped, or more than `most` for "too many". */
function mistakes(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      next[j] = Math.min(next[j - 1]! + 1, row[j]! + 1, row[j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        next[j] = Math.min(next[j]!, before[j - 2]! + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length]!;
}

/** The word, or as much of it as was typed so far, with a mistake or two. */
function nearly(typed: string, word: string): boolean {
  if (typed.length < 4 || typed[0] !== word[0]) return false;
  const most = typed.length < 7 ? 1 : 2;
  if (mistakes(typed, word, most) <= most) return true;
  return word.length > typed.length && mistakes(typed, word.slice(0, typed.length), most) <= most;
}

/** Counts one typed word in one game, 0 when it is not there. */
function count(game: IndexedGame, typed: string, forgiving: boolean): number {
  let best = 0;
  for (const field of FIELDS) {
    // A game that is all about it comes before one where it is one thing of many.
    const part = field === 'practises' ? 0.6 + 0.4 * game.share : 1;
    const [whole, start, inside] = WEIGHTS[field];
    if (best >= whole * part) continue;
    for (const word of game.fields[field]) {
      let score = 0;
      if (word === typed) score = whole;
      // One letter is enough for a beginning: the games narrow down while a child types.
      else if (word.startsWith(typed)) score = start;
      // German glues words together: "mauer" is in "Zaubermauern".
      else if (typed.length > 2 && word.includes(typed)) score = inside;
      else if (forgiving && inside && nearly(typed, word)) score = start * TYPO;
      best = Math.max(best, score * part);
    }
  }
  return best;
}

/**
 * The ids of the games a search finds, the best first; games that fit equally well keep their
 * order. Every typed word has to fit. When that finds nothing, a word that fits is enough.
 */
export function searchGames(games: readonly IndexedGame[], query: string): readonly string[] {
  const all = [...new Set(wordsOf(query))];
  const telling = all.filter((word) => !FILLERS.has(word));
  const typed = telling.length ? telling : all;
  if (!typed.length) return [];
  const table = typed.map((word) => {
    const exact = games.map((game) => count(game, word, false));
    // Only a word no game knows can be a mistake.
    return exact.some(Boolean) ? exact : games.map((game) => count(game, word, true));
  });
  const rank = (needAll: boolean) => {
    const found = games
      .map((game, index) => {
        const scores = table.map((row) => row[index]!);
        const fits = needAll ? scores.every(Boolean) : scores.some(Boolean);
        return { id: game.id, score: fits ? scores.reduce((sum, score) => sum + score, 0) : 0 };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);
    return found.filter(({ score }) => score >= found[0]!.score * TAIL).map(({ id }) => id);
  };
  const best = rank(true);
  return best.length ? best : rank(false);
}
