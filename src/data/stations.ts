export type TableStationId = 'table_1' | 'table_2' | 'table_3';

export type StationId =
  | 'wok'
  | 'boiler'
  | 'drink'
  | 'fridge'
  | 'prep'
  | 'pass'
  | TableStationId
  | 'door_sign';

export interface RectBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface StationDefinition {
  readonly id: StationId;
  readonly bounds: RectBounds;
  readonly interactBounds: RectBounds;
  readonly solid: boolean;
  readonly category: 'kitchen' | 'service' | 'dining' | 'entrance';
}

export const WORLD_WIDTH = 480;
export const WORLD_HEIGHT = 304;
export const TILE_SIZE = 16;

// Walkable interior bounds (inside the shophouse walls, plus doorway step)
export const WALKABLE_BOUNDS: RectBounds = {
  x: 24,
  y: 66,
  width: 432,
  height: 158,
};

// Solid obstacles inside the diner (walls, counters, appliances, tables)
export const WORLD_COLLIDERS: readonly RectBounds[] = [
  // Back wall appliance counter strip (Fridge, Prep, Boiler, Wok)
  { x: 24, y: 48, width: 432, height: 34 },
  // Left kitchen service pass counter (with walkway gap at x: 24..72 and x: 212..268)
  { x: 76, y: 124, width: 132, height: 22 },
  // Right drink & pass counter
  { x: 272, y: 124, width: 156, height: 22 },
  // 3 Wooden dining tables
  { x: 64, y: 168, width: 52, height: 30 },
  { x: 196, y: 168, width: 52, height: 30 },
  { x: 328, y: 168, width: 52, height: 30 },
  // Front wall segments leaving storefront doorway open at x: 214..266
  { x: 24, y: 218, width: 186, height: 14 },
  { x: 270, y: 218, width: 186, height: 14 },
];

export const STATIONS: readonly StationDefinition[] = [
  {
    id: 'fridge',
    bounds: { x: 36, y: 46, width: 44, height: 36 },
    interactBounds: { x: 30, y: 46, width: 56, height: 52 },
    solid: true,
    category: 'kitchen',
  },
  {
    id: 'prep',
    bounds: { x: 108, y: 52, width: 88, height: 30 },
    interactBounds: { x: 102, y: 52, width: 100, height: 46 },
    solid: true,
    category: 'kitchen',
  },
  {
    id: 'boiler',
    bounds: { x: 224, y: 50, width: 72, height: 32 },
    interactBounds: { x: 218, y: 50, width: 84, height: 48 },
    solid: true,
    category: 'kitchen',
  },
  {
    id: 'wok',
    bounds: { x: 324, y: 48, width: 92, height: 34 },
    interactBounds: { x: 318, y: 48, width: 104, height: 50 },
    solid: true,
    category: 'kitchen',
  },
  {
    id: 'pass',
    bounds: { x: 76, y: 124, width: 132, height: 22 },
    interactBounds: { x: 72, y: 112, width: 140, height: 46 },
    solid: true,
    category: 'service',
  },
  {
    id: 'drink',
    bounds: { x: 272, y: 124, width: 156, height: 22 },
    interactBounds: { x: 268, y: 112, width: 164, height: 46 },
    solid: true,
    category: 'service',
  },
  {
    id: 'table_1',
    bounds: { x: 64, y: 168, width: 52, height: 30 },
    interactBounds: { x: 52, y: 156, width: 76, height: 54 },
    solid: true,
    category: 'dining',
  },
  {
    id: 'table_2',
    bounds: { x: 196, y: 168, width: 52, height: 30 },
    interactBounds: { x: 184, y: 156, width: 76, height: 54 },
    solid: true,
    category: 'dining',
  },
  {
    id: 'table_3',
    bounds: { x: 328, y: 168, width: 52, height: 30 },
    interactBounds: { x: 316, y: 156, width: 76, height: 54 },
    solid: true,
    category: 'dining',
  },
  {
    id: 'door_sign',
    bounds: { x: 214, y: 210, width: 52, height: 22 },
    interactBounds: { x: 204, y: 196, width: 72, height: 40 },
    solid: false,
    category: 'entrance',
  },
];
