import { World } from './core/catalog';
import { ferryLevels } from './pages/ferry/ferry-cards';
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
import { diveLevels } from './pages/dive/dive-cards';
import { turtleLevels } from './pages/turtle/turtle-cards';
import { jamLevels } from './pages/jam/jam-cards';
import { washLevels } from './pages/wash/wash-levels';
import { awakeLevels } from './pages/awake/awake-levels';
import { planetsLevels } from './pages/planets/planets-cards';
import { globeLevels } from './pages/globe/globe-levels';
import { robotsLevels } from './pages/robots/robots-cards';
import { digLevels } from './pages/dig/dig-cards';
import { nutsLevels } from './pages/nuts/nuts-cards';
import { ballLevels } from './pages/ball/ball-cards';
import { pickyLevels } from './pages/picky/picky-cards';
import { popupLevels } from './pages/popup/popup-levels';
import { xrayLevels } from './pages/xray/xray-levels';
import { wildLevels } from './pages/wild/wild-cards';
import { voltLevels } from './pages/volt/volt-levels';
import { cogLevels } from './pages/cogs/cog-levels';
import { tubLevels } from './pages/tub/tub-levels';
import { rayLevels } from './pages/ray/ray-cards';
import { paintLevels } from './pages/paint/paint-levels';
import { mazeLevels } from './pages/maze/maze-levels';
import { agentLevels } from './pages/agent/agent-levels';
import { farmLevels } from './pages/farm/farm-cards';
import { hotelLevels } from './pages/hotel/hotel-levels';
import { museumLevels } from './pages/museum/museum-levels';
import { snowLevels } from './pages/snow/snow-cards';
import { lakeLevels } from './pages/lake/lake-levels';
import { theatreLevels } from './pages/theatre/theatre-levels';
import { marketLevels } from './pages/market/market-cards';
import { clockLevels } from './pages/clock/clock-cards';
import { schoolbookLevels } from './core/schoolbook/schoolbook';

/**
 * The composition root of the content: every world, chapter and level, assembled from the level
 * lists each game owns. `app.config.ts` provides it as `WORLD_CATALOG`. The Worker reads it too
 * (`src/worker/assistant`), so it stays free of components and services; every game's best points
 * are in `game-bests.ts`.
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
