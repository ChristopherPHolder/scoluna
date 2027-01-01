import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { Emblem, Icon, Loader } from '@feenland/ui';
import { GrownUpApi, type KidPractice, type LevelChoice } from '../../core/accounts/grown-up-api';
import { MAX_PICKS, mostAtOnce, PICK_DAYS } from '../../core/accounts/practice-picks';
import { pickSources } from '../../core/adventure/pickable-levels';
import { findLevel, type Level, WORLD_CATALOG } from '../../core/catalog';
import { LocaleService } from '../../core/locale';
import type { MessageKey } from '../../core/messages';
import { localQuestion, questionWords } from '../../core/practice';
import { accountTranslator, errorMessage, shortDate } from './account-text';
import { loadable } from '../../shared/loadable';
import { practiceTranslator } from './practice-text';

const DAY_MS = 24 * 3600_000;
/** How far ahead the page offers days; an assistant may plan further, and those show too. */
const DAYS_OFFERED = 14;

interface Draft {
  readonly level: string;
  readonly at: number;
  readonly days: number;
  /** The day it starts, like "2027-01-04"; empty for one that has started or starts now. */
  readonly day: string;
  /** Its start as the server said it: a pick that stays is sent back with it. */
  readonly from?: string;
}
type Drafts = Readonly<Record<string, readonly Draft[]>>;

const dayKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
const keyOf = ({ level, from, day }: Draft) => `${level} ${from ?? day}`;
const keysOf = (drafts: readonly Draft[] = []) => drafts.map(keyOf).join();
const choiceOf = ({ level, from, day, at }: Draft): LevelChoice =>
  from ? { level, from } : day ? { level, from: new Date(at).toISOString() } : level;

/**
 * "Practise this week" (issue #637): a grown-up picks a few levels for one kid or for all of a
 * family or class, by school-book page or by game, from now on or from a later day (issue #944),
 * and sees who has played them.
 */
@Component({
  selector: 'app-practice-page',
  imports: [Emblem, Icon, Loader],
  templateUrl: './practice-page.html',
  styleUrls: ['./account.css', './practice-page.css'],
})
export class PracticePage {
  protected readonly t = accountTranslator();
  protected readonly p = practiceTranslator();
  protected readonly i = inject(LocaleService);
  private readonly api = inject(GrownUpApi);
  private readonly catalog = inject(WORLD_CATALOG);
  private readonly route = inject(ActivatedRoute);
  protected readonly errorKey = errorMessage;
  protected readonly total = MAX_PICKS;

