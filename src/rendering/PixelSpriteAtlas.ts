import { RecipeId } from '../data/recipes';
import { PALETTE } from './PixelArtPalette';

export type PixelColorMap = Record<string, string>;

/**
 * Creates a crisp offscreen pixel buffer canvas with imageSmoothingEnabled = false.
 */
export function createOffscreenCanvas(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
  }
  return canvas;
}

/**
 * Renders a character-indexed pixel matrix onto an offscreen canvas.
 * '.' or ' ' represents transparent pixels.
 */
export function bakePixelMatrix(
  rows: readonly string[],
  colors: PixelColorMap,
): HTMLCanvasElement {
  const height = rows.length;
  const width = rows[0]?.length ?? 1;
  return createOffscreenCanvas(width, height, (ctx) => {
    for (let y = 0; y < height; y += 1) {
      const row = rows[y];
      if (!row) {
        continue;
      }
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x];
        if (!ch || ch === '.' || ch === ' ') {
          continue;
        }
        const color = colors[ch];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/**
 * Baked 16-bit offscreen sprite atlas for all Thai 2 AM street diner props,
 * tiles, furniture, glass display cabinet, vehicles, and alley cat.
 */
export class PixelSpriteAtlas {
  public readonly kitchenFloorTile: HTMLCanvasElement;
  public readonly diningFloorTile: HTMLCanvasElement;
  public readonly backWallSegment: HTMLCanvasElement;
  public readonly sidewalkTile: HTMLCanvasElement;

  public readonly fridgeSprite: HTMLCanvasElement;
  public readonly prepCounterSprite: HTMLCanvasElement;
  public readonly soupBoilerSprite: HTMLCanvasElement;
  public readonly wokStoveSprite: HTMLCanvasElement;
  public readonly glassCabinetPassSprite: HTMLCanvasElement;
  public readonly drinkCounterSprite: HTMLCanvasElement;

  public readonly foldingTableSprite: HTMLCanvasElement;
  public readonly redStoolSprite: HTMLCanvasElement;
  public readonly blueStoolSprite: HTMLCanvasElement;
  public readonly pottedFernSprite: HTMLCanvasElement;
  public readonly alleyCatFrames: readonly [HTMLCanvasElement, HTMLCanvasElement];

  public readonly motorbikeRightSprite: HTMLCanvasElement;
  public readonly motorbikeLeftSprite: HTMLCanvasElement;
  public readonly taxiGreenRightSprite: HTMLCanvasElement;
  public readonly taxiGreenLeftSprite: HTMLCanvasElement;
  public readonly taxiPinkRightSprite: HTMLCanvasElement;
  public readonly taxiPinkLeftSprite: HTMLCanvasElement;

  public readonly prepTraySprite: HTMLCanvasElement;
  public readonly dishSprites: Record<RecipeId, HTMLCanvasElement>;

  constructor() {
    this.kitchenFloorTile = this.bakeKitchenTile();
    this.diningFloorTile = this.bakeDiningTile();
    this.backWallSegment = this.bakeBackWallSegment();
    this.sidewalkTile = this.bakeSidewalkTile();

    this.fridgeSprite = this.bakeFridge();
    this.prepCounterSprite = this.bakePrepCounter();
    this.soupBoilerSprite = this.bakeSoupBoiler();
    this.wokStoveSprite = this.bakeWokStove();
    this.glassCabinetPassSprite = this.bakeGlassCabinetPass();
    this.drinkCounterSprite = this.bakeDrinkCounter();

    this.foldingTableSprite = this.bakeFoldingTable();
    this.redStoolSprite = this.bakePlasticStool('red');
    this.blueStoolSprite = this.bakePlasticStool('blue');
    this.pottedFernSprite = this.bakePottedFern();
    this.alleyCatFrames = [this.bakeAlleyCat(false), this.bakeAlleyCat(true)];

    this.motorbikeRightSprite = this.bakeMotorbike(1, PALETTE.motoRedBase);
    this.motorbikeLeftSprite = this.bakeMotorbike(-1, PALETTE.motoBlueBase);
    this.taxiGreenRightSprite = this.bakeTaxi(1, 'green');
    this.taxiGreenLeftSprite = this.bakeTaxi(-1, 'green');
    this.taxiPinkRightSprite = this.bakeTaxi(1, 'pink');
    this.taxiPinkLeftSprite = this.bakeTaxi(-1, 'pink');

    this.prepTraySprite = this.bakePrepTray();
    this.dishSprites = {
      pad_kra_pao: this.bakeDish('pad_kra_pao'),
      thai_fried_rice: this.bakeDish('thai_fried_rice'),
      thai_omelette: this.bakeDish('thai_omelette'),
      tom_yum_mama: this.bakeDish('tom_yum_mama'),
      thai_iced_tea: this.bakeDish('thai_iced_tea'),
      thai_iced_coffee: this.bakeDish('thai_iced_coffee'),
    };
  }

  private bakeKitchenTile(): HTMLCanvasElement {
    return createOffscreenCanvas(32, 32, (ctx) => {
      for (let ty = 0; ty < 2; ty += 1) {
        for (let tx = 0; tx < 2; tx += 1) {
          const ox = tx * 16;
          const oy = ty * 16;
          const alt = (tx + ty) % 2 === 0;
          px(ctx, ox, oy, 16, 16, alt ? PALETTE.kitchenTileA : PALETTE.kitchenTileB);
          // Grout lines & subtle 1px bevel + checkerboard speckle
          px(ctx, ox, oy, 16, 1, PALETTE.kitchenTileGrout);
          px(ctx, ox, oy, 1, 16, PALETTE.kitchenTileGrout);
          px(ctx, ox + 1, oy + 1, 14, 1, PALETTE.kitchenTileHighlight);
          px(ctx, ox + 4, oy + 5, 1, 1, PALETTE.kitchenTileHighlight);
          px(ctx, ox + 11, oy + 11, 1, 1, PALETTE.kitchenTileGrout);
          px(ctx, ox + 7, oy + 9, 1, 1, PALETTE.kitchenTileHighlight);
        }
      }
    });
  }

  private bakeDiningTile(): HTMLCanvasElement {
    return createOffscreenCanvas(32, 32, (ctx) => {
      for (let ty = 0; ty < 2; ty += 1) {
        for (let tx = 0; tx < 2; tx += 1) {
          const ox = tx * 16;
          const oy = ty * 16;
          const isTerracotta = (tx + ty) % 2 === 0;
          const base = isTerracotta ? PALETTE.diningTerracottaBase : PALETTE.diningCreamBase;
          const light = isTerracotta ? PALETTE.diningTerracottaLight : PALETTE.diningCreamLight;
          const dark = isTerracotta ? PALETTE.diningTerracottaDark : PALETTE.diningCreamDark;

          px(ctx, ox, oy, 16, 16, base);
          // Top-left bevel highlight & bottom-right wear shadow
          px(ctx, ox + 1, oy + 1, 14, 1, light);
          px(ctx, ox + 1, oy + 1, 1, 14, light);
          px(ctx, ox, oy + 15, 16, 1, dark);
          px(ctx, ox + 15, oy, 1, 16, dark);
          // Dithered floor patina speckles
          for (let i = 3; i < 14; i += 4) {
            px(ctx, ox + i, oy + ((i * 3) % 12) + 2, 1, 1, dark);
            px(ctx, ox + ((i + 2) % 13) + 1, oy + i, 1, 1, light);
          }
        }
      }
    });
  }

  private bakeBackWallSegment(): HTMLCanvasElement {
    return createOffscreenCanvas(432, 38, (ctx) => {
      // Upper aged cream plaster with multi-tone mottling & ceiling trim
      px(ctx, 0, 0, 432, 22, PALETTE.wallCreamBase);
      px(ctx, 0, 0, 432, 2, PALETTE.woodDeep);
      px(ctx, 0, 2, 432, 2, PALETTE.wallCreamDark);
      px(ctx, 0, 20, 432, 2, PALETTE.wallCreamLight);

      // Subtle plaster texture & grease patina over stove side (x: 280..410)
      for (let x = 4; x < 428; x += 6) {
        const yOff = (x * 7) % 13;
        px(ctx, x, 5 + yOff, 2, 1, PALETTE.wallCreamMid);
        if (x > 290 && x < 400) {
          px(ctx, x + 2, 6 + ((x * 3) % 11), 3, 2, PALETTE.wallCreamDark);
        }
      }

      // Lower glazed mint-green ceramic wainscot tiles with dark grout & specular rims
      px(ctx, 0, 22, 432, 16, PALETTE.wallTileDeep);
      for (let ty = 0; ty < 2; ty += 1) {
        for (let tx = 0; tx < 36; tx += 1) {
          const x = tx * 12 + 1;
          const y = 23 + ty * 7;
          px(ctx, x, y, 10, 6, PALETTE.wallTileBase);
          px(ctx, x, y, 10, 1, PALETTE.wallTileLight);
          px(ctx, x, y, 1, 6, PALETTE.wallTileLight);
          px(ctx, x + 9, y + 1, 1, 5, PALETTE.wallTileMid);
          px(ctx, x + 1, y + 5, 9, 1, PALETTE.wallTileMid);
          if ((tx + ty) % 5 === 0) {
            px(ctx, x + 2, y + 1, 2, 1, PALETTE.wallTileSpec);
          }
        }
      }

      // Stainless steel backsplash behind boiler & wok (x: 196..396)
      px(ctx, 196, 8, 200, 26, PALETTE.steelDeep);
      px(ctx, 197, 9, 198, 24, PALETTE.steelShadow);
      for (let x = 200; x < 392; x += 18) {
        px(ctx, x, 10, 12, 22, PALETTE.steelBase);
        px(ctx, x + 2, 11, 2, 20, PALETTE.steelLight);
      }
      // Rivets along top steel rail
      for (let x = 202; x < 394; x += 24) {
        px(ctx, x, 10, 2, 2, PALETTE.steelSpec);
      }

      // Wooden Thai Menu Board (x: 78..172)
      px(ctx, 78, 3, 94, 18, PALETTE.woodDeep);
      px(ctx, 79, 4, 92, 16, PALETTE.woodBase);
      px(ctx, 81, 6, 88, 12, '#1a202c');
      px(ctx, 81, 6, 88, 1, '#0f131a');
      // Painted Thai dish lines + price dots
      for (let row = 0; row < 3; row += 1) {
        const ry = 8 + row * 3;
        px(ctx, 84, ry, 24 + (row % 2) * 8, 1, PALETTE.tungstenCore);
        px(ctx, 118, ry, 6, 1, PALETTE.tungstenAmber);
        px(ctx, 130, ry, 22 + ((row + 1) % 2) * 6, 1, '#bae6fd');
        px(ctx, 160, ry, 5, 1, PALETTE.tungstenAmber);
      }

      // Red-and-Gold Thai Wall Calendar (x: 42..58)
      px(ctx, 42, 4, 15, 16, PALETTE.outlineInk);
      px(ctx, 43, 5, 13, 6, PALETTE.curbRed);
      px(ctx, 45, 6, 9, 3, PALETTE.tungstenWarm); // gold foil emblem
      px(ctx, 43, 11, 13, 8, PALETTE.curbWhite);
      px(ctx, 45, 13, 9, 2, PALETTE.outlineWarm);
      px(ctx, 46, 16, 7, 2, PALETTE.curbRed);

      // Small Wooden Shrine Shelf + Waving Lucky Cat (Nang Kwak) + Red LED (x: 12..34)
      px(ctx, 12, 15, 22, 3, PALETTE.woodDeep);
      px(ctx, 12, 15, 22, 1, PALETTE.woodLight);
      // Lucky cat figure
      px(ctx, 16, 7, 7, 8, PALETTE.outlineInk);
      px(ctx, 17, 8, 5, 6, PALETTE.tungstenWarm);
      px(ctx, 18, 9, 3, 2, PALETTE.apronSpec);
      px(ctx, 21, 7, 2, 3, PALETTE.curbRed); // raised beckoning arm
      // Glowing red shrine/incense LED
      px(ctx, 27, 10, 4, 5, PALETTE.woodShadow);
      px(ctx, 28, 8, 2, 2, PALETTE.chiliRed);
      px(ctx, 28, 7, 1, 1, PALETTE.tungstenCore);

      // Wall Clock (x: 179..192)
      px(ctx, 178, 5, 13, 13, PALETTE.outlineInk);
      px(ctx, 179, 6, 11, 11, PALETTE.woodBase);
      px(ctx, 180, 7, 9, 9, PALETTE.apronSpec);
      px(ctx, 184, 9, 1, 3, PALETTE.outlineInk);
      px(ctx, 184, 11, 3, 1, PALETTE.curbRed);

      // Hanging Cleaver, Skimmer & Colander on Steel Hooks (x: 204..274)
      for (let i = 0; i < 4; i += 1) {
        const hx = 208 + i * 16;
        px(ctx, hx, 10, 2, 2, PALETTE.steelSpec);
        px(ctx, hx, 12, 1, 8, PALETTE.steelLight);
        if (i === 0) {
          // Cleaver
          px(ctx, hx - 2, 16, 6, 9, PALETTE.steelSpec);
          px(ctx, hx - 2, 16, 6, 1, PALETTE.steelBase);
          px(ctx, hx - 1, 12, 3, 4, PALETTE.woodLight);
        } else if (i === 2) {
          // Mesh colander
          px(ctx, hx - 4, 18, 9, 7, PALETTE.steelDeep);
          px(ctx, hx - 3, 19, 7, 5, PALETTE.steelBase);
          px(ctx, hx - 2, 20, 2, 2, PALETTE.steelDeep);
          px(ctx, hx + 1, 20, 2, 2, PALETTE.steelDeep);
        } else {
          // Ladle / Turner
          px(ctx, hx - 2, 19, 5, 5, PALETTE.steelSpec);
          px(ctx, hx - 1, 20, 3, 3, PALETTE.steelShadow);
        }
      }

      // Stainless Exhaust Hood over Wok Stove (x: 298..396)
      px(ctx, 298, 0, 98, 15, PALETTE.outlineInk);
      px(ctx, 299, 0, 96, 13, PALETTE.steelShadow);
      px(ctx, 300, 1, 94, 4, PALETTE.steelBase);
      px(ctx, 300, 10, 94, 3, PALETTE.steelLight);
      // Baffle grease filters
      for (let gx = 304; gx < 390; gx += 14) {
        px(ctx, gx, 4, 11, 6, PALETTE.steelDeep);
        px(ctx, gx + 1, 5, 9, 1, PALETTE.steelBase);
        px(ctx, gx + 1, 7, 9, 1, PALETTE.steelBase);
      }
    });
  }

  private bakeSidewalkTile(): HTMLCanvasElement {
    return createOffscreenCanvas(48, 22, (ctx) => {
      // Concrete sidewalk pavers
      px(ctx, 0, 0, 48, 18, PALETTE.sidewalkBase);
      for (let x = 0; x < 48; x += 24) {
        px(ctx, x, 0, 24, 1, PALETTE.sidewalkLight);
        px(ctx, x, 0, 1, 18, PALETTE.sidewalkDark);
        px(ctx, x + 1, 17, 23, 1, PALETTE.sidewalkDark);
      }
      // Subtle weathered cracks & grit
      px(ctx, 6, 5, 5, 1, PALETTE.sidewalkDark);
      px(ctx, 10, 6, 3, 1, PALETTE.sidewalkDark);
      px(ctx, 31, 11, 6, 1, PALETTE.sidewalkDark);
      px(ctx, 18, 4, 1, 1, PALETTE.sidewalkSpec);
      px(ctx, 40, 13, 1, 1, PALETTE.sidewalkSpec);

      // Iconic Thai Red-and-White Painted Street Curb (ฟุตบาทขาวแดง)
      for (let x = 0; x < 48; x += 24) {
        px(ctx, x, 18, 12, 4, PALETTE.curbRed);
        px(ctx, x, 18, 12, 1, PALETTE.curbRedLight);
        px(ctx, x + 12, 18, 12, 4, PALETTE.curbWhite);
        px(ctx, x + 12, 21, 12, 1, PALETTE.curbWhiteShadow);
      }
    });
  }

  private bakeFridge(): HTMLCanvasElement {
    return createOffscreenCanvas(46, 44, (ctx) => {
      // Contact shadow + sel-out shell
      px(ctx, 1, 41, 44, 3, PALETTE.shadowContact);
      px(ctx, 0, 0, 46, 42, PALETTE.outlineInk);
      px(ctx, 1, 1, 44, 40, PALETTE.steelBase);
      px(ctx, 2, 2, 42, 3, PALETTE.steelSpec);
      px(ctx, 2, 34, 42, 6, PALETTE.steelShadow);

      // Compressor grille louvers at bottom
      for (let x = 6; x < 40; x += 4) {
        px(ctx, x, 36, 2, 3, PALETTE.steelDeep);
      }

      // Cool backlit glass display window
      px(ctx, 4, 6, 38, 26, PALETTE.outlineInk);
      px(ctx, 5, 7, 36, 24, '#132a3a');
      px(ctx, 6, 8, 2, 22, '#7dd3fc'); // interior LED tube

      // Shelf 1: Fresh greens & egg carton
      px(ctx, 6, 16, 34, 1, PALETTE.steelLight);
      px(ctx, 9, 10, 9, 6, PALETTE.herbDeep);
      px(ctx, 10, 11, 7, 4, PALETTE.herbBase);
      px(ctx, 11, 10, 4, 2, PALETTE.herbLight);
      px(ctx, 20, 11, 7, 5, PALETTE.eggCarton);
      px(ctx, 21, 10, 2, 2, PALETTE.eggShell);
      px(ctx, 24, 10, 2, 2, PALETTE.eggShell);
      px(ctx, 30, 10, 8, 6, PALETTE.plateWhite);

      // Shelf 2: Bottles & sauces
      px(ctx, 6, 28, 34, 1, PALETTE.steelLight);
      px(ctx, 10, 20, 4, 8, PALETTE.redSoda);
      px(ctx, 11, 19, 2, 1, PALETTE.apronSpec);
      px(ctx, 16, 20, 4, 8, PALETTE.thaiTeaBase);
      px(ctx, 22, 20, 4, 8, PALETTE.greenSoda);
      px(ctx, 28, 21, 5, 7, PALETTE.woodLight);
      px(ctx, 35, 22, 4, 6, PALETTE.plateShadow);

      // Diagonal glass specular streaks
      for (let i = 0; i < 12; i += 1) {
        px(ctx, 12 + i, 8 + i * 2, 2, 2, 'rgba(186, 230, 253, 0.25)');
        px(ctx, 26 + Math.floor(i * 0.7), 8 + i, 1, 2, 'rgba(255, 255, 255, 0.22)');
      }
      // Door handle
      px(ctx, 39, 14, 2, 10, PALETTE.steelSpec);
    });
  }

  private bakePrepCounter(): HTMLCanvasElement {
    return createOffscreenCanvas(90, 34, (ctx) => {
      px(ctx, 1, 31, 88, 3, PALETTE.shadowContact);
      px(ctx, 0, 0, 90, 32, PALETTE.outlineInk);
      // Stainless prep top & lower cabinet doors
      px(ctx, 1, 1, 88, 19, PALETTE.steelBase);
      px(ctx, 1, 1, 88, 3, PALETTE.steelSpec);
      px(ctx, 2, 4, 86, 14, PALETTE.steelLight);
      px(ctx, 1, 20, 88, 11, PALETTE.steelShadow);
      px(ctx, 4, 22, 38, 7, PALETTE.steelDeep);
      px(ctx, 48, 22, 38, 7, PALETTE.steelDeep);
      px(ctx, 38, 24, 2, 3, PALETTE.steelSpec);
      px(ctx, 50, 24, 2, 3, PALETTE.steelSpec);

      // Thick wood butcher block (x: 6..34)
      px(ctx, 6, 4, 28, 13, PALETTE.woodDeep);
      px(ctx, 7, 5, 26, 10, PALETTE.woodLight);
      px(ctx, 7, 5, 26, 2, PALETTE.woodSpec);
      // Cleaver resting on board
      px(ctx, 19, 7, 11, 5, PALETTE.steelSpec);
      px(ctx, 19, 11, 11, 1, PALETTE.steelBase);
      px(ctx, 14, 9, 5, 2, PALETTE.woodShadow);
      // Chopped chili & garlic bits
      px(ctx, 9, 8, 2, 2, PALETTE.chiliRed);
      px(ctx, 12, 12, 2, 1, PALETTE.apronSpec);

      // Granite Mortar & Pestle (ครกหิน) (x: 39..54)
      px(ctx, 40, 5, 13, 12, PALETTE.outlineInk);
      px(ctx, 41, 6, 11, 10, PALETTE.steelShadow);
      px(ctx, 42, 7, 9, 4, PALETTE.steelDeep);
      px(ctx, 43, 8, 7, 2, PALETTE.chiliRed); // crushed chili paste inside
      px(ctx, 49, 3, 3, 6, PALETTE.steelLight); // pestle sticking out

      // Stainless Ingredient Trays: Holy Basil, Bird's-eye Chilies & Minced Pork
      px(ctx, 57, 5, 13, 11, PALETTE.steelDeep);
      px(ctx, 58, 6, 11, 9, PALETTE.herbDeep);
      px(ctx, 59, 6, 8, 7, PALETTE.herbBase);
      px(ctx, 61, 7, 4, 3, PALETTE.herbLight);

      px(ctx, 72, 5, 13, 11, PALETTE.steelDeep);
      px(ctx, 73, 6, 11, 9, PALETTE.crispyPorkDark);
      px(ctx, 74, 7, 9, 6, PALETTE.chiliRed);
      px(ctx, 76, 8, 3, 2, PALETTE.chiliHighlight);
    });
  }

  private bakeSoupBoiler(): HTMLCanvasElement {
    return createOffscreenCanvas(74, 34, (ctx) => {
      px(ctx, 1, 31, 72, 3, PALETTE.shadowContact);
      px(ctx, 0, 2, 74, 30, PALETTE.outlineInk);
      px(ctx, 1, 3, 72, 18, PALETTE.steelShadow);
      px(ctx, 2, 3, 70, 2, PALETTE.steelLight);
      px(ctx, 1, 21, 72, 10, PALETTE.steelDeep);

      // Gas control knobs on front panel
      for (const kx of [16, 26, 48, 58]) {
        px(ctx, kx, 24, 4, 4, PALETTE.outlineInk);
        px(ctx, kx + 1, 25, 2, 2, PALETTE.curbRed);
      }

      // Two gleaming aluminum stockpots (หม้อน้ำซุป)
      for (const potX of [10, 42]) {
        // Cast-iron burner ring
        px(ctx, potX - 2, 15, 24, 6, PALETTE.outlineInk);
        px(ctx, potX, 17, 20, 2, PALETTE.burnerBlue);
        // Stockpot cylinder with vertical metallic shading
        px(ctx, potX, 2, 20, 15, PALETTE.outlineInk);
        px(ctx, potX + 1, 3, 4, 13, PALETTE.steelBase);
        px(ctx, potX + 5, 3, 4, 13, PALETTE.steelSpec);
        px(ctx, potX + 9, 3, 6, 13, PALETTE.steelLight);
        px(ctx, potX + 15, 3, 4, 13, PALETTE.steelShadow);
        // Pot handles
        px(ctx, potX - 2, 6, 2, 3, PALETTE.steelSpec);
        px(ctx, potX + 20, 6, 2, 3, PALETTE.steelSpec);
        // Simmering golden broth surface
        px(ctx, potX + 2, 4, 16, 4, '#92400e');
        px(ctx, potX + 3, 5, 14, 2, '#d97706');
        px(ctx, potX + 6, 5, 5, 1, PALETTE.tungstenWarm);
      }
    });
  }

  private bakeWokStove(): HTMLCanvasElement {
    return createOffscreenCanvas(94, 36, (ctx) => {
      px(ctx, 1, 33, 92, 3, PALETTE.shadowContact);
      px(ctx, 0, 2, 94, 32, PALETTE.outlineInk);
      px(ctx, 1, 3, 92, 20, PALETTE.steelDeep);
      px(ctx, 2, 3, 90, 2, PALETTE.steelBase);
      px(ctx, 1, 23, 92, 10, '#1e2430');

      // Heavy iron grates + two seasoned carbon-steel woks
      for (const wx of [10, 52]) {
        px(ctx, wx, 6, 26, 16, '#0b0e14');
        // Cast-iron grate prongs
        px(ctx, wx + 2, 7, 22, 2, PALETTE.steelShadow);
        px(ctx, wx + 2, 19, 22, 2, PALETTE.steelShadow);
        // Carbon-steel wok bowl (multi-tone specular curve)
        px(ctx, wx + 2, 4, 22, 15, PALETTE.outlineInk);
        px(ctx, wx + 3, 5, 20, 12, '#1e2330');
        px(ctx, wx + 5, 6, 16, 9, '#2e364a');
        px(ctx, wx + 7, 8, 8, 4, '#47536e');
        px(ctx, wx + 8, 8, 3, 1, PALETTE.steelSpec);
        // Wooden wok handle
        px(ctx, wx + 23, 10, 8, 3, PALETTE.woodDeep);
        px(ctx, wx + 24, 11, 6, 1, PALETTE.woodLight);
      }

      // Oil jar & oyster/soy sauce bottles between burners
      px(ctx, 41, 6, 6, 10, PALETTE.tungstenWarm);
      px(ctx, 42, 7, 2, 7, PALETTE.tungstenCore);
      px(ctx, 43, 4, 2, 2, PALETTE.curbRed);

      // Front brass gas valves
      for (const vx of [20, 62]) {
        px(ctx, vx, 26, 6, 4, PALETTE.tungstenAmber);
        px(ctx, vx + 1, 27, 4, 1, PALETTE.tungstenCore);
      }
    });
  }

  /**
   * The Hero Front Glass Food Cabinet (ตู้กระจกอาหารตามสั่งระดับตำนาน) + Serving Pass.
   */
  private bakeGlassCabinetPass(): HTMLCanvasElement {
    return createOffscreenCanvas(134, 42, (ctx) => {
      // Ground shadow
      px(ctx, 1, 39, 132, 3, PALETTE.shadowContact);

      // Lower wood/steel serving counter base (y: 18..40)
      px(ctx, 0, 18, 134, 22, PALETTE.outlineInk);
      px(ctx, 1, 19, 132, 10, PALETTE.steelLight);
      px(ctx, 1, 19, 132, 2, PALETTE.steelSpec);
      px(ctx, 1, 29, 132, 10, PALETTE.woodBase);
      px(ctx, 1, 29, 132, 2, PALETTE.woodLight);
      px(ctx, 2, 37, 130, 2, PALETTE.woodDeep);

      // Left half: Legend Glass Display Cabinet (x: 4..74, y: 0..27)
      px(ctx, 4, 0, 70, 27, PALETTE.outlineInk);
      px(ctx, 5, 1, 68, 25, PALETTE.steelBase);
      // Warm interior amber LED glow backdrop & gradient bands
      px(ctx, 7, 3, 64, 21, '#261a14');
      px(ctx, 7, 3, 64, 2, PALETTE.tungstenCore); // warm top light bar
      px(ctx, 8, 5, 62, 6, 'rgba(255, 194, 89, 0.32)');
      px(ctx, 8, 11, 62, 5, 'rgba(232, 126, 36, 0.16)');

      // Hanging Golden Crispy Pork (หมูกรอบ) slabs on hooks (x: 10..18)
      px(ctx, 11, 5, 1, 3, PALETTE.steelSpec);
      px(ctx, 15, 5, 1, 3, PALETTE.steelSpec);
      px(ctx, 9, 7, 9, 9, PALETTE.outlineInk);
      px(ctx, 10, 8, 7, 7, PALETTE.crispyPorkDark);
      px(ctx, 11, 8, 5, 4, PALETTE.crispyPorkMid);
      px(ctx, 11, 12, 5, 3, PALETTE.crispyPorkCrust);
      px(ctx, 11, 14, 5, 1, PALETTE.crispyPorkCrackling);
      px(ctx, 12, 13, 1, 1, PALETTE.tungstenCore);
      px(ctx, 14, 13, 1, 1, PALETTE.tungstenCore);

      // Hanging Poached Chicken (ไก่ต้ม) (x: 21..30)
      px(ctx, 24, 5, 1, 3, PALETTE.steelSpec);
      px(ctx, 21, 7, 8, 9, PALETTE.outlineInk);
      px(ctx, 22, 8, 6, 7, PALETTE.chickenShadow);
      px(ctx, 22, 8, 5, 5, PALETTE.chickenSkin);
      px(ctx, 23, 9, 2, 2, PALETTE.tungstenCore);

      // Middle glass shelf (y: 16)
      px(ctx, 7, 16, 64, 1, PALETTE.steelLight);
      px(ctx, 7, 17, 64, 1, 'rgba(255, 255, 255, 0.18)');

      // Holy Basil Bundle (ใบกะเพรา) + Red Bird's-Eye Chilies (พริกขี้หนู)
      px(ctx, 32, 9, 12, 7, PALETTE.herbDeep);
      px(ctx, 33, 10, 10, 5, PALETTE.herbBase);
      px(ctx, 34, 9, 4, 3, PALETTE.herbLight);
      px(ctx, 39, 11, 3, 2, PALETTE.herbLight);
      px(ctx, 46, 11, 9, 5, PALETTE.chiliRed);
      px(ctx, 47, 11, 3, 2, PALETTE.chiliHighlight);
      px(ctx, 51, 12, 3, 2, PALETTE.chiliHighlight);

      // Stacked Brown Eggs in Paper Carton (x: 57..69)
      px(ctx, 57, 11, 12, 5, PALETTE.eggCarton);
      for (let ex = 58; ex < 68; ex += 3) {
        px(ctx, ex, 10, 2, 2, PALETTE.eggShell);
        px(ctx, ex, 10, 1, 1, PALETTE.apronSpec);
      }

      // Bottom shelf: Minced pork stainless tray + Greens + Sauce bottles
      px(ctx, 10, 18, 16, 5, PALETTE.steelLight);
      px(ctx, 11, 19, 14, 3, '#d97a73'); // seasoned minced pork
      px(ctx, 12, 19, 4, 1, '#f4a8a1');
      px(ctx, 29, 18, 12, 5, PALETTE.plateWhite);
      px(ctx, 31, 19, 8, 3, PALETTE.herbBase);
      px(ctx, 33, 19, 3, 1, PALETTE.herbLight);
      // Sauce bottles
      px(ctx, 46, 17, 4, 7, '#7c2d12');
      px(ctx, 47, 17, 2, 2, PALETTE.curbRed);
      px(ctx, 52, 17, 4, 7, '#1f2937');
      px(ctx, 53, 17, 2, 2, PALETTE.tungstenWarm);
      px(ctx, 58, 18, 10, 6, PALETTE.steelBase);

      // Crisp glass reflection diagonal shimmer streaks across cabinet front
      for (let i = 0; i < 16; i += 1) {
        px(ctx, 11 + i, 4 + i, 2, 1, 'rgba(224, 242, 254, 0.42)');
        px(ctx, 38 + i, 4 + i, 1, 1, 'rgba(255, 255, 255, 0.36)');
        if (i % 2 === 0) {
          px(ctx, 54 + Math.floor(i * 0.6), 5 + i, 1, 1, 'rgba(255, 255, 255, 0.28)');
        }
      }

      // Right half: Serving Pass with Melamine Plates & Order Ticket Rail (x: 80..128)
      px(ctx, 82, 19, 13, 9, PALETTE.plateShadow);
      px(ctx, 83, 19, 11, 7, PALETTE.plateWhite);
      px(ctx, 97, 19, 13, 9, PALETTE.plateShadow);
      px(ctx, 98, 19, 11, 7, PALETTE.plateWhite);

      // Hanging ticket slips & cutlery box
      px(ctx, 114, 17, 16, 4, PALETTE.steelShadow);
      px(ctx, 116, 19, 4, 5, PALETTE.tungstenCore);
      px(ctx, 122, 19, 4, 5, PALETTE.tungstenCore);
    });
  }

  private bakeDrinkCounter(): HTMLCanvasElement {
    return createOffscreenCanvas(158, 32, (ctx) => {
      px(ctx, 1, 29, 156, 3, PALETTE.shadowContact);
      px(ctx, 0, 8, 158, 22, PALETTE.outlineInk);
      px(ctx, 1, 9, 156, 10, PALETTE.steelBase);
      px(ctx, 1, 9, 156, 2, PALETTE.steelSpec);
      px(ctx, 1, 19, 156, 10, PALETTE.woodBase);
      px(ctx, 1, 19, 156, 2, PALETTE.woodLight);

      // Classic Thai Silver Ice Bucket with Crushed Ice (กระติกน้ำแข็งสเตนเลส)
      px(ctx, 10, 2, 26, 16, PALETTE.outlineInk);
      px(ctx, 11, 3, 24, 14, PALETTE.steelBase);
      px(ctx, 12, 3, 6, 14, PALETTE.steelSpec);
      px(ctx, 12, 4, 22, 4, '#bae6fd'); // crushed ice highlights
      px(ctx, 14, 5, 4, 2, '#f8fafc');
      px(ctx, 23, 5, 5, 2, '#f8fafc');

      // Bright Orange Thai Iced Tea (ชาเย็น) Glass Dispenser Jar
      px(ctx, 44, 0, 16, 17, PALETTE.outlineInk);
      px(ctx, 45, 1, 14, 3, PALETTE.steelSpec); // lid
      px(ctx, 45, 4, 14, 12, PALETTE.thaiTeaBase);
      px(ctx, 46, 5, 4, 10, PALETTE.thaiTeaLight);
      px(ctx, 55, 5, 4, 10, PALETTE.thaiTeaDeep);

      // Dark Oliang (โอเลี้ยง) Dispenser Jar
      px(ctx, 64, 0, 16, 17, PALETTE.outlineInk);
      px(ctx, 65, 1, 14, 3, PALETTE.steelSpec);
      px(ctx, 65, 4, 14, 12, PALETTE.oliangDark);
      px(ctx, 66, 5, 3, 10, PALETTE.oliangMid);
      px(ctx, 69, 6, 1, 8, PALETTE.steelLight); // glass specular

      // Red & Green Sala Soda Syrup Bottles
      px(ctx, 86, 3, 7, 14, PALETTE.outlineInk);
      px(ctx, 87, 4, 5, 12, PALETTE.redSoda);
      px(ctx, 88, 5, 1, 9, PALETTE.neonMagentaBright);

      px(ctx, 95, 3, 7, 14, PALETTE.outlineInk);
      px(ctx, 96, 4, 5, 12, PALETTE.greenSoda);
      px(ctx, 97, 5, 1, 9, PALETTE.herbLight);

      // Stacked Condensed Milk Cans (นมข้นหวาน)
      for (const cx of [108, 117]) {
        px(ctx, cx, 8, 8, 9, PALETTE.outlineInk);
        px(ctx, cx + 1, 9, 6, 7, PALETTE.apronSpec);
        px(ctx, cx + 1, 11, 6, 3, PALETTE.stoolBlueLight);
      }
      px(ctx, 112, 2, 8, 7, PALETTE.outlineInk);
      px(ctx, 113, 3, 6, 5, PALETTE.apronSpec);
      px(ctx, 113, 5, 6, 2, PALETTE.curbRed);

      // Plastic Takeaway Bags & Straws Holder (x: 132..150)
      px(ctx, 132, 6, 8, 11, PALETTE.outlineInk);
      px(ctx, 133, 7, 6, 9, PALETTE.neonMagentaBright);
      px(ctx, 142, 7, 8, 10, PALETTE.outlineInk);
      px(ctx, 143, 8, 6, 8, PALETTE.plateWhite);
    });
  }

  /**
   * Brushed-Steel Roadside Folding Table (โต๊ะพับเหล็ก) with Thai condiment caddy,
   * pink/white paper napkin box, and stacked plastic water cups.
   */
  private bakeFoldingTable(): HTMLCanvasElement {
    return createOffscreenCanvas(54, 34, (ctx) => {
      // Soft ambient occlusion shadow beneath folding table
      px(ctx, 2, 27, 50, 6, PALETTE.shadowSoft);
      px(ctx, 5, 30, 44, 3, PALETTE.shadowContact);

      // Steel tubular X-frame folding legs
      px(ctx, 6, 21, 3, 11, PALETTE.steelDeep);
      px(ctx, 7, 21, 1, 10, PALETTE.steelLight);
      px(ctx, 45, 21, 3, 11, PALETTE.steelDeep);
      px(ctx, 46, 21, 1, 10, PALETTE.steelLight);
      // Crossbar brace
      px(ctx, 9, 25, 36, 2, PALETTE.steelShadow);

      // Brushed-steel folding tabletop (y: 0..22)
      px(ctx, 0, 0, 54, 23, PALETTE.outlineInk);
      px(ctx, 1, 1, 52, 2, PALETTE.steelSpec); // top highlight rim
      px(ctx, 1, 3, 52, 16, PALETTE.steelLight);
      px(ctx, 1, 19, 52, 3, PALETTE.steelShadow); // front apron lip

      // Brushed stainless surface grain
      for (let x = 4; x < 48; x += 6) {
        px(ctx, x, 5 + (x % 3), 4, 1, PALETTE.steelBase);
        px(ctx, x + 2, 14 - (x % 4), 3, 1, PALETTE.steelSpec);
      }

      // 4-Compartment Thai Condiment Caddy (พวงเครื่องปรุง) (x: 18..32, y: 4..14)
      px(ctx, 18, 4, 14, 10, PALETTE.outlineInk);
      px(ctx, 19, 5, 12, 8, PALETTE.steelBase);
      px(ctx, 24, 2, 2, 4, PALETTE.steelSpec); // wire handle
      // 4 jars: chili flakes, vinegar chilies, sugar, fish sauce
      px(ctx, 20, 6, 4, 3, PALETTE.chiliRed);
      px(ctx, 26, 6, 4, 3, PALETTE.herbBase);
      px(ctx, 20, 10, 4, 3, PALETTE.apronSpec);
      px(ctx, 26, 10, 4, 3, PALETTE.crispyPorkDark);

      // Pink & White Paper Napkin Box (กล่องทิชชู่) (x: 35..46, y: 6..14)
      px(ctx, 35, 6, 10, 8, PALETTE.outlineInk);
      px(ctx, 36, 7, 8, 6, '#f472b6');
      px(ctx, 38, 6, 4, 2, PALETTE.apronSpec); // protruding tissue

      // Stacked Blue/Red Plastic Water Cups (x: 6..14)
      px(ctx, 7, 7, 6, 7, PALETTE.outlineInk);
      px(ctx, 8, 8, 4, 5, PALETTE.stoolBlueLight);
      px(ctx, 8, 8, 4, 1, PALETTE.stoolBlueSpec);
    });
  }

  private bakePlasticStool(variant: 'red' | 'blue'): HTMLCanvasElement {
    const deep = variant === 'red' ? PALETTE.stoolRedDeep : PALETTE.stoolBlueDeep;
    const base = variant === 'red' ? PALETTE.stoolRedBase : PALETTE.stoolBlueBase;
    const light = variant === 'red' ? PALETTE.stoolRedLight : PALETTE.stoolBlueLight;
    const spec = variant === 'red' ? PALETTE.stoolRedSpec : PALETTE.stoolBlueSpec;

    return createOffscreenCanvas(12, 10, (ctx) => {
      // Leg shadow
      px(ctx, 1, 8, 10, 2, PALETTE.shadowContact);
      // Molded plastic legs
      px(ctx, 2, 5, 2, 4, deep);
      px(ctx, 8, 5, 2, 4, deep);
      px(ctx, 5, 6, 2, 3, deep);
      // Stool seat with sel-out & center finger hole
      px(ctx, 1, 0, 10, 6, PALETTE.outlineInk);
      px(ctx, 2, 1, 8, 4, base);
      px(ctx, 2, 1, 8, 1, light);
      px(ctx, 3, 1, 3, 1, spec);
      px(ctx, 5, 2, 2, 1, deep); // molded center finger hole
    });
  }

  private bakePottedFern(): HTMLCanvasElement {
    return createOffscreenCanvas(16, 18, (ctx) => {
      px(ctx, 3, 15, 10, 3, PALETTE.shadowContact);
      // Terracotta pot
      px(ctx, 4, 9, 8, 7, PALETTE.outlineInk);
      px(ctx, 5, 10, 6, 5, PALETTE.crispyPorkMid);
      px(ctx, 4, 9, 8, 2, PALETTE.crispyPorkCrust);
      // Lush layered fern fronds
      px(ctx, 2, 3, 12, 7, PALETTE.herbDeep);
      px(ctx, 1, 4, 14, 4, PALETTE.herbBase);
      px(ctx, 4, 1, 8, 6, PALETTE.herbBase);
      px(ctx, 5, 2, 3, 2, PALETTE.herbLight);
      px(ctx, 9, 4, 4, 2, PALETTE.herbLight);
    });
  }

  private bakeAlleyCat(tailCurledUp: boolean): HTMLCanvasElement {
    return createOffscreenCanvas(20, 14, (ctx) => {
      // Cardboard box bed on sidewalk corner
      px(ctx, 1, 11, 18, 3, PALETTE.shadowContact);
      px(ctx, 2, 5, 16, 7, PALETTE.outlineInk);
      px(ctx, 3, 6, 14, 5, PALETTE.woodLight);
      px(ctx, 3, 6, 14, 1, PALETTE.woodSpec);
      px(ctx, 4, 8, 12, 2, PALETTE.woodBase);

      // Curled sleeping ginger Thai alley cat (แมวจรประจำซอย)
      px(ctx, 5, 3, 9, 5, PALETTE.outlineInk);
      px(ctx, 6, 4, 7, 3, PALETTE.catOrangeBase);
      px(ctx, 7, 4, 3, 2, PALETTE.catOrangeLight);
      px(ctx, 9, 5, 2, 2, PALETTE.catCream); // curled belly/cheek
      // Ears
      px(ctx, 6, 2, 2, 2, PALETTE.catOrangeDark);
      px(ctx, 10, 2, 2, 2, PALETTE.catOrangeDark);
      // Twitching tail tip
      if (tailCurledUp) {
        px(ctx, 14, 3, 3, 2, PALETTE.catOrangeBase);
        px(ctx, 16, 2, 2, 2, PALETTE.catCream);
      } else {
        px(ctx, 14, 5, 3, 2, PALETTE.catOrangeBase);
        px(ctx, 16, 5, 2, 1, PALETTE.catCream);
      }
    });
  }

  private bakeMotorbike(direction: 1 | -1, bodyColor: string): HTMLCanvasElement {
    return createOffscreenCanvas(20, 16, (ctx) => {
      const draw = (x: number) => (direction === 1 ? x : 19 - x);
      const rect = (x: number, y: number, w: number, h: number, color: string) => {
        const startX = direction === 1 ? x : 20 - x - w;
        px(ctx, startX, y, w, h, color);
      };

      px(ctx, 2, 13, 16, 3, PALETTE.shadowContact);
      // Spoked wheels
      rect(1, 10, 5, 5, PALETTE.outlineInk);
      rect(2, 11, 3, 3, PALETTE.steelBase);
      rect(13, 10, 5, 5, PALETTE.outlineInk);
      rect(14, 11, 3, 3, PALETTE.steelBase);
      // Chrome exhaust & scooter fairing
      rect(3, 10, 6, 2, PALETTE.steelSpec);
      rect(3, 7, 13, 4, PALETTE.outlineInk);
      rect(4, 8, 11, 2, bodyColor);
      rect(13, 5, 3, 4, bodyColor);
      // Rider + full-face helmet
      rect(6, 3, 6, 6, PALETTE.teeBase);
      rect(7, 0, 5, 4, PALETTE.outlineInk);
      rect(8, 1, 3, 2, PALETTE.apronSpec);
      px(ctx, draw(10), 2, 2, 1, '#38bdf8'); // visor
      // Headlight & taillight
      rect(15, 7, 2, 2, PALETTE.headlightWarm);
      rect(2, 8, 2, 2, PALETTE.taillightRed);
    });
  }

  private bakeTaxi(direction: 1 | -1, variant: 'green' | 'pink'): HTMLCanvasElement {
    const bodyDark = variant === 'green' ? PALETTE.taxiGreenDark : PALETTE.taxiPinkDark;
    const bodyBase = variant === 'green' ? PALETTE.taxiGreenBase : PALETTE.taxiPinkBase;
    const bodyLight = variant === 'green' ? PALETTE.taxiGreenLight : PALETTE.taxiPinkLight;
    const roofColor = variant === 'green' ? PALETTE.taxiYellowBase : PALETTE.taxiPinkBase;
    const roofHighlight = variant === 'green' ? PALETTE.taxiYellowLight : PALETTE.taxiPinkLight;

    return createOffscreenCanvas(40, 18, (ctx) => {
      const rect = (x: number, y: number, w: number, h: number, color: string) => {
        const startX = direction === 1 ? x : 40 - x - w;
        px(ctx, startX, y, w, h, color);
      };

      // Undercarriage shadow
      px(ctx, 2, 15, 36, 3, PALETTE.shadowContact);
      // Lower chassis
      rect(0, 7, 40, 8, PALETTE.outlineInk);
      rect(1, 8, 38, 6, bodyBase);
      rect(1, 8, 38, 1, bodyLight);
      rect(1, 12, 38, 2, bodyDark);
      // Cabin & windows
      rect(7, 2, 24, 6, PALETTE.outlineInk);
      rect(8, 3, 22, 5, roofColor);
      rect(9, 3, 20, 1, roofHighlight);
      rect(10, 4, 8, 3, '#93c5fd');
      rect(20, 4, 8, 3, '#bae6fd');
      // Illuminated TAXI-METER roof sign
      rect(15, 0, 8, 3, PALETTE.outlineInk);
      rect(16, 1, 6, 1, PALETTE.tungstenCore);
      // Wheels & hubcaps
      rect(5, 11, 7, 6, PALETTE.outlineInk);
      rect(7, 12, 3, 4, PALETTE.steelSpec);
      rect(28, 11, 7, 6, PALETTE.outlineInk);
      rect(30, 12, 3, 4, PALETTE.steelSpec);
      // Headlight & taillight
      rect(37, 9, 2, 3, PALETTE.headlightWarm);
      rect(1, 9, 2, 3, PALETTE.taillightRed);
    });
  }

  private bakePrepTray(): HTMLCanvasElement {
    return createOffscreenCanvas(14, 11, (ctx) => {
      px(ctx, 1, 9, 12, 2, PALETTE.shadowContact);
      px(ctx, 0, 1, 14, 9, PALETTE.outlineInk);
      px(ctx, 1, 2, 12, 7, PALETTE.steelLight);
      px(ctx, 2, 3, 10, 5, PALETTE.steelBase);
      // Chopped protein, basil & chili cluster
      px(ctx, 3, 4, 4, 3, PALETTE.crispyPorkMid);
      px(ctx, 7, 4, 3, 3, PALETTE.herbBase);
      px(ctx, 9, 6, 2, 2, PALETTE.chiliRed);
      px(ctx, 4, 6, 3, 2, PALETTE.plateWhite);
    });
  }

  private bakeDish(recipeId: RecipeId): HTMLCanvasElement {
    return createOffscreenCanvas(16, 16, (ctx) => {
      px(ctx, 2, 13, 12, 3, PALETTE.shadowContact);

      if (recipeId === 'thai_iced_tea' || recipeId === 'thai_iced_coffee') {
        const baseColor =
          recipeId === 'thai_iced_tea' ? PALETTE.thaiTeaBase : PALETTE.oliangDark;
        const midColor =
          recipeId === 'thai_iced_tea' ? PALETTE.thaiTeaLight : PALETTE.oliangMid;
        const deepColor =
          recipeId === 'thai_iced_tea' ? PALETTE.thaiTeaDeep : '#1f100a';
        // Tall street iced drink glass with condensation & straw
        px(ctx, 4, 2, 8, 12, PALETTE.outlineInk);
        px(ctx, 5, 3, 6, 10, baseColor);
        px(ctx, 5, 4, 2, 8, midColor);
        px(ctx, 9, 4, 2, 8, deepColor);
        // Crushed ice + condensed milk swirl top
        px(ctx, 5, 3, 6, 3, PALETTE.apronSpec);
        px(ctx, 6, 4, 2, 2, '#bae6fd');
        px(ctx, 9, 4, 1, 2, '#bae6fd');
        // Glass rim highlight + red straw
        px(ctx, 5, 2, 6, 1, '#e0f2fe');
        px(ctx, 8, 0, 2, 4, PALETTE.neonMagenta);
        px(ctx, 9, 0, 1, 1, PALETTE.neonMagentaBright);
        return;
      }

      if (recipeId === 'tom_yum_mama') {
        // Bubbling red Tom Yum Mama Hotpot with aluminum chimney
        px(ctx, 1, 3, 14, 11, PALETTE.outlineInk);
        px(ctx, 2, 4, 12, 9, PALETTE.steelLight);
        px(ctx, 0, 6, 2, 3, PALETTE.steelSpec); // pot handles
        px(ctx, 14, 6, 2, 3, PALETTE.steelSpec);
        px(ctx, 3, 5, 10, 6, PALETTE.chiliRed); // spicy Tom Yum broth
        px(ctx, 4, 6, 8, 3, PALETTE.thaiTeaBase);
        px(ctx, 5, 6, 5, 2, PALETTE.tungstenWarm); // noodles
        px(ctx, 6, 2, 4, 4, PALETTE.steelSpec); // center chimney
        px(ctx, 7, 2, 2, 2, PALETTE.steelDeep);
        px(ctx, 4, 8, 2, 2, PALETTE.herbBase); // basil/lime leaf
        px(ctx, 10, 7, 2, 2, '#fb7185'); // shrimp curl
        return;
      }

      // Porcelain round plate base with subtle cobalt rim
      px(ctx, 1, 3, 14, 11, PALETTE.outlineInk);
      px(ctx, 2, 4, 12, 9, PALETTE.plateWhite);
      px(ctx, 3, 11, 10, 2, PALETTE.plateShadow);
      px(ctx, 2, 5, 1, 5, '#60a5fa');
      px(ctx, 13, 5, 1, 5, '#60a5fa');

      if (recipeId === 'pad_kra_pao') {
        // Rice half + basil pork + crispy-edged fried egg + cucumber slices
        px(ctx, 3, 5, 5, 6, PALETTE.apronSpec);
        px(ctx, 8, 5, 5, 6, PALETTE.crispyPorkDark);
        px(ctx, 9, 6, 3, 3, PALETTE.crispyPorkMid);
        px(ctx, 8, 6, 2, 2, PALETTE.herbBase);
        px(ctx, 11, 8, 2, 1, PALETTE.chiliRed);
        // Fried egg on rice
        px(ctx, 4, 4, 5, 5, PALETTE.apronSpec);
        px(ctx, 5, 5, 3, 3, PALETTE.tungstenWarm);
        px(ctx, 5, 5, 1, 1, PALETTE.tungstenCore);
        // Cucumber garnish
        px(ctx, 3, 10, 2, 2, PALETTE.herbLight);
      } else if (recipeId === 'thai_fried_rice') {
        // Golden mounded fried rice + egg flecks + spring onion + lime
        px(ctx, 3, 4, 10, 6, PALETTE.chickenSkin);
        px(ctx, 4, 5, 8, 4, PALETTE.tungstenWarm);
        px(ctx, 5, 5, 2, 1, PALETTE.tungstenCore);
        px(ctx, 6, 6, 1, 1, PALETTE.herbBase);
        px(ctx, 9, 7, 1, 1, PALETTE.chiliRed);
        px(ctx, 10, 8, 3, 2, PALETTE.herbLight); // lime wedge
        px(ctx, 3, 9, 2, 2, PALETTE.herbBase); // cucumber
      } else {
        // Thai Omelette on Rice
        px(ctx, 3, 5, 10, 6, PALETTE.crispyPorkCrust);
        px(ctx, 4, 5, 8, 4, PALETTE.tungstenWarm);
        px(ctx, 6, 6, 4, 2, PALETTE.tungstenCore);
        px(ctx, 10, 8, 2, 2, PALETTE.chiliRed); // chili sauce
      }
    });
  }
}
