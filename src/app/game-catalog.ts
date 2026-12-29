import { inject, Provider } from '@angular/core';
import { World } from './core/catalog';
import { LEVEL_BESTS } from './core/level-bests';
import { CrocodileScores } from './pages/crocodile/crocodile-scores';
import { LockScores } from './pages/treasure-lock/lock-scores';
import { PotionScores } from './pages/potions/potion-scores';
import { BakeryScores } from './pages/bakery/bakery-scores';
import { DrumScores } from './pages/drums/drum-scores';
import { StarScores } from './pages/star-catcher/star-scores';
import { FireworkScores } from './pages/fireworks/firework-scores';
import { GondolaScores } from './pages/gondola/gondola-scores';
import { MeadowScores } from './pages/meadow/meadow-scores';
import { PicnicScores } from './pages/picnic/picnic-scores';
import { GlassScores } from './pages/glass/glass-scores';
import { ScalesScores } from './pages/scales/scales-scores';
import { MarketScores } from './pages/market/market-scores';
import { ClockScores } from './pages/clock/clock-scores';
import { MineScores } from './pages/mine/mine-scores';
import { GardenScores } from './pages/garden/garden-scores';
import { BridgeScores } from './pages/bridge/bridge-scores';
import { WeaverScores } from './pages/weaver/weaver-scores';
import { FairScores } from './pages/fair/fair-scores';
import { PastureScores } from './pages/pasture/pasture-scores';
import { SuitcaseScores } from './pages/suitcase/suitcase-scores';
import { CalendarScores } from './pages/calendar/calendar-scores';
import { PostScores } from './pages/post/post-scores';
import { ExpressScores } from './pages/express/express-scores';
import { ferryLevels } from './pages/ferry/ferry-cards';
import { FerryScores } from './pages/ferry/ferry-scores';
import { LakeScores } from './pages/lake/lake-scores';
import { TheatreScores } from './pages/theatre/theatre-scores';
import { practiceLevels } from './core/practice';
import { comparisonLevels } from './pages/crocodile/comparison-levels';
import { raceLevelEntries } from './pages/unicorn-race/race-levels';
import { lockLevels } from './pages/treasure-lock/lock-levels';
import { potionLevels } from './pages/potions/potion-levels';
import { bakeryLevels } from './pages/bakery/bakery-stages';
import { drumLevels } from './pages/drums/drum-levels';
import { starLevels } from './pages/star-catcher/star-stages';
import { fireworkCatalogLevels } from './pages/fireworks/firework-stages';
import { gondolaLevels } from './pages/gondola/gondola-levels';
import { meadowLevels } from './pages/meadow/meadow-levels';
import { picnicLevels } from './pages/picnic/picnic-stages';
import { glassLevels } from './pages/glass/glass-levels';
import { scalesLevels } from './pages/scales/scales-cards';
import { duelLevels } from './pages/dragon-duel/duel-levels';
import { DuelScores } from './pages/dragon-duel/duel-scores';
import { mineCatalog } from './pages/mine/mine-levels';
import { gardenLevels } from './pages/garden/garden-cards';
import { bridgeLevels } from './pages/bridge/bridge-cards';
import { weaverLevels } from './pages/weaver/weaver-levels';
import { fairLevels } from './pages/fair/fair-levels';
import { pastureLevels } from './pages/pasture/pasture-cards';
import { suitcaseLevels } from './pages/suitcase/suitcase-cards';
import { calendarLevels } from './pages/calendar/calendar-levels';
import { postLevels } from './pages/post/post-levels';
import { expressLevels } from './pages/express/express-levels';
import { carpetLevels } from './pages/carpet/carpet-cards';
import { CarpetScores } from './pages/carpet/carpet-scores';
import { diveLevels } from './pages/dive/dive-cards';
import { DiveScores } from './pages/dive/dive-scores';
import { turtleLevels } from './pages/turtle/turtle-cards';
import { TurtleScores } from './pages/turtle/turtle-scores';
import { jamLevels } from './pages/jam/jam-cards';
import { JamScores } from './pages/jam/jam-scores';
import { washLevels } from './pages/wash/wash-levels';
import { WashScores } from './pages/wash/wash-scores';
import { awakeLevels } from './pages/awake/awake-levels';
import { AwakeScores } from './pages/awake/awake-scores';
import { planetsLevels } from './pages/planets/planets-cards';
import { PlanetsScores } from './pages/planets/planets-scores';
import { globeLevels } from './pages/globe/globe-levels';
import { GlobeScores } from './pages/globe/globe-scores';
import { robotsLevels } from './pages/robots/robots-cards';
import { RobotsScores } from './pages/robots/robots-scores';
import { digLevels } from './pages/dig/dig-cards';
import { DigScores } from './pages/dig/dig-scores';
import { nutsLevels } from './pages/nuts/nuts-cards';
import { NutsScores } from './pages/nuts/nuts-scores';
import { ballLevels } from './pages/ball/ball-cards';
import { BallScores } from './pages/ball/ball-scores';
import { pickyLevels } from './pages/picky/picky-cards';
import { PickyScores } from './pages/picky/picky-scores';
import { popupLevels } from './pages/popup/popup-levels';
import { PopupScores } from './pages/popup/popup-scores';
import { xrayLevels } from './pages/xray/xray-levels';
import { XrayScores } from './pages/xray/xray-scores';
import { wildLevels } from './pages/wild/wild-cards';
import { WildScores } from './pages/wild/wild-scores';
import { voltLevels } from './pages/volt/volt-levels';
import { VoltScores } from './pages/volt/volt-scores';
import { cogLevels } from './pages/cogs/cog-levels';
import { CogScores } from './pages/cogs/cog-scores';
import { tubLevels } from './pages/tub/tub-levels';
import { TubScores } from './pages/tub/tub-scores';
import { rayLevels } from './pages/ray/ray-cards';
import { RayScores } from './pages/ray/ray-scores';
import { paintLevels } from './pages/paint/paint-levels';
import { PaintScores } from './pages/paint/paint-scores';
import { mazeLevels } from './pages/maze/maze-levels';
import { MazeScores } from './pages/maze/maze-scores';
import { agentLevels } from './pages/agent/agent-levels';
import { AgentScores } from './pages/agent/agent-scores';
import { farmLevels } from './pages/farm/farm-cards';
import { FarmScores } from './pages/farm/farm-scores';
import { hotelLevels } from './pages/hotel/hotel-levels';
import { HotelScores } from './pages/hotel/hotel-scores';
import { museumLevels } from './pages/museum/museum-levels';
import { MuseumScores } from './pages/museum/museum-scores';
import { snowLevels } from './pages/snow/snow-cards';
import { SnowScores } from './pages/snow/snow-scores';
import { lakeLevels } from './pages/lake/lake-levels';
import { theatreLevels } from './pages/theatre/theatre-levels';
import { marketLevels } from './pages/market/market-cards';
import { clockLevels } from './pages/clock/clock-cards';
import { schoolbookLevels } from './core/schoolbook/schoolbook';

