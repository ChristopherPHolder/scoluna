import { Component, ElementRef, input, model, viewChild } from '@angular/core';
import { Icon } from './icon';

/**
 * A search field for something on this page: a pill with a magnifying glass, and a button that
 * empties it. The results follow every letter, so "Search" on a phone's keyboard only puts the
 * keyboard away. The caller announces what was found.
 */
@Component({
  selector: 'ui-search-field',
  imports: [Icon],
  template: `<search>
    <form (submit)="$event.preventDefault(); field.blur()">
      <ui-icon kind="search" />
      <input
        #field
        type="search"
        name="search"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        enterkeyhint="search"
        [attr.aria-label]="label()"
        [placeholder]="placeholder() || label()"
        [value]="value()"
        (input)="value.set(field.value)"
      />
      @if (value()) {
        <button type="button" [attr.aria-label]="clearLabel()" (click)="clear()">
          <ui-icon kind="close" />
        </button>
      }
    </form>
  </search>`,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    form {
      display: flex;
      align-items: center;
      min-height: 52px;
      padding-inline: 16px 4px;
      border: 2px solid var(--lagoon);
      border-radius: var(--radius-button);
      background: var(--paper);
      color: var(--ink);
    }
    form:focus-within {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
    form > ui-icon {
      width: 24px;
      height: 24px;
      color: var(--muted);
    }
    input {
      flex: 1;
      min-width: 0;
      min-height: 48px;
      padding: 0 10px;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      /* Smaller than this and an iPhone zooms the page in. */
      font-size: 18px;
      appearance: none;
      outline: none;
    }
    input::placeholder {
      color: var(--muted);
      opacity: 1;
    }
    input::-webkit-search-cancel-button {
      display: none;
    }
    button {
      flex: none;
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      color: var(--ink);
      cursor: pointer;
    }
    button ui-icon {
      width: 22px;
      height: 22px;
    }
  `,
})
export class SearchField {
  readonly value = model('');
  /** What is searched, such as "Find a game": the field's name, and its placeholder. */
  readonly label = input.required<string>();
  /** A placeholder that says more than the label. */
  readonly placeholder = input('');
  readonly clearLabel = input.required<string>();
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  focus() {
    this.field().nativeElement.focus();
  }

  protected clear() {
    this.value.set('');
    this.focus();
  }
}
