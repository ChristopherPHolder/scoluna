import { inject, type Provider } from '@angular/core';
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
import { FerryScores } from './pages/ferry/ferry-scores';
import { LakeScores } from './pages/lake/lake-scores';
import { TheatreScores } from './pages/theatre/theatre-scores';
import { DuelScores } from './pages/dragon-duel/duel-scores';
import { CarpetScores } from './pages/carpet/carpet-scores';
import { DiveScores } from './pages/dive/dive-scores';
import { TurtleScores } from './pages/turtle/turtle-scores';
import { JamScores } from './pages/jam/jam-scores';
import { WashScores } from './pages/wash/wash-scores';
import { AwakeScores } from './pages/awake/awake-scores';
import { PlanetsScores } from './pages/planets/planets-scores';
import { GlobeScores } from './pages/globe/globe-scores';
import { RobotsScores } from './pages/robots/robots-scores';
import { DigScores } from './pages/dig/dig-scores';
import { NutsScores } from './pages/nuts/nuts-scores';
import { BallScores } from './pages/ball/ball-scores';
import { PickyScores } from './pages/picky/picky-scores';
import { PopupScores } from './pages/popup/popup-scores';
import { XrayScores } from './pages/xray/xray-scores';
import { WildScores } from './pages/wild/wild-scores';
import { VoltScores } from './pages/volt/volt-scores';
import { CogScores } from './pages/cogs/cog-scores';
import { TubScores } from './pages/tub/tub-scores';
import { RayScores } from './pages/ray/ray-scores';
import { PaintScores } from './pages/paint/paint-scores';
import { MazeScores } from './pages/maze/maze-scores';
import { AgentScores } from './pages/agent/agent-scores';
import { FarmScores } from './pages/farm/farm-scores';
import { HotelScores } from './pages/hotel/hotel-scores';
import { MuseumScores } from './pages/museum/museum-scores';
import { SnowScores } from './pages/snow/snow-scores';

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
