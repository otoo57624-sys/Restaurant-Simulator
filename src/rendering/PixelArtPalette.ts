/**
 * Indexed multi-tone 16-bit color ramps for warm Thai 2 AM street diner art.
 * Each material provides 4-5 calibrated shades (deep shadow -> mid -> base -> highlight -> rim)
 * with selective dark outlining (sel-out) and midnight atmospheric cohesion.
 */
export const PALETTE = {
  // Deep Sel-Out & Contact Shadows
  outlineInk: '#120d1d',
  outlineWarm: '#2a181c',
  shadowContact: 'rgba(8, 6, 18, 0.52)',
  shadowSoft: 'rgba(12, 10, 26, 0.28)',

  // Sky & Midnight Alley Atmosphere
  skyDeepIndigo: '#080714',
  skyMidnight: '#111028',
  skyDuskPlum: '#2d1c44',

  // Shophouse Plaster & Ceramic Wall Ramps
  wallCreamDark: '#9e8f77',
  wallCreamMid: '#bfb097',
  wallCreamBase: '#d8ccb4',
  wallCreamLight: '#ebe2cf',
  wallTileDeep: '#183630',
  wallTileMid: '#244d44',
  wallTileBase: '#31665a',
  wallTileLight: '#478576',
  wallTileSpec: '#72b0a0',

  // Brushed Stainless Steel Ramp (5 shades)
  steelDeep: '#2e3542',
  steelShadow: '#495466',
  steelBase: '#728094',
  steelLight: '#9eabbf',
  steelSpec: '#d5e0ed',

  // Wood & Cabinetry Ramp (5 shades)
  woodDeep: '#26140c',
  woodShadow: '#422518',
  woodBase: '#693c26',
  woodLight: '#915838',
  woodSpec: '#ba7c50',

  // Kitchen & Dining Floor Ramps
  kitchenTileA: '#232836',
  kitchenTileB: '#1d212e',
  kitchenTileHighlight: '#2e3446',
  kitchenTileGrout: '#131620',

  diningTerracottaDark: '#6b3626',
  diningTerracottaBase: '#8c4935',
  diningTerracottaLight: '#a65e46',
  diningCreamDark: '#9c8062',
  diningCreamBase: '#c2a37e',
  diningCreamLight: '#d9be9b',

  // Sidewalk, Curb & Wet Asphalt
  sidewalkDark: '#363847',
  sidewalkBase: '#4c4e61',
  sidewalkLight: '#65687d',
  sidewalkSpec: '#7f8399',
  curbRed: '#b8353a',
  curbRedLight: '#db4b50',
  curbWhite: '#d4cfc4',
  curbWhiteShadow: '#9e998e',
  asphaltDeep: '#0e1018',
  asphaltBase: '#161824',
  asphaltCrack: '#0a0b12',
  asphaltGravel: '#212436',
  roadStripeYellow: '#d9a438',
  puddleBase: '#141b30',

  // Thai Plastic Stools (Red & Blue 4-shade ramps)
  stoolRedDeep: '#6b1d23',
  stoolRedBase: '#b03036',
  stoolRedLight: '#d94848',
  stoolRedSpec: '#f27972',
  stoolBlueDeep: '#1a3859',
  stoolBlueBase: '#295787',
  stoolBlueLight: '#3c77b0',
  stoolBlueSpec: '#67a4db',

  // Lighting & Neon
  tungstenCore: '#fff7d6',
  tungstenWarm: '#ffc259',
  tungstenAmber: '#e87e24',
  neonMagenta: '#ff3b8b',
  neonMagentaBright: '#ff8cc0',
  neonCyan: '#35e8ff',
  neonCyanBright: '#baf8ff',
  burnerBlue: '#38bdf8',
  burnerBlueCore: '#bae6fd',
  wokFlameOrange: '#ff7b29',
  wokFlameYellow: '#ffe066',

  // Food, Herbs, Drinks & Props
  crispyPorkDark: '#753315',
  crispyPorkMid: '#b55c22',
  crispyPorkCrust: '#e08d38',
  crispyPorkCrackling: '#f7c86d',
  chickenSkin: '#f2d08a',
  chickenShadow: '#c79e54',
  herbDeep: '#1e5c2c',
  herbBase: '#378c43',
  herbLight: '#66bd64',
  chiliRed: '#e02d36',
  chiliHighlight: '#ff7070',
  eggShell: '#d99e73',
  eggCarton: '#9c836a',
  thaiTeaDeep: '#a64117',
  thaiTeaBase: '#e86a24',
  thaiTeaLight: '#ff9c4d',
  oliangDark: '#1c110d',
  oliangMid: '#382219',
  redSoda: '#e02d53',
  greenSoda: '#32b868',
  plateWhite: '#ebe6dc',
  plateShadow: '#bfb6a8',

  // Chef 24x32 Sprite Ramps
  skinDeep: '#9e6240',
  skinShadow: '#c48358',
  skinBase: '#e6ac7e',
  skinLight: '#f7cca6',
  hairDeep: '#14101c',
  hairBase: '#241d30',
  hairHighlight: '#3d3352',
  headbandDeep: '#851f27',
  headbandBase: '#c7343c',
  headbandLight: '#eb595e',
  teeDeep: '#1b1d29',
  teeBase: '#2b2f40',
  teeLight: '#3f455c',
  apronDeep: '#b8b2a6',
  apronShadow: '#d6d0c4',
  apronBase: '#ebe6dc',
  apronSpec: '#faf8f2',
  towelStripe: '#3a6ea5',
  pantsDeep: '#12131c',
  pantsBase: '#1f2230',
  shoeDark: '#0b0c12',
  shoeTrim: '#d4cfc4',

  // Traffic & Street Life
  taxiGreenDark: '#196638',
  taxiGreenBase: '#289652',
  taxiGreenLight: '#42bf6f',
  taxiPinkDark: '#9e2660',
  taxiPinkBase: '#e0418a',
  taxiPinkLight: '#ff7bb8',
  taxiYellowBase: '#eab308',
  taxiYellowLight: '#fde047',
  motoRedBase: '#c73838',
  motoBlueBase: '#3366ba',
  headlightWarm: '#fef3a6',
  taillightRed: '#ef4444',
  catOrangeDark: '#9e5120',
  catOrangeBase: '#d97b34',
  catOrangeLight: '#f2a85e',
  catCream: '#fae5c8',

  // Interactive Highlight
  highlightAmber: '#fbbf24',
  highlightCream: '#fef3c7',
} as const;