/**
 * The composition root of the content: every world, chapter and level, assembled from the level
 * lists each game owns. `app.config.ts` provides it as `WORLD_CATALOG`.
 */
// World, chapter and level IDs are part of saved progress and bookmarks; keep them stable.
// A world says what kind of game its games are (issue #939): the map, the list and the search all
// sort by it, so a new game goes to the world where a child or a grown-up would look for it.
export const worlds: readonly World[] = [
  {
    id: 'tens',
    title: 'tens',
    description: 'tensPreview',
    emblem: '➕',
    color: '#315d84',
    ground: '#dfeefa',
    chapters: [
      {
        id: 'friends-of-ten',
        title: 'fairyCastle',
        description: 'fairyGameDescription',
        emblem: '🏰',
        levels: [
          {
            id: 'defend-fairy-castle',
            title: 'fairyCastle',
            description: 'fairyBattleDescription',
            skills: ['make-ten'],
            format: 'fairy-defense',
            group: 'castleWaveTopic',
          },
          // The path to 30 stages are castle battles with their own question sets.
          ...practiceLevels,
        ],
      },
      {
        id: 'number-walls',
        title: 'numberWalls',
        description: 'numberWallDescription',
        emblem: '🧱',
        levels: [
          {
            id: 'number-wall',
            title: 'numberWall',
            description: 'numberWallDescription',
            skills: ['addition', 'missing-addend'],
            format: 'number-wall',
          },
        ],
      },
      {
        id: 'unicorn-race',
        title: 'raceChapter',
        description: 'raceChapterHelp',
        emblem: '🦄',
        levels: raceLevelEntries,
      },
      {
        id: 'gondola',
        title: 'gondolaChapter',
        description: 'gondolaChapterHelp',
        emblem: '🚡',
        levels: gondolaLevels,
      },
      {
        id: 'treasure-lock',
        title: 'lockChapter',
        description: 'lockChapterHelp',
        emblem: '🗝️',
        levels: lockLevels,
      },
      {
        id: 'dragon-duel',
        title: 'duelChapter',
        description: 'duelChapterHelp',
        emblem: '🐉',
        levels: duelLevels,
      },
      {
        id: 'lantern-lake',
        title: 'lakeChapter',
        description: 'lakeChapterHelp',
        emblem: '🏮',
        levels: lakeLevels,
      },
      {
        id: 'potions',
        title: 'potionChapter',
        description: 'potionChapterHelp',
        emblem: '🧪',
        levels: potionLevels,
      },
      {
        id: 'story-theatre',
        title: 'theatreChapter',
        description: 'theatreChapterHelp',
        emblem: '🎭',
        levels: theatreLevels,
      },
    ],
  },
  {
    id: 'numbers',
    title: 'numbers',
    description: 'numbersPreview',
    emblem: '🔢',
    color: '#28604b',
    ground: '#dfefe3',
    chapters: [
      {
        id: 'compare-crocodile',
        title: 'crocodileChapter',
        description: 'crocodileChapterHelp',
        emblem: '🐊',
        levels: comparisonLevels,
      },
      {
        id: 'fireworks',
        title: 'fireworksChapter',
        description: 'fireworksChapterHelp',
        emblem: '🎆',
        levels: fireworkCatalogLevels,
      },
      {
        id: 'mushroom-drums',
        title: 'drumsChapter',
        description: 'drumsChapterHelp',
        emblem: '🥁',
        levels: drumLevels,
      },
      {
        id: 'star-catcher',
        title: 'starCatcherChapter',
        description: 'starCatcherChapterHelp',
        emblem: '🌠',
        levels: starLevels,
      },
      {
        id: 'hundred-garden',
        title: 'gardenChapter',
        description: 'gardenChapterHelp',
        emblem: '🐇',
        levels: gardenLevels,
      },
      {
        id: 'gem-mine',
        title: 'mineChapter',
        description: 'mineChapterHelp',
        emblem: '💎',
        levels: mineCatalog,
      },
      {
        id: 'washing-day',
        title: 'washChapter',
        description: 'washChapterHelp',
        emblem: '🧦',
        levels: washLevels,
      },
      {
        id: 'deep-dive',
        title: 'diveChapter',
        description: 'diveChapterHelp',
        emblem: '🐙',
        levels: diveLevels,
      },
    ],
  },
  {
    id: 'times',
    title: 'timesWorld',
    description: 'timesWorldPreview',
    emblem: '✖️',
    color: '#8a2f6b',
    ground: '#f9e3f1',
    chapters: [
      {
        id: 'bakery',
        title: 'bakeryChapter',
        description: 'bakeryChapterHelp',
        emblem: '🍪',
        levels: bakeryLevels,
      },
      {
        id: 'picnic',
        title: 'picnicChapter',
        description: 'picnicChapterHelp',
        emblem: '🧺',
        levels: picnicLevels,
      },
      {
        id: 'penguin-ferry',
        title: 'ferryChapter',
        description: 'ferryChapterHelp',
        emblem: '🐧',
        levels: ferryLevels,
      },
      {
        id: 'flying-carpets',
        title: 'carpetChapter',
        description: 'carpetChapterHelp',
        emblem: '🧶',
        levels: carpetLevels,
      },
    ],
  },
  {
    id: 'everyday',
    title: 'everydayWorld',
    description: 'everydayWorldPreview',
    emblem: '⏰',
    color: '#75510f',
    ground: '#fdefcd',
    chapters: [
      {
        id: 'clock-tower',
        title: 'clockChapter',
        description: 'clockChapterHelp',
        emblem: '🕰️',
        levels: clockLevels,
      },
      {
        id: 'calendar-house',
        title: 'calChapter',
        description: 'calChapterHelp',
        emblem: '🗓️',
        levels: calendarLevels,
      },
      {
        id: 'market',
        title: 'marketChapter',
        description: 'marketChapterHelp',
        emblem: '🛍️',
        levels: marketLevels,
      },
      {
        id: 'scales',
        title: 'scalesChapter',
        description: 'scalesChapterHelp',
        emblem: '⚖️',
        levels: scalesLevels,
      },
      {
        id: 'beaver-bridge',
        title: 'bridgeChapter',
        description: 'bridgeChapterHelp',
        emblem: '🦫',
        levels: bridgeLevels,
      },
      {
        id: 'meadow',
        title: 'meadowChapter',
        description: 'meadowChapterHelp',
        emblem: '🐸',
        levels: meadowLevels,
      },
      {
        id: 'wishing-fair',
        title: 'fairChapter',
        description: 'fairChapterHelp',
        emblem: '🎡',
        levels: fairLevels,
      },
      {
        id: 'growing-farm',
        title: 'farmChapter',
        description: 'farmChapterHelp',
        emblem: '🚜',
        levels: farmLevels,
      },
    ],
  },
  {
    id: 'shapes',
    title: 'shapes',
    description: 'shapesPreview',
    emblem: '💎',
    color: '#65439a',
    ground: '#efe5fb',
    chapters: [
      {
        id: 'pattern-weaver',
        title: 'weaverChapter',
        description: 'weaverChapterHelp',
        emblem: '🧶',
        levels: weaverLevels,
      },
      {
        id: 'glass-workshop',
        title: 'glassChapter',
        description: 'glassChapterHelp',
        emblem: '🪟',
        levels: glassLevels,
      },
      {
        id: 'sleepy-robots',
        title: 'robotsChapter',
        description: 'robotsChapterHelp',
        emblem: '🤖',
        levels: robotsLevels,
      },
      {
        id: 'turtle-land',
        title: 'turtleChapter',
        description: 'turtleChapterHelp',
        emblem: '🐢',
        levels: turtleLevels,
      },
      {
        id: 'dragon-meadows',
        title: 'pastureChapter',
        description: 'pastureChapterHelp',
        emblem: '🌿',
        levels: pastureLevels,
      },
    ],
  },
  {
    id: 'puzzles',
    title: 'puzzlesWorld',
    description: 'puzzlesWorldPreview',
    emblem: '🧩',
    color: '#17616c',
    ground: '#d6f0f1',
    chapters: [
      {
        id: 'caterpillar-jam',
        title: 'jamChapter',
        description: 'jamChapterHelp',
        emblem: '🐛',
        levels: jamLevels,
      },
      {
        id: 'wandering-library',
        title: 'mazeChapter',
        description: 'mazeChapterHelp',
        emblem: '📚',
        levels: mazeLevels,
      },
      {
        id: 'wet-paint',
        title: 'paintChapter',
        description: 'paintChapterHelp',
        emblem: '🖌️',
        levels: paintLevels,
      },
      {
        id: 'dragon-post',
        title: 'postChapter',
        description: 'postChapterHelp',
        emblem: '✉️',
        levels: postLevels,
      },
      {
        id: 'riddle-express',
        title: 'expressChapter',
        description: 'expressChapterHelp',
        emblem: '🚂',
        levels: expressLevels,
      },
      {
        id: 'meerkat-dig',
        title: 'digChapter',
        description: 'digChapterHelp',
        emblem: '🏺',
        levels: digLevels,
      },
    ],
  },
  {
    id: 'memory',
    title: 'memoryWorld',
    description: 'memoryWorldPreview',
    emblem: '🔍',
    color: '#8a4a2a',
    ground: '#fbe9d6',
    chapters: [
      {
        id: 'pack-my-suitcase',
        title: 'suitcaseChapter',
        description: 'suitcaseChapterHelp',
        emblem: '🧳',
        levels: suitcaseLevels,
      },
      {
        id: 'who-is-awake',
        title: 'awakeChapter',
        description: 'awakeChapterHelp',
        emblem: '🦇',
        levels: awakeLevels,
      },
      {
        id: 'butterfly-ball',
        title: 'ballChapter',
        description: 'ballChapterHelp',
        emblem: '🦋',
        levels: ballLevels,
      },
      {
        id: 'picky-monsters',
        title: 'pickyChapter',
        description: 'pickyChapterHelp',
        emblem: '👾',
        levels: pickyLevels,
      },
      {
        id: 'snow-dogs',
        title: 'snowChapter',
        description: 'snowChapterHelp',
        emblem: '🐕',
        levels: snowLevels,
      },
    ],
  },
  {
    id: 'words',
    title: 'wordsWorld',
    description: 'wordsWorldPreview',
    emblem: '🔤',
    color: '#9a2f3f',
    ground: '#fde4e2',
    chapters: [
      {
        id: 'popup-book',
        title: 'popupChapter',
        description: 'popupChapterHelp',
        emblem: '📖',
        levels: popupLevels,
      },
      {
        id: 'ghost-hotel',
        title: 'hotelChapter',
        description: 'hotelChapterHelp',
        emblem: '👻',
        levels: hotelLevels,
      },
      {
        id: 'agent-chameleon',
        title: 'agentChapter',
        description: 'agentChapterHelp',
        emblem: '🦎',
        levels: agentLevels,
      },
    ],
  },
  {
    id: 'discover',
    title: 'discoverWorld',
    description: 'discoverWorldPreview',
    emblem: '🪐',
    color: '#3a43a0',
    ground: '#e2e5fc',
    chapters: [
      {
        id: 'runaway-planets',
        title: 'planetsChapter',
        description: 'planetsChapterHelp',
        emblem: '🪐',
        levels: planetsLevels,
      },
      {
        id: 'around-the-world',
        title: 'globeChapter',
        description: 'globeChapterHelp',
        emblem: '🌍',
        levels: globeLevels,
      },
      {
        id: 'little-wilderness',
        title: 'wildChapter',
        description: 'wildChapterHelp',
        emblem: '🦊',
        levels: wildLevels,
      },
      {
        id: 'xray-clinic',
        title: 'xrayChapter',
        description: 'xrayChapterHelp',
        emblem: '🩻',
        levels: xrayLevels,
      },
      {
        id: 'time-museum',
        title: 'museumChapter',
        description: 'museumChapterHelp',
        emblem: '🦕',
        levels: museumLevels,
      },
    ],
  },
  {
    id: 'inventors',
    title: 'inventorsWorld',
    description: 'inventorsWorldPreview',
    emblem: '💡',
    color: '#525d1c',
    ground: '#edf1cd',
    chapters: [
      {
        id: 'bathtub-harbour',
        title: 'tubChapter',
        description: 'tubChapterHelp',
        emblem: '🛁',
        levels: tubLevels,
      },
      {
        id: 'music-box',
        title: 'cogChapter',
        description: 'cogChapterHelp',
        emblem: '⚙️',
        levels: cogLevels,
      },
      {
        id: 'dark-dollhouse',
        title: 'voltChapter',
        description: 'voltChapterHelp',
        emblem: '💡',
        levels: voltLevels,
      },
      {
        id: 'sunbeam-palace',
        title: 'rayChapter',
        description: 'rayChapterHelp',
        emblem: '🪞',
        levels: rayLevels,
      },
      {
        id: 'nut-machine',
        title: 'nutsChapter',
        description: 'nutsChapterHelp',
        emblem: '🌰',
        levels: nutsLevels,
      },
    ],
  },
  {
    // The class's maths book, lesson by lesson. Last in the catalog so recommendations keep
    // following the games; the hub shows it first.
    id: 'school',
    title: 'schoolWorld',
    description: 'schoolWorldPreview',
    emblem: '📘',
    color: '#2c4a86',
    ground: '#e2e8f5',
    chapters: [
      {
        id: 'zahlenreise-2',
        title: 'zahlenreiseChapter',
        description: 'zahlenreiseChapterHelp',
        emblem: '📘',
        levels: schoolbookLevels,
      },
    ],
  },
];

