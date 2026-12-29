import { Component, inject, input, output } from '@angular/core';
import { Emblem, Icon } from '@feenland/ui';
import { LocaleService } from '../../../core/locale';
import type { FoundGame } from './find-games';

/** Games as tiles: the picture, the name, what it practises and the stars won there. */
@Component({
  selector: 'app-game-tiles',
  imports: [Emblem, Icon],
  template: `<ul>
    @for (game of games(); track game.chapter.id) {
      <li>
        <button
          type="button"
          [attr.data-found]="game.chapter.id"
          [style.--world-ground]="game.world.ground"
          (click)="picked.emit(game.chapter.id)"
        >
          <span class="emblem"
            ><ui-emblem [id]="game.chapter.id" [fallback]="game.chapter.emblem"
          /></span>
          <span class="words">
            <strong>{{ i.t(game.chapter.title) }}</strong>
            <span class="practises">{{ game.practises }}</span>
            @if (game.stars) {
              <span class="stars"
                ><ui-icon kind="star" /><span class="sr-only">{{
                  i.t('chapterStars', { n: game.stars, total: game.maxStars })
                }}</span
                ><span aria-hidden="true">{{ game.stars }}/{{ game.maxStars }}</span></span
              >
            }
          </span>
        </button>
      </li>
    }
  </ul>`,
  styles: `
    :host {
      display: block;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      min-width: 0;
    }
    button {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      min-height: 88px;
      padding: 10px 16px 10px 10px;
      border: 0;
      border-radius: var(--radius-panel);
      background: var(--world-ground);
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
      transition: scale 0.15s;
    }
    button:active {
      scale: 0.98;
    }
    .emblem {
      flex: none;
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border-radius: var(--radius-pill);
      background: #ffffffb3;
      font-size: 42px;
      line-height: 1;
    }
    .words {
      display: grid;
      gap: 3px;
      min-width: 0;
    }
    strong {
      font-size: 19px;
      line-height: 1.15;
      hyphens: auto;
      hyphenate-limit-chars: 10 4 5;
      overflow-wrap: anywhere;
    }
    .practises {
      font-size: 15px;
      line-height: 1.25;
    }
    .stars {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
    }
    .stars ui-icon {
      width: 16px;
      height: 16px;
      color: var(--amber-ink);
      fill: var(--star-fill);
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
    }
  `,
})
export class GameTiles {
  protected readonly i = inject(LocaleService);
  readonly games = input.required<readonly FoundGame[]>();
  /** The id of the game that was tapped. */
  readonly picked = output<string>();
}