  private readonly groupId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('group') ?? '')),
    { initialValue: '' },
  );
  private readonly asked = toSignal(
    this.route.queryParamMap.pipe(map((query) => query.get('kid') ?? '')),
    { initialValue: '' },
  );
  protected readonly practice = loadable({
    params: () => this.groupId() || undefined,
    loader: ({ params }) => this.api.practice(params),
  });
  /** What the server says after a save, until the page loads again. */
  private readonly answer = signal<readonly KidPractice[] | null>(null);
  protected readonly kids = computed(() => this.answer() ?? this.practice.value() ?? []);

  /** A kid's id, or empty for everyone. A page opened from one kid starts with that kid. */
  protected readonly who = linkedSignal(() => {
    const kids = this.kids();
    if (kids.length === 1) return kids[0]!.id;
    return kids.some((kid) => kid.id === this.asked()) ? this.asked() : '';
  });
  private readonly now = Date.now();
  private readonly drafts = linkedSignal<Drafts>(() =>
    Object.fromEntries(this.kids().map((kid) => [kid.id, this.draftsOf(kid)])),
  );
  /** The kids the page changes now. */
  private readonly targets = computed(() =>
    this.who() ? [this.who()] : this.kids().map((kid) => kid.id),
  );
  /** Picked for every kid the page changes now, on any day. */
  private readonly shared = computed<readonly Draft[]>(() => {
    const [first = [], ...others] = this.targets().map((id) => this.drafts()[id] ?? []);
    return first.filter((draft) =>
      others.every((drafts) =>
        drafts.some(({ level, day }) => level === draft.level && day === draft.day),
      ),
    );
  });
  /** The day the picks start: empty for now. */
  protected readonly day = signal('');
  protected readonly days = computed(() => {
    const today = new Date(this.now);
    const next = Array.from({ length: DAYS_OFFERED }, (_, n) =>
      dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + n + 1)),
    );
    const planned = this.shared().flatMap(({ day }) => (day ? [day] : []));
    return ['', ...[...new Set([...next, ...planned])].sort()].map((day) => ({
      day,
      picked: this.shared().filter((draft) => draft.day === day).length,
    }));
  });
  protected readonly selected = computed(() =>
    this.shared()
      .filter(({ day }) => day === this.day())
      .map(({ level }) => level),
  );
  protected readonly full = computed(
    () => mostAtOnce([...this.shared(), this.draft('')]) > MAX_PICKS,
  );
  protected readonly dirty = computed(() => this.kids().some((kid) => this.changed(kid)));

  private readonly sources = pickSources(this.catalog);
  protected readonly bookSources = this.sources.filter((source) => source.bookChapter);
  protected readonly gameSources = this.sources.filter((source) => !source.bookChapter);
  /** The school book is an Austrian one; everywhere else the games come first. */
  protected readonly sourceId = signal(
    (this.i.locale() === 'de' ? this.bookSources : this.gameSources)[0]?.id ?? '',
  );
  protected readonly source = computed(() =>
    this.sources.find((source) => source.id === this.sourceId()),
  );

  private readonly words = questionWords((key) => this.i.t(key));
  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly failure = signal<ReturnType<typeof errorMessage> | null>(null);
  protected readonly anyPicked = computed(() => this.kids().some((kid) => kid.picks.length > 0));

  protected bookChapter(number: number) {
    return this.i.t(`zrChapter${number}` as MessageKey);
  }

  protected found(levelId: string) {
    return findLevel(this.catalog, levelId);
  }

  protected levelName(levelId: string) {
    const found = this.found(levelId);
    return found ? this.i.t(found.level.title) : levelId;
  }

  /** "The Clock Tower · Full hours", or the page for a lesson of the school book. */
  protected gameName(levelId: string) {
    const found = this.found(levelId);
    if (!found) return '';
    return found.level.pages
      ? this.i.t('bookPages', { pages: found.level.pages })
      : this.i.t(found.chapter.title);
  }

  /** A sum the level asks, like "8 + 5 = □". Many levels of one game share a title. */
  protected example({ example, practice }: Level) {
    if (typeof example === 'function') return example((key, values) => this.i.t(key, values));
    const sum = example ?? practice?.example;
    return sum && localQuestion(sum, this.words);
  }

  protected date(iso: string) {
    return shortDate(this.i.locale(), iso);
  }

  protected value(event: Event) {
    return (event.target as HTMLSelectElement).value;
  }

  /** "Mon, Jan 4", or the words for now. */
  protected dayName(day: string) {
    return day
      ? new Intl.DateTimeFormat(this.i.locale(), {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(this.startOf(day))
      : this.p('now');
  }

  protected isPlanned(iso: string) {
    return Date.parse(iso) > this.now && dayKey(new Date(iso)) > dayKey(new Date(this.now));
  }

  private startOf(day: string): Date {
    const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
    return new Date(year, month - 1, date);
  }

  private draftsOf({ picks }: KidPractice): readonly Draft[] {
    return picks.map(({ level, from, until }) => {
      const at = Date.parse(from);
      return {
        level,
        from,
        at,
        days: Math.round((Date.parse(until) - at) / DAY_MS),
        day: this.isPlanned(from) ? dayKey(new Date(at)) : '',
      };
    });
  }

  /** A level as it would be picked now, for the chosen day. */
  private draft(level: string): Draft {
    const day = this.day();
    return { level, day, at: day ? this.startOf(day).getTime() : this.now, days: PICK_DAYS };
  }

  private changed(kid: KidPractice) {
    return keysOf(this.drafts()[kid.id]) !== keysOf(this.draftsOf(kid));
  }

  protected toggle(level: string) {
    this.saved.set(false);
    const drop = this.selected().includes(level);
    if (!drop && this.full()) return;
    const shared = new Set(this.shared().map(({ level, day }) => `${level} ${day}`));
    const added = this.draft(level);
    const same = (other: Draft) => other.level === level && other.day === added.day;
    this.drafts.update((drafts) => ({
      ...drafts,
      ...Object.fromEntries(
        this.targets().map((id) => {
          let kept = drafts[id] ?? [];
          if (drop) return [id, kept.filter((other) => !same(other))];
          if (kept.some(same)) return [id, kept];
          // Room for everyone's pick: a full week lets go of what only this kid had.
          while (mostAtOnce([...kept, added]) > MAX_PICKS) {
            const own = kept.findIndex(
              (other) =>
                !shared.has(`${other.level} ${other.day}`) && mostAtOnce([added, other]) > 1,
            );
            if (own < 0) break;
            kept = kept.filter((_, at) => at !== own);
          }
          return [id, [...kept, added]];
        }),
      ),
    }));
  }

  protected async save() {
    if (this.busy() || !this.dirty()) return;
    this.busy.set(true);
    this.failure.set(null);
    const who = this.who();
    try {
      const drafts = this.drafts();
      const changed = this.kids().filter((kid) => this.changed(kid));
      const answer = await this.api.setPractice(
        this.groupId(),
        Object.fromEntries(changed.map((kid) => [kid.id, (drafts[kid.id] ?? []).map(choiceOf)])),
      );
      // What was changed while the save was on its way stays, for the next save.
      const newer = this.drafts();
      this.answer.set(answer);
      if (newer !== drafts) this.drafts.set(newer);
      this.who.set(who);
      this.saved.set(true);
    } catch (error) {
      this.failure.set(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
