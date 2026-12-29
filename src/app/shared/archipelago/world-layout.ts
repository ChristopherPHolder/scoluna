import { hashOf, type Island } from './island';
import type { MapBounds } from './map-view';

/** The places of one world, in the order they are listed everywhere else. */
export interface WorldPlaces {
  readonly id: string;
  readonly places: readonly string[];
}

/** The sea round one world's islands: an ellipse, and where the board with its name stands. */
export interface Region {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  readonly sign: { readonly x: number; readonly z: number };
}

/** Open water from the far end of the map to the near one, for whoever sails there. */
export interface Lane {
  readonly x: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface WorldMapLayout {
  /** The island of every place, world by world. */
  readonly islands: readonly Island[];
  readonly regions: readonly Region[];
  /** The open water between the columns of worlds. */
  readonly lanes: readonly Lane[];
}

const COLUMN = 11.9;
const ROW = 11.4;
const JITTER = 0.6;
export const ISLAND_RX = 4.5;
export const ISLAND_RZ = 3.7;
/** At most so many islands stand side by side in a world: as many as an upright phone shows. */
const ABREAST = 3;
/** Full rows are moved sideways in turn, so islands lie in the gaps of the row behind. */
const STAGGER = 1.5;
/** Worlds stand in three columns with open water between them. */
const WORLD_COLUMN = ABREAST * COLUMN + 8;
/** Extra water between a world and the next one in front of it: room for the board. */
const WORLD_GAP = 7.2;
/** The first world stands in the middle, where the map opens; the next ones fill the sides. */
const COLUMNS = [0, -1, 1];
/** The board stands this far behind the islands of its world. */
const SIGN = 7.4;

/** How many islands stand in each row of a world: as even as can be, the fuller rows behind. */
function rowsOf(count: number): readonly number[] {
  const rows = Math.ceil(count / ABREAST);
  return Array.from({ length: rows }, (_, row) => Math.ceil((count - row) / rows));
}

/**
 * The archipelago: every world's islands lie together, the worlds in three columns, each new one
 * in the column that is shortest so far. It follows from the catalog alone, so a new game or a
 * new world finds its place by itself.
 */
export function worldMap(worlds: readonly WorldPlaces[]): WorldMapLayout {
  const depth = COLUMNS.map(() => 0);
  const islands: Island[] = [];
  const regions: Region[] = [];
  for (const { id, places } of worlds) {
    if (!places.length) continue;
    const column = depth.indexOf(Math.min(...depth));
    const x = COLUMNS[column]! * WORLD_COLUMN;
    const top = depth[column]!;
    const rows = rowsOf(places.length);
    let next = 0;
    rows.forEach((count, row) => {
      const shift = count === ABREAST && rows.length > 1 ? (row % 2 ? STAGGER : -STAGGER) : 0;
      for (let at = 0; at < count; at++) {
        const seed = hashOf(places[next++]!);
        islands.push({
          x: x + (at - (count - 1) / 2) * COLUMN + shift + JITTER * Math.sin(seed),
          z: top + row * ROW + JITTER * Math.cos(seed * 2),
          rx: ISLAND_RX,
          rz: ISLAND_RZ,
          seed,
        });
      }
    });
    const deep = (rows.length - 1) * ROW;
    regions.push({
      id,
      x,
      z: top + deep / 2,
      rx: ((Math.max(...rows) - 1) / 2) * COLUMN + ISLAND_RX + 2.5,
      rz: deep / 2 + ISLAND_RZ + 3,
      sign: { x, z: top - SIGN },
    });
    depth[column] = top + rows.length * ROW + WORLD_GAP;
  }
  const { minZ, maxZ } = boundsOf(islands);
  const lanes = [-1, 1].map((side) => ({ x: (side * WORLD_COLUMN) / 2, minZ, maxZ }));
  return { islands, regions, lanes };
}

/** The camera may look at anything from the outermost islands inwards. */
export function boundsOf(islands: readonly Island[], margin = 1): MapBounds {
  const xs = islands.map((island) => island.x);
  const zs = islands.map((island) => island.z);
  return {
    minX: Math.min(...xs) - margin,
    maxX: Math.max(...xs) + margin,
    minZ: Math.min(...zs) - margin,
    maxZ: Math.max(...zs) + margin,
  };
}
