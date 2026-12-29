/** The colour of the sea round each world of games, so that a child knows where they are. */
const SEAS: Readonly<Record<string, string>> = {
  tens: '#4a9fe8',
  numbers: '#3cc09a',
  times: '#dd92d0',
  everyday: '#efc963',
  shapes: '#a48fee',
  puzzles: '#2fa9b4',
  memory: '#f0a37c',
  words: '#ec8c9c',
  discover: '#6a7fe2',
  inventors: '#a5cc55',
};
/** The open sea. */
export const SEA = '#2cb1d6';

export function seaOf(world: string): string {
  return SEAS[world] ?? SEA;
}
