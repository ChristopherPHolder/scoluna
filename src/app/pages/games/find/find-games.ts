import { computed, inject, Service } from '@angular/core';
import type { World } from '../../../core/catalog';
import { LocaleService } from '../../../core/locale';
import { skillText } from '../../../core/skills/skill-messages';
import { type SkillId, skillOf } from '../../../core/skills/skills';
import { GameCards, type GameEntry } from '../game-cards';
import { indexGames, searchGames } from './game-search';
import { SEARCH_WORDS } from './search-words';

/** A game as the finder shows it. */
export interface FoundGame extends GameEntry {
  /** What it practises most, in a few words. */
  readonly practises: string;
  readonly stars: number;
  readonly maxStars: number;
}

/** A world with its games, in the order of the catalog. */
export interface GameWorld {
  readonly world: World;
  readonly games: readonly FoundGame[];
}

/**
 * Finds games by what somebody types, and sorts them by world. The words come from what the
 * games say about themselves in the child's language, so a new game can be found at once.
 */
@Service()
export class FindGames {
  private readonly i = inject(LocaleService);
  private readonly cards = inject(GameCards);

  readonly games = computed<readonly FoundGame[]>(() =>
    this.cards.games().map((game) => ({
      ...game,
      practises: this.skillName(mainSkill(game)),
      stars: game.topics.reduce((sum, topic) => sum + topic.stars, 0),
      maxStars: game.topics.reduce((sum, topic) => sum + topic.maxStars, 0),
    })),
  );

  readonly worlds = computed<readonly GameWorld[]>(() => {
    const worlds = new Map<World, FoundGame[]>();
    for (const game of this.games())
      worlds.set(game.world, [...(worlds.get(game.world) ?? []), game]);
    return [...worlds].map(([world, games]) => ({ world, games }));
  });

  private readonly index = computed(() => {
    const locale = this.i.locale();
    return indexGames(
      this.cards.games().map((game) => {
        const skills = skillsOf(game);
        const [most, ...others] = skills.map(({ skill }) => skill);
        const say = (skill: SkillId | undefined) =>
          skill ? `${this.skillName(skill)} ${SEARCH_WORDS[skill]?.[locale] ?? ''}` : '';
        return {
          id: game.chapter.id,
          title: this.i.t(game.chapter.title),
          practises: say(most),
          share: skills[0]?.share ?? 0,
          touches: others.map(say).join(' '),
          world: this.i.t(game.world.title),
          topics: game.topics.map((topic) => this.i.t(topic.key)).join(' '),
          description: this.i.t(game.chapter.description),
          levels: game.topics
            .flatMap((topic) => topic.cards.map((card) => this.i.t(card.title)))
            .join(' '),
        };
      }),
    );
  });

  /** The games a search finds, the best first. */
  search(query: string): readonly FoundGame[] {
    const games = new Map(this.games().map((game) => [game.chapter.id, game]));
    return searchGames(this.index(), query).map((id) => games.get(id)!);
  }

  private skillName(skill: SkillId | undefined): string {
    return skill ? skillText(this.i.locale(), `skill_${skill}`) : '';
  }
}

/** Every skill of a game and how much of its levels practise it, the most first. */
function skillsOf(game: GameEntry): readonly { readonly skill: SkillId; readonly share: number }[] {
  const levels = game.topics.flatMap((topic) => topic.cards).map((card) => skillOf(card.level));
  const count = new Map<SkillId, number>();
  for (const skill of levels) if (skill) count.set(skill, (count.get(skill) ?? 0) + 1);
  return [...count]
    .sort((a, b) => b[1] - a[1])
    .map(([skill, times]) => ({ skill, share: times / levels.length }));
}

/** What to say a game practises: a bit of everything, when no skill fills two levels in five. */
function mainSkill(game: GameEntry): SkillId | undefined {
  const [most] = skillsOf(game);
  return most && most.share < 0.4 ? 'mixed' : most?.skill;
}
