import { computed, inject, signal } from '@angular/core';
import { LocaleService } from '../../../core/locale';
import { FindGames } from './find-games';
import { type FindKey, findText } from './find-messages';

/**
 * What somebody typed and which world they picked, and the games that are left. The finder on the
 * map and the list of games each keep one, so both answer the same way.
 */
export class GameQuery {
  private readonly i = inject(LocaleService);
  private readonly finds = inject(FindGames);

  readonly text = signal('');
  /** The id of the picked world, or null for all of them. */
  readonly world = signal<string | null>(null);
  readonly worlds = this.finds.worlds;

  private readonly typed = computed(() => this.text().trim());
  private readonly found = computed(() => {
    const typed = this.typed();
    return typed ? this.finds.search(typed) : null;
  });
  /** What fits what was typed, or every game, in the picked world. */
  readonly games = computed(() => {
    const world = this.world();
    return (this.found() ?? this.finds.games()).filter((game) => !world || game.world.id === world);
  });
  /** Something was typed, and it stands for games. */
  readonly searching = computed(() => this.found() !== null);
  /** Something was typed that fits no game at all: the planets show instead. */
  readonly nothing = computed(() => this.found()?.length === 0);
  /** Whether there is a choice of games to show; otherwise the planets do. */
  readonly narrowed = computed(
    () => !this.nothing() && (this.searching() || this.world() !== null),
  );
  /** How many games are left, for everybody to see and for screen readers to say. */
  readonly status = computed(() => {
    if (this.nothing()) return this.f('none', { text: this.typed() });
    if (!this.narrowed()) return '';
    const n = this.games().length;
    return n === 1 ? this.f('oneGame') : this.f('games', { n: this.i.format(n) });
  });

  /** Typing looks through every world; a world picked after that narrows it down. */
  type(text: string) {
    this.world.set(null);
    this.text.set(text);
  }

  pick(world: string | null) {
    // A planet under "nothing found" starts over.
    if (this.nothing()) this.text.set('');
    this.world.set(world);
  }

  clear() {
    this.text.set('');
    this.world.set(null);
  }

  private f(key: FindKey, values?: Record<string, string | number>) {
    return findText(this.i.locale(), key, values);
  }
}
