import type { Locale } from '../../../core/messages';
import { french } from '../../../core/french';

const en = {
  find: 'Find a game',
  hint: 'Clock, dragon, memory …',
  title: 'What would you like to play?',
  close: 'Close',
  clear: 'Clear the search',
  worlds: 'Worlds of games',
  all: 'All worlds',
  games: '{n} games',
  oneGame: '1 game',
  none: 'No game for “{text}”. Have a look in one of the worlds!',
};
export type FindKey = keyof typeof en;

const FIND_MESSAGES: Record<Locale, Record<FindKey, string>> = {
  en,
  de: {
    find: 'Spiel suchen',
    hint: 'Uhr, Drache, Merken …',
    title: 'Was möchtest du spielen?',
    close: 'Schließen',
    clear: 'Suche leeren',
    worlds: 'Spielewelten',
    all: 'Alle Welten',
    games: '{n} Spiele',
    oneGame: '1 Spiel',
    none: 'Kein Spiel zu „{text}“ gefunden. Schau doch in eine der Welten!',
  },
  es: {
    find: 'Buscar un juego',
    hint: 'Reloj, dragón, memoria…',
    title: '¿A qué quieres jugar?',
    close: 'Cerrar',
    clear: 'Borrar la búsqueda',
    worlds: 'Mundos de juegos',
    all: 'Todos los mundos',
    games: '{n} juegos',
    oneGame: '1 juego',
    none: 'No hay ningún juego para «{text}». ¡Mira en uno de los mundos!',
  },
  fr: french({
    find: 'Chercher un jeu',
    hint: 'Horloge, dragon, mémoire…',
    title: 'À quoi veux-tu jouer ?',
    close: 'Fermer',
    clear: 'Effacer la recherche',
    worlds: 'Mondes de jeux',
    all: 'Tous les mondes',
    games: '{n} jeux',
    oneGame: '1 jeu',
    none: 'Aucun jeu pour « {text} ». Va voir dans un des mondes !',
  }),
};

export function findText(
  locale: Locale,
  key: FindKey,
  values: Record<string, string | number> = {},
): string {
  return FIND_MESSAGES[locale][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(values[name] ?? ''),
  );
}
