import { DOCUMENT, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, Loader } from '@feenland/ui';
import { ASSISTANT_PATH, ASSISTANTS, MANAGE_SCOPE } from '../../core/accounts/assistants';
import { type ConnectedAssistant, GrownUpApi } from '../../core/accounts/grown-up-api';
import { LocaleService } from '../../core/locale';
import { publicOrigin } from '../../core/site/site';
import { loadable } from '../../shared/loadable';
import { accountTranslator, errorMessage, shortDate } from './account-text';
import { type AssistantsKey, assistantsTranslator } from './assistants-text';

const STEPS = [1, 2, 3, 4] as const;

/**
 * How a grown-up connects Claude or ChatGPT (issue #944, docs/architecture/assistants.md): the
 * address to paste, the steps in each of them, and what is connected, to disconnect.
 */
@Component({
  selector: 'app-assistants-page',
  imports: [Icon, Loader, RouterLink],
  template: `<h1>{{ a('title') }}</h1>
    <p class="lead">{{ a('lead') }}</p>

    <section class="panel" aria-labelledby="address-title">
      <h2 id="address-title">{{ a('addressTitle') }}</h2>
      <div class="field">
        <label for="assistant-address">{{ a('address') }}</label>
        <div class="address">
          <input
            #address
            id="assistant-address"
            type="text"
            readonly
            [value]="url"
            (focus)="address.select()"
          />
          <button type="button" class="button secondary small" (click)="copy()">
            @if (copied() === 'copied') {
              <ui-icon kind="check" />
            }
            {{ a('copy') }}
          </button>
          <span class="told" role="status">{{ copied() ? a(copied()!) : '' }}</span>
        </div>
      </div>
      <h3>{{ a('tryTitle') }}</h3>
      <ul class="try">
        <li>{{ a('try1') }}</li>
        <li>{{ a('try2') }}</li>
        <li>{{ a('try3') }}</li>
      </ul>
    </section>

    <div class="how">
      @for (assistant of assistants; track assistant.id) {
        <section class="panel" [attr.aria-labelledby]="assistant.id + '-title'">
          <h2 [id]="assistant.id + '-title'">{{ a('stepsIn', { name: assistant.name }) }}</h2>
          <ol>
            @for (step of steps; track step) {
              <li>{{ a(stepKey(assistant.id, step)) }}</li>
            }
          </ol>
          @if (assistant.id === 'chatgpt') {
            <p class="help">{{ a('chatgptNote') }}</p>
          }
          <a
            class="button secondary small"
            [href]="assistant.settings"
            target="_blank"
            rel="noopener noreferrer"
            >{{ a('openSettings', { name: assistant.name }) }}<ui-icon kind="arrow"
          /></a>
        </section>
      }
    </div>

    <section class="panel" aria-labelledby="connected-title">
      <h2 id="connected-title">{{ a('connectedTitle') }}</h2>
      @if (connected.error() ?? failure(); as error) {
        <p class="alert" role="alert">{{ t(errorKey(error)) }}</p>
      }
      @if (connected.value(); as list) {
        @if (list.length) {
          <ul class="connected">
            @for (one of list; track one.id) {
              <li>
                <span class="name"
                  ><strong>{{ one.name }}</strong
                  ><small
                    >{{ a(mayPlan(one) ? 'mayPlan' : 'mayLook') }} ·
                    {{ a('since', { date: date(one.since) }) }}</small
                  ></span
                >
                <button
                  type="button"
                  class="danger-link"
                  [attr.aria-label]="
                    a('disconnectLabel', { name: one.name, date: date(one.since) })
                  "
                  (click)="disconnect(one)"
                >
                  {{ a('disconnect') }}
                </button>
              </li>
            }
          </ul>
        } @else {
          <p>{{ a('connectedNone') }}</p>
        }
      } @else if (connected.isLoading()) {
        <p class="loading" role="status"><ui-loader />{{ t('loading') }}</p>
      }
      <p role="status" class="gone">{{ gone() ? a('disconnected', { name: gone() }) : '' }}</p>
      <p class="help privacy">
        <a class="text-link" routerLink="/privacy">{{ a('privacy') }}</a>
      </p>
    </section>`,
  styleUrl: './account.css',
  styles: `
    h3 {
      margin: 0 0 var(--space-small);
      font-size: 18px;
    }
    .address {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-small) var(--space-compact);
      align-items: center;
    }
    .address input {
      flex: 1 1 260px;
      width: auto;
      min-width: 0;
      max-width: 440px;
      font-family: ui-monospace, 'SF Mono', Menlo, monospace;
      font-size: 17px;
    }
    .told {
      color: var(--success-strong);
      font-weight: 600;
    }
    .try {
      display: grid;
      gap: var(--space-small);
      margin: 0;
      padding: 0;
      list-style: none;
      line-height: 1.5;
    }
    .how {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
      gap: 0 var(--space-large);
    }
    .how section {
      display: flex;
      flex-direction: column;
      gap: var(--space-compact);
      align-items: flex-start;
    }
    .how h2 {
      margin: 0;
    }
    ol {
      display: grid;
      gap: var(--space-small);
      margin: 0;
      padding-left: 1.4em;
      line-height: 1.5;
    }
    .how .button {
      margin-top: auto;
    }
    .connected {
      display: grid;
      gap: var(--space-compact);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .connected li {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-small) var(--space-medium);
      align-items: center;
      justify-content: space-between;
      padding: 10px 10px 10px 16px;
      border-radius: var(--radius-chip);
      background: var(--warm-ground);
    }
    .name {
      display: flex;
      flex-direction: column;
    }
    .name small {
      color: var(--muted);
      font-size: 15px;
    }
    .privacy {
      margin-top: var(--space-medium);
    }
    .gone {
      margin: var(--space-compact) 0;
      font-weight: 600;
    }
    .gone:empty {
      margin: 0;
    }
  `,
})
export class AssistantsPage {
  protected readonly t = accountTranslator();
  protected readonly a = assistantsTranslator();
  private readonly api = inject(GrownUpApi);
  private readonly locale = inject(LocaleService);
  private readonly document = inject(DOCUMENT);
  protected readonly errorKey = errorMessage;
  protected readonly assistants = ASSISTANTS;
  protected readonly steps = STEPS;
  protected readonly url = `${publicOrigin(this.document.location.origin)}${ASSISTANT_PATH}`;

  protected readonly connected = loadable({ loader: () => this.api.assistants() });
  protected readonly failure = signal<unknown>(undefined);
  protected readonly gone = signal('');
  protected readonly copied = signal<'copied' | 'copyFailed' | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected stepKey(assistant: string, step: (typeof STEPS)[number]) {
    return `${assistant}${step}` as AssistantsKey;
  }

  protected mayPlan({ scopes }: ConnectedAssistant) {
    return scopes.includes(MANAGE_SCOPE);
  }

  protected date(iso: string) {
    return shortDate(this.locale.locale(), iso);
  }

  protected async copy() {
    clearTimeout(this.timer);
    this.copied.set(null);
    try {
      await this.document.defaultView!.navigator.clipboard.writeText(this.url);
      this.copied.set('copied');
    } catch {
      this.copied.set('copyFailed');
    }
    this.timer = setTimeout(() => this.copied.set(null), 4000);
  }

  protected async disconnect({ id, name }: ConnectedAssistant) {
    this.failure.set(undefined);
    this.gone.set('');
    try {
      await this.api.disconnectAssistant(id);
      this.gone.set(name);
      this.connected.reload();
    } catch (error) {
      this.failure.set(error);
    }
  }
}
