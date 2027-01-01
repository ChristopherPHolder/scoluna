import { Component, computed, inject, input } from '@angular/core';
import { LocaleService } from '../../core/locale';

/** "Book p. 95–96": a parent looks for the numbers, so a range never breaks at its dash. */
@Component({
  selector: 'app-book-pages',
  template: `@for (word of words(); track $index) {
    <span>{{ word }}</span>
  }`,
  styles: `
    span {
      white-space: nowrap;
    }
  `,
})
export class BookPages {
  private readonly i = inject(LocaleService);
  readonly pages = input.required<string>();
  /** Each word keeps the space after it: the line may break there, never inside a word. */
  protected readonly words = computed(
    () => this.i.t('bookPages', { pages: this.pages() }).match(/\S+\s*/g) ?? [],
  );
}
