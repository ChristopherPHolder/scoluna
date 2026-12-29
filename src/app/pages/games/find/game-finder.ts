import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { Icon, SearchField } from '@feenland/ui';
import { LocaleService } from '../../../core/locale';
import { type FindKey, findText } from './find-messages';
import { GameQuery } from './game-query';
import { GameTiles } from './game-tiles';
import { WorldPicker } from './world-picker';

/**
 * Finding a game from the map: a sheet of night sky with a search field and the worlds of games
 * as planets. What is typed or picked shows its games; the page does with the picked one what
 * fits (the map flies there).
 */
@Component({
  selector: 'app-game-finder',
  imports: [GameTiles, Icon, SearchField, WorldPicker],
  template: `<dialog #dialog aria-labelledby="finder-title" (close)="closed()">
    <div class="head">
      <h2 id="finder-title" #title tabindex="-1">{{ f('title') }}</h2>
      <button type="button" class="close" [attr.aria-label]="f('close')" (click)="dialog.close()">
        <ui-icon kind="close" />
      </button>
      <ui-search-field
        #field
        [value]="query.text()"
        [label]="f('find')"
        [placeholder]="f('hint')"
        [clearLabel]="f('clear')"
        (valueChange)="type($event)"
      />
    </div>
    @if (query.narrowed()) {
      <app-world-picker
        look="row"
        clearable
        [worlds]="query.worlds()"
        [picked]="query.world()"
        (pickedChange)="query.pick($event)"
      />
    }
    <div class="body" #body>
      <p class="count" role="status">{{ query.status() }}</p>
      @if (query.narrowed()) {
        <app-game-tiles [games]="query.games()" (picked)="choose($event)" />
      } @else if (open()) {
        <app-world-picker [worlds]="query.worlds()" (pickedChange)="pick($event)" />
      }
    </div>
  </dialog>`,
  styleUrl: './game-finder.css',
})
export class GameFinder {
  private readonly i = inject(LocaleService);
  protected readonly query = new GameQuery();
  /** The id of the game somebody chose; the finder is closed by then. */
  readonly chosen = output<string>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly field = viewChild.required<SearchField>('field');
  private readonly view =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.ownerDocument.defaultView;

  protected readonly open = signal(false);

  show() {
    this.open.set(true);
    this.dialog().nativeElement.showModal();
    // A keyboard that slides up would cover the planets: only a real one starts in the field.
    if (this.view?.matchMedia?.('(pointer: fine)').matches) this.field().focus();
    else this.title().nativeElement.focus();
  }

  protected type(text: string) {
    this.query.type(text);
    this.body().nativeElement.scrollTo?.({ top: 0 });
  }

  /** The planets give way to the games: the focus goes to the top of them. */
  protected pick(world: string | null) {
    this.query.pick(world);
    this.body().nativeElement.scrollTo?.({ top: 0 });
    this.title().nativeElement.focus();
  }

  protected choose(id: string) {
    this.dialog().nativeElement.close();
    this.chosen.emit(id);
  }

  protected closed() {
    this.open.set(false);
    this.query.clear();
  }

  protected f(key: FindKey, values?: Record<string, string | number>) {
    return findText(this.i.locale(), key, values);
  }
}