/** Gives the games hub every game's best points per level as `LEVEL_BESTS`. */
export function provideLevelBests(): Provider {
  return {
    provide: LEVEL_BESTS,
    useFactory: () => [
      inject(CrocodileScores).best,
      inject(LockScores).best,
      inject(PotionScores).best,
      inject(BakeryScores).best,
      inject(DrumScores).best,
      inject(StarScores).best,
      inject(FireworkScores).best,
      inject(GondolaScores).best,
      inject(MeadowScores).best,
      inject(PicnicScores).best,
      inject(GlassScores).best,
      inject(ScalesScores).best,
      inject(MarketScores).best,
      inject(ClockScores).best,
      inject(MineScores).best,
      inject(GardenScores).best,
      inject(BridgeScores).best,
      inject(WeaverScores).best,
      inject(FairScores).best,
      inject(PastureScores).best,
      inject(SuitcaseScores).best,
      inject(TheatreScores).best,
      inject(PostScores).best,
      inject(ExpressScores).best,
      inject(LakeScores).best,
      inject(FerryScores).best,
      inject(CarpetScores).best,
      inject(DiveScores).best,
      inject(TurtleScores).best,
      inject(JamScores).best,
      inject(WashScores).best,
      inject(AwakeScores).best,
      inject(PlanetsScores).best,
      inject(GlobeScores).best,
      inject(RobotsScores).best,
      inject(DigScores).best,
      inject(SnowScores).best,
      inject(NutsScores).best,
      inject(BallScores).best,
      inject(PickyScores).best,
      inject(PopupScores).best,
      inject(XrayScores).best,
      inject(WildScores).best,
      inject(VoltScores).best,
      inject(HotelScores).best,
      inject(PaintScores).best,
      inject(MazeScores).best,
      inject(FarmScores).best,
      inject(AgentScores).best,
      inject(RayScores).best,
      inject(CogScores).best,
      inject(TubScores).best,
      inject(MuseumScores).best,
      inject(CalendarScores).best,
      inject(DuelScores).best,
    ],
  };
}
