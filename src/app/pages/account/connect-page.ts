import { Component, computed, DOCUMENT, inject, InjectionToken, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@feenland/ui';
import { assistantOf, MANAGE_SCOPE, READ_SCOPE } from '../../core/accounts/assistants';
import { GrownUpApi } from '../../core/accounts/grown-up-api';
import { GrownUps } from '../../core/accounts/grown-ups';
import { AccountsError } from '../../core/accounts/accounts-http';
import { accountTranslator, errorMessage } from './account-text';
import { assistantsTranslator } from './assistants-text';

/** Back to the assistant, outside this app. */
export const LEAVE_APP = new InjectionToken<(url: string) => void>('LEAVE_APP', {
  factory: () => {
    const document = inject(DOCUMENT);
    return (url) => document.location.assign(url);
  },
});

/**
 * An assistant sent the grown-up here to agree (issue #944, docs/architecture/assistants.md).
 * The address holds a signed query that the server checks when the answer arrives; the page only
 * reads from it who asks. What it says must stay true to what the tools show
 * (`src/worker/assistant`) and to the privacy notice.
 */
@Component({
  selector: 'app-connect-page',
  imports: [Icon, RouterLink],
  template: `@if (assistant(); as assistant) {
      <h1>{{ a('askTitle', { name: assistant.name }) }}</h1>
      <p class="lead">
        {{ a('askLead', { name: assistant.name, email: grownUps.user()?.email ?? '' }) }}
      </p>
      <section class="panel" aria-labelledby="sees-title">
        <div class="lists">
          <div>
            <h2 id="sees-title">{{ a('seesTitle', { name: assistant.name }) }}</h2>
            <ul>
              <li><ui-icon kind="check" />{{ a('sees1') }}</li>
              <li><ui-icon kind="check" />{{ a('sees2') }}</li>
              <li><ui-icon kind="check" />{{ a('sees3') }}</li>
              <li><ui-icon kind="check" />{{ a('sees4') }}</li>
            </ul>
          </div>
          <div>
            <h2>{{ a('neverTitle') }}</h2>
            <ul class="never">
              <li><ui-icon kind="minus" />{{ a('never1') }}</li>
              <li><ui-icon kind="minus" />{{ a('never2') }}</li>
            </ul>
          </div>
        </div>
        @if (asksToManage) {
          <label class="manage">
            <input
              type="checkbox"
              [checked]="manage()"
              aria-describedby="manage-help"
              (change)="manage.set(!manage())"
            />
            <span>{{ a('manage', { name: assistant.name }) }}</span>
          </label>
          <p class="help" id="manage-help">{{ a('manageHelp') }}</p>
        }
        <p class="company">
          {{ a('company', { name: assistant.name, company: assistant.company }) }}
          <a class="text-link" routerLink="/privacy" target="_blank">{{ a('privacy') }}</a>
        </p>
        @if (failure(); as failure) {
          <p class="alert" role="alert">{{ failure }}</p>
        }
        <div class="row">
          <button
            type="button"
            class="button primary"
            [attr.aria-disabled]="busy() ? 'true' : null"
            (click)="answer(true)"
          >
            {{ a(busy() ? 'allowing' : 'allow') }}
          </button>
          <button
            type="button"
            class="button secondary"
            [attr.aria-disabled]="busy() ? 'true' : null"
            (click)="answer(false)"
          >
            {{ a('deny') }}
          </button>
        </div>
        <p class="help">{{ a('anyTime') }}</p>
      </section>
    } @else {
      <h1>{{ a('failedTitle') }}</h1>
      <p class="lead">{{ a('failedText') }}</p>
      <a class="button primary small" routerLink="/account/assistants">{{ a('failedHow') }}</a>
    }`,
  styleUrl: './account.css',
  styles: `
    .panel {
      max-width: 860px;
    }
    .lists {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
      gap: var(--space-large);
      margin-bottom: var(--space-large);
    }
    h2 {
      font-size: 20px;
    }
    ul {
      display: grid;
      gap: var(--space-small);
      margin: 0;
      padding: 0;
      list-style: none;
      line-height: 1.4;
    }
    li {
      display: flex;
      gap: var(--space-small);
    }
    li ui-icon {
      flex: none;
      width: 22px;
      height: 22px;
      color: var(--success-strong);
    }
    .never ui-icon {
      color: var(--pink-deep);
    }
    .manage {
      display: flex;
      gap: var(--space-compact);
      align-items: center;
      min-height: 56px;
      padding: 10px 16px;
      border: 2px solid var(--parchment-deep);
      border-radius: var(--radius-chip);
      font-weight: 600;
      cursor: pointer;
    }
    .manage:has(input:checked) {
      border-color: var(--pink);
      background: var(--pink-ground);
    }
    .manage:has(input:focus-visible) {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
    .manage input {
      flex: none;
      width: 24px;
      height: 24px;
      margin: 0;
      accent-color: var(--pink);
    }
    .manage + .help {
      margin: 6px 0 var(--space-large) 18px;
    }
    .row {
      margin: var(--space-medium) 0;
    }
  `,
})
export class ConnectPage {
  protected readonly t = accountTranslator();
  protected readonly a = assistantsTranslator();
  protected readonly grownUps = inject(GrownUps);
  private readonly api = inject(GrownUpApi);
  private readonly leave = inject(LEAVE_APP);

  /** As it came: it is signed. */
  private readonly query = inject(DOCUMENT).location.search.slice(1);
  private readonly asked = new URLSearchParams(this.query);
  private readonly scopes = (this.asked.get('scope') ?? '').split(' ');
  protected readonly asksToManage = this.scopes.includes(MANAGE_SCOPE);

  private readonly expired = signal(false);
  protected readonly assistant = computed(() =>
    this.expired() || this.asked.has('error') || !this.scopes.includes(READ_SCOPE)
      ? undefined
      : assistantOf(this.asked.get('client_id')),
  );
  protected readonly manage = signal(true);
  protected readonly busy = signal(false);
  protected readonly failure = signal('');

  protected async answer(accept: boolean) {
    if (this.busy()) return;
    this.busy.set(true);
    this.failure.set('');
    const scope = this.scopes.filter((scope) => scope !== MANAGE_SCOPE || this.manage()).join(' ');
    try {
      this.leave(
        await this.api.answerAssistant(this.query, accept ? { accept, scope } : { accept }),
      );
    } catch (error) {
      this.busy.set(false);
      // The server no longer takes the link: a new one comes from the assistant.
      if (error instanceof AccountsError && error.status >= 400 && error.status < 429)
        this.expired.set(true);
      else this.failure.set(this.t(errorMessage(error)));
    }
  }
}
