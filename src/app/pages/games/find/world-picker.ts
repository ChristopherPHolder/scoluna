import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';
import { Emblem } from '@feenland/ui';
import { LocaleService } from '../../../core/locale';
import type { GameWorld } from './find-games';
import { findText } from './find-messages';

/**
 * The worlds of games to pick from: as planets with their names (`planets`), or as one row of
 * small pills that scrolls sideways (`row`). With `clearable`, tapping the picked world again
 * lets go of it, and the row starts with a pill for all worlds.
 */
@Component({
  selector: 'app-world-picker',
  imports: [Emblem],
  template: `<ul [attr.aria-label]="f('worlds')">
    @if (look() === 'row' && clearable()) {
      <li>
        <button type="button" [attr.aria-pressed]="picked() === null" (click)="picked.set(null)">
          <span class="name">{{ f('all') }}</span>
        </button>
      </li>
    }
    @for (entry of worlds(); track entry.world.id) {
      <li>
        <button
          type="button"
          [attr.aria-pressed]="entry.world.id === picked()"
          [style.--world-color]="entry.world.color"
          [style.--world-ground]="entry.world.ground"
          (click)="pick(entry.world.id)"
        >
          <span class="planet"
            ><ui-emblem [id]="entry.world.id" [fallback]="entry.world.emblem"
          /></span>
          <span class="name" [attr.lang]="i.locale()">{{ i.t(entry.world.title) }}</span>
          @if (look() === 'planets') {
            <small>{{
              entry.games.length === 1 ? f('oneGame') : f('games', entry.games.length)
            }}</small>
          }
        </button>
      </li>
    }
  </ul>`,
  styleUrl: './world-picker.css',
  host: { '[class.is-row]': "look() === 'row'" },
})
export class WorldPicker {
  protected readonly i = inject(LocaleService);
  readonly worlds = input.required<readonly GameWorld[]>();
  readonly look = input<'planets' | 'row'>('planets');
  readonly clearable = input(false, { transform: booleanAttribute });
  /** The id of the picked world. */
  readonly picked = model<string | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly inRow = computed(() => (this.look() === 'row' ? this.picked() : null));

  constructor() {
    // The picked pill is in sight, whoever picked it. Only the row scrolls, never the page.
    afterRenderEffect(() => {
      if (!this.inRow()) return;
      const row = this.host.firstElementChild;
      const pill = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!row || !pill) return;
      const middle = pill.offsetLeft + pill.offsetWidth / 2;
      row.scrollTo?.({ left: middle - row.clientWidth / 2, behavior: 'smooth' });
    });
  }

  protected pick(id: string) {
    this.picked.set(this.clearable() && id === this.picked() ? null : id);
  }

  protected f(key: Parameters<typeof findText>[1], n = 0) {
    return findText(this.i.locale(), key, { n: this.i.format(n) });
  }
}
