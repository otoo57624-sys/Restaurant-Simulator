import { AmbientLightingState } from '../core/GameTime';
import { LanguageCode } from '../data/i18n';
import { RECIPE_BY_ID } from '../data/recipes';
import { STATIONS, StationId, WORLD_HEIGHT, WORLD_WIDTH } from '../data/stations';
import {
  BoilerSession,
  CarriedItem,
  CookedDishItem,
  DrinkSession,
  FlameParticle,
  FloatingCallout,
  SmokeParticle,
  WokSession,
} from '../systems/CookingSystem';
import {
  CustomerEntity,
  ServiceFloatingCallout,
} from '../systems/CustomerSystem';
import { CharacterSpriteRenderer, ChefSpriteState } from './CharacterSpriteRenderer';
import { CustomerSpriteRenderer } from './CustomerSpriteRenderer';
import { PALETTE } from './PixelArtPalette';
import { PixelSpriteAtlas } from './PixelSpriteAtlas';

interface PassingVehicle {
  x: number;
  y: number;
  speed: number;
  direction: 1 | -1;
  kind: 'motorbike' | 'taxi_green' | 'taxi_pink';
  crossedCenter: boolean;
}

interface AmbientMote {
  readonly baseX: number;
  readonly baseY: number;
  readonly phase: number;
  readonly speed: number;
  readonly warm: boolean;
}

export interface DinerRenderState {
  readonly chef: ChefSpriteState;
  readonly activeStationId: StationId | null;
  readonly isOpen: boolean;
  readonly lighting: AmbientLightingState;
  readonly elapsedSeconds: number;
  readonly viewportScale: number;
  readonly autoScale: boolean;
  readonly onVehiclePass?: (direction: 1 | -1, isMotorbike: boolean) => void;
  readonly carried?: CarriedItem | null;
  readonly wok?: WokSession | null;
  readonly boiler?: BoilerSession | null;
  readonly drink?: DrinkSession | null;
  readonly passSlots?: readonly CookedDishItem[];
  readonly smokeParticles?: readonly SmokeParticle[];
  readonly flameParticles?: readonly FlameParticle[];
  readonly callouts?: readonly FloatingCallout[];
  readonly customers?: readonly CustomerEntity[];
  readonly serviceCallouts?: readonly ServiceFloatingCallout[];
  readonly screenShakeTimer?: number;
  readonly wokFlameBurstTimer?: number;
  readonly language?: LanguageCode;
}

/**
 * Museum-grade 16-bit HTML5 Canvas renderer for the Thai 2 AM street diner.
 * Uses cached multi-tone offscreen sprite atlases, Y-sorted interior depth,
 * swaying tungsten light pools, flickering dual-layer neon signage, wet asphalt
 * puddles with neon reflections, tangled overhead utility wires, alley cat, and traffic.
 */
export class DinerSceneRenderer {
  private readonly atlas = new PixelSpriteAtlas();
  private readonly characterRenderer = new CharacterSpriteRenderer();
  private readonly customerRenderer = new CustomerSpriteRenderer();

  private readonly vehicles: PassingVehicle[] = [
    { x: 40, y: 254, speed: 74, direction: 1, kind: 'motorbike', crossedCenter: false },
    { x: 380, y: 278, speed: 50, direction: -1, kind: 'taxi_green', crossedCenter: false },
    { x: 220, y: 252, speed: 88, direction: 1, kind: 'motorbike', crossedCenter: false },
    { x: 140, y: 280, speed: 58, direction: -1, kind: 'taxi_pink', crossedCenter: false },
  ];

  private readonly motes: readonly AmbientMote[] = Array.from({ length: 18 }, (_, i) => ({
    baseX: 36 + ((i * 53) % 416),
    baseY: 44 + ((i * 37) % 210),
    phase: i * 1.17,
    speed: 0.7 + (i % 4) * 0.25,
    warm: i % 3 !== 0,
  }));

  public updateTraffic(
    dtSeconds: number,
    onVehiclePass?: (direction: 1 | -1, isMotorbike: boolean) => void,
  ): void {
    for (const v of this.vehicles) {
      const prevX = v.x;
      v.x += v.speed * v.direction * dtSeconds;

      if (
        onVehiclePass &&
        !v.crossedCenter &&
        ((v.direction === 1 && prevX < 220 && v.x >= 220) ||
          (v.direction === -1 && prevX > 260 && v.x <= 260))
      ) {
        v.crossedCenter = true;
        onVehiclePass(v.direction, v.kind === 'motorbike');
      }

      if (v.direction === 1 && v.x > WORLD_WIDTH + 60) {
        v.x = -60;
        v.crossedCenter = false;
      } else if (v.direction === -1 && v.x < -60) {
        v.x = WORLD_WIDTH + 60;
        v.crossedCenter = false;
      }
    }
  }

  public render(canvas: HTMLCanvasElement, state: DinerRenderState): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const cssWidth = canvas.clientWidth || window.innerWidth;
    const cssHeight = canvas.clientHeight || window.innerHeight;
    const dpr =
      typeof window !== 'undefined'
        ? Math.min(3, Math.max(1, window.devicePixelRatio || 1))
        : 1;

    const fitZoom = Math.min(cssWidth / WORLD_WIDTH, cssHeight / WORLD_HEIGHT);
    const baseZoom = Math.max(1.4, fitZoom);
    const effectiveZoom = state.autoScale
      ? baseZoom
      : Math.max(1.0, baseZoom * state.viewportScale);

    const viewWidth = Math.max(180, Math.round(cssWidth / effectiveZoom));
    const viewHeight = Math.max(160, Math.round(cssHeight / effectiveZoom));

    const targetWidth = Math.max(180, Math.round(cssWidth * dpr));
    const targetHeight = Math.max(160, Math.round(cssHeight * dpr));

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    const scaleX = targetWidth / viewWidth;
    const scaleY = targetHeight / viewHeight;

    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const camX =
      viewWidth >= WORLD_WIDTH
        ? Math.round((WORLD_WIDTH - viewWidth) / 2)
        : Math.max(
            0,
            Math.min(WORLD_WIDTH - viewWidth, Math.round(state.chef.x - viewWidth / 2)),
          );
    const camY =
      viewHeight >= WORLD_HEIGHT
        ? Math.round((WORLD_HEIGHT - viewHeight) / 2)
        : Math.max(
            0,
            Math.min(WORLD_HEIGHT - viewHeight, Math.round(state.chef.y - viewHeight / 2)),
          );

    const { skyTop, skyBottom } = state.lighting;
    ctx.fillStyle = `rgb(${skyTop[0]}, ${skyTop[1]}, ${skyTop[2]})`;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    const shakeTimer = state.screenShakeTimer ?? 0;
    const shakeX =
      shakeTimer > 0
        ? Math.round(Math.sin(state.elapsedSeconds * 88) * Math.min(2, shakeTimer * 8))
        : 0;
    const shakeY =
      shakeTimer > 0
        ? Math.round(Math.cos(state.elapsedSeconds * 74) * Math.min(1.5, shakeTimer * 6))
        : 0;

    ctx.save();
    ctx.translate(-camX + shakeX, -camY + shakeY);

    // 1. Night Sky & Neighboring Shophouse Silhouettes
    this.drawSkyAndAlleyFrame(ctx, skyTop, skyBottom, state.elapsedSeconds);

    // 2. Dithered Kitchen & Dining Floor Tiles
    this.drawTiledFloors(ctx);

    // 3. Detailed Back Wall + Props + Kitchen Cooking Line
    ctx.drawImage(this.atlas.backWallSegment, 24, 18);
    this.drawBackCookingLine(ctx, state);

    // 4. Sidewalk, Red-and-White Curb, Drain Grates, Alley Cat & Wet Asphalt Street
    this.drawStreetAndPuddles(
      ctx,
      state.isOpen,
      state.lighting.neonIntensity,
      state.elapsedSeconds,
    );

    // 5. Y-Sorted Interior Layer (Glass Cabinet, Drink Counter, Tables, Stools, Chef)
    this.drawYSortedWorld(ctx, state);

    // 6. Storefront Rolling Shutter, Striped Awning, Flip Sign & Dual-Layer Neon Signboard
    this.drawStorefrontAndNeon(
      ctx,
      state.isOpen,
      state.lighting.neonIntensity,
      state.elapsedSeconds,
    );

    // 6b. Sidewalk Customers (rendered cleanly in front of storefront awning & shutters)
    this.drawSidewalkCustomers(ctx, state);

    // 7. Utility Pole, Swaying Overhead Power Lines, Streetlamp & Passing Traffic
    this.drawTrafficAndUtilityPole(
      ctx,
      state.lighting.lampGlow,
      state.elapsedSeconds,
    );

    // 8. Hanging Tungsten Bulbs & Golden-Amber Volumetric Light Pools
    this.drawLightingAtmosphere(ctx, state.lighting, state.isOpen, state.elapsedSeconds);

    // 9. Volumetric Wok Hei Smoke, Flame Bursts, Boiler Ring & Pixel Callouts
    this.drawCookingFxAndCallouts(ctx, state);

    // 10. Active Station Golden Pixel Target Bracket (rendered crisp above ambient wash)
    if (state.activeStationId) {
      this.drawActiveStationHighlight(ctx, state.activeStationId, state.elapsedSeconds);
    }

    ctx.restore();
  }

  private drawSkyAndAlleyFrame(
    ctx: CanvasRenderingContext2D,
    skyTop: readonly [number, number, number],
    skyBottom: readonly [number, number, number],
    elapsedSeconds: number,
  ): void {
    for (let y = 0; y < 24; y += 3) {
      const t = y / 24;
      const r = Math.round(skyTop[0] + (skyBottom[0] - skyTop[0]) * t);
      const g = Math.round(skyTop[1] + (skyBottom[1] - skyTop[1]) * t);
      const b = Math.round(skyTop[2] + (skyBottom[2] - skyTop[2]) * t);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(0, y, WORLD_WIDTH, 3);
    }

    // Neighboring shophouse walls & window silhouettes
    ctx.fillStyle = '#0d0c1c';
    ctx.fillRect(0, 8, 22, 218);
    ctx.fillRect(458, 10, 22, 216);
    ctx.fillStyle = '#17152e';
    ctx.fillRect(4, 38, 12, 18);
    ctx.fillRect(464, 42, 12, 18);

    // Subtle stars
    const twinkle = Math.floor(elapsedSeconds * 2) % 2 === 0;
    ctx.fillStyle = twinkle ? '#cbd5e1' : '#64748b';
    ctx.fillRect(9, 4, 1, 1);
    ctx.fillRect(469, 6, 1, 1);

    // Shophouse structural columns
    ctx.fillStyle = PALETTE.outlineInk;
    ctx.fillRect(19, 18, 5, 208);
    ctx.fillRect(456, 18, 5, 208);
    ctx.fillStyle = PALETTE.woodBase;
    ctx.fillRect(20, 20, 3, 204);
    ctx.fillRect(457, 20, 3, 204);
  }

  private drawTiledFloors(ctx: CanvasRenderingContext2D): void {
    // Kitchen floor (y: 48..144)
    for (let y = 48; y < 144; y += 32) {
      for (let x = 24; x < 456; x += 32) {
        ctx.drawImage(this.atlas.kitchenFloorTile, x, y);
      }
    }

    // Kitchen work wear path & subtle grease patina in front of Wok Stove and Serving Pass
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(326, 82, 82, 22);
    ctx.fillRect(130, 120, 76, 18);
    ctx.fillRect(232, 82, 54, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let sx = 330; sx < 404; sx += 9) {
      ctx.fillRect(sx, 86 + (sx % 7), 3, 1);
    }

    // Dining floor (y: 144..224)
    for (let y = 144; y < 224; y += 32) {
      for (let x = 24; x < 456; x += 32) {
        ctx.drawImage(this.atlas.diningFloorTile, x, y);
      }
    }

    // Subtle doorway foot traffic wear path
    ctx.fillStyle = 'rgba(18, 12, 16, 0.12)';
    ctx.fillRect(216, 198, 48, 22);

    // Subtle tile transition trim strip along y: 136
    ctx.fillStyle = PALETTE.steelDeep;
    ctx.fillRect(24, 138, 432, 2);
  }

  private drawBackCookingLine(
    ctx: CanvasRenderingContext2D,
    state: DinerRenderState,
  ): void {
    const { elapsedSeconds, wok, boiler } = state;
    const flameBurst = state.wokFlameBurstTimer ?? 0;

    // 1. Glass-Door Ingredient Fridge (x: 35, y: 40)
    ctx.drawImage(this.atlas.fridgeSprite, 35, 40);

    // 2. Prep Counter with Butcher Block, Mortar & Herbs (x: 107, y: 50)
    ctx.drawImage(this.atlas.prepCounterSprite, 107, 50);

    // 3. Soup Boiler Stockpots (x: 223, y: 50) + Rising Animated Steam Curls
    ctx.drawImage(this.atlas.soupBoilerSprite, 223, 50);
    if (boiler) {
      // Tom Yum garnish inside active boiler pot
      ctx.fillStyle = boiler.overboiled ? '#7f1d1d' : '#ea580c';
      ctx.fillRect(267, 52, 16, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(271, 53, 5, 2);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(278, 52, 3, 2);
    }
    for (const potCenterX of [243, 275]) {
      const puffCount = boiler && potCenterX === 275 ? 6 : 4;
      for (let p = 0; p < puffCount; p += 1) {
        const cycle = (elapsedSeconds * (boiler ? 1.8 : 1.3) + p * 0.27 + potCenterX * 0.01) % 1;
        const steamY = Math.round(52 - cycle * 18);
        const steamX = Math.round(
          potCenterX + Math.sin(elapsedSeconds * 4 + p * 1.9) * 2.5,
        );
        const alpha = (1 - cycle) * (boiler ? 0.72 : 0.55);
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
        ctx.fillRect(steamX, steamY, cycle < 0.5 ? 2 : 1, 2);
      }
    }

    // 4. Cast-Iron Wok Stove (x: 323, y: 48) + Flickering Blue/Orange Gas Flames + Active Wok Food
    ctx.drawImage(this.atlas.wokStoveSprite, 323, 48);
    const flamePhase = Math.floor(elapsedSeconds * 12) % 3;
    for (const burnerX of [340, 382]) {
      const isActiveBurner = burnerX === 340 && wok !== null && wok !== undefined;
      ctx.fillStyle = PALETTE.burnerBlue;
      ctx.fillRect(burnerX, 65, 12, 2);
      ctx.fillStyle = PALETTE.burnerBlueCore;
      ctx.fillRect(burnerX + 2 + (flamePhase % 2), 65, 8, 1);

      if (isActiveBurner && wok) {
        // Sizzling food inside cast-iron wok
        const tossOffset =
          wok.stage === 'SEASONING_TAP' || flameBurst > 0
            ? Math.round(Math.sin(elapsedSeconds * 26) * 2)
            : 0;
        ctx.fillStyle = wok.burnt ? '#292524' : '#b45309';
        ctx.fillRect(341, 54 + tossOffset, 12, 4);
        ctx.fillStyle = wok.burnt ? '#44403c' : '#fde047';
        ctx.fillRect(343, 55 + tossOffset, 4, 2);
        ctx.fillStyle = wok.burnt ? '#1c1917' : '#22c55e';
        ctx.fillRect(348, 54 + tossOffset, 3, 2);

        const highHeat = wok.heatLevel > 0.52 || flameBurst > 0;
        ctx.fillStyle = highHeat ? PALETTE.wokFlameOrange : PALETTE.wokFlameYellow;
        ctx.fillRect(burnerX + 2, 62, 8, 3);
        if (flameBurst > 0) {
          const burstH = Math.round(6 + flameBurst * 16);
          ctx.fillStyle = PALETTE.wokFlameOrange;
          ctx.fillRect(339, 55 - burstH, 16, burstH);
          ctx.fillStyle = PALETTE.wokFlameYellow;
          ctx.fillRect(342, 56 - Math.round(burstH * 0.75), 10, Math.round(burstH * 0.75));
          ctx.fillStyle = '#fff7ed';
          ctx.fillRect(345, 56 - Math.round(burstH * 0.4), 4, Math.round(burstH * 0.4));
        }
      } else {
        ctx.fillStyle = flamePhase === 0 ? PALETTE.wokFlameOrange : PALETTE.wokFlameYellow;
        ctx.fillRect(burnerX + 4, 63, 4, 2);
      }

      // Faint wok smoke wisp
      const wispCycle = (elapsedSeconds * 0.9 + burnerX * 0.02) % 1;
      ctx.fillStyle = `rgba(226, 232, 240, ${((1 - wispCycle) * 0.28).toFixed(2)})`;
      ctx.fillRect(
        Math.round(burnerX + 5 + Math.cos(elapsedSeconds * 3 + burnerX) * 2),
        Math.round(51 - wispCycle * 14),
        2,
        2,
      );
    }
  }

  private drawYSortedWorld(
    ctx: CanvasRenderingContext2D,
    state: DinerRenderState,
  ): void {
    interface DrawableLayer {
      readonly sortY: number;
      readonly draw: () => void;
    }

    const layers: DrawableLayer[] = [];

    // Front Glass Food Cabinet + Serving Pass (collider bottom y = 146)
    layers.push({
      sortY: 145,
      draw: () => {
        ctx.drawImage(this.atlas.glassCabinetPassSprite, 75, 106);

        // Plated dishes resting under Serving Pass heat lamps
        const passSlots = state.passSlots ?? [];
        passSlots.forEach((dish, idx) => {
          const pxX = 150 + idx * 17;
          const pxY = 114;
          const sprite = this.atlas.dishSprites[dish.recipeId];
          if (sprite) {
            ctx.drawImage(sprite, pxX, pxY);
          }
          if (
            RECIPE_BY_ID[dish.recipeId].station !== 'drink' &&
            dish.temperature >= 65
          ) {
            const puff = Math.floor(state.elapsedSeconds * 4 + idx) % 4;
            ctx.fillStyle = 'rgba(255, 247, 214, 0.65)';
            ctx.fillRect(pxX + 6, pxY - 2 - puff, 2, 1);
            ctx.fillRect(pxX + 9, pxY - 3 - ((puff + 2) % 4), 1, 2);
          }
        });
      },
    });

    // Drink Counter (collider bottom y = 146)
    layers.push({
      sortY: 145,
      draw: () => {
        ctx.drawImage(this.atlas.drinkCounterSprite, 271, 116);
        if (state.drink) {
          const glassX = 336;
          const glassY = 117;
          ctx.fillStyle = PALETTE.outlineInk;
          ctx.fillRect(glassX - 1, glassY - 1, 10, 12);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(glassX, glassY, 8, 10);

          const baseColor =
            state.drink.recipeId === 'thai_iced_tea' ? '#ea580c' : '#573624';

          if (state.drink.stage === 'SCOOP_ICE') {
            // Empty chilled glass awaiting crushed ice
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(glassX + 1, glassY + 7, 2, 2);
            ctx.fillRect(glassX + 5, glassY + 6, 2, 2);
          } else if (state.drink.stage === 'POUR_BASE') {
            // Packed crushed ice cubes awaiting Thai tea / Oliang pour
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(glassX + 1, glassY + 3, 6, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(glassX + 2, glassY + 4, 2, 2);
            ctx.fillRect(glassX + 5, glassY + 6, 2, 2);
          } else if (state.drink.stage === 'SWIRL_MILK') {
            // Ice + poured tea/coffee base awaiting condensed milk swirl
            ctx.fillStyle = baseColor;
            ctx.fillRect(glassX + 1, glassY + 3, 6, 6);
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(glassX + 2, glassY + 2, 2, 2);
            ctx.fillRect(glassX + 5, glassY + 3, 2, 1);
          } else {
            // READY_TO_SERVE: layered drink + creamy milk swirl + straw
            ctx.fillStyle = baseColor;
            ctx.fillRect(glassX + 1, glassY + 3, 6, 6);
            ctx.fillStyle = '#faf8f2';
            ctx.fillRect(glassX + 1, glassY + 1, 6, 2);
            ctx.fillStyle = PALETTE.neonMagenta;
            ctx.fillRect(glassX + 5, glassY - 3, 1, 4);
          }
        }
      },
    });

    // 3 Roadside Brushed-Steel Folding Tables & Molded Thai Plastic Stools
    const tableXs = [64, 196, 328];
    tableXs.forEach((tx, idx) => {
      const ty = 168;
      const stoolSprite =
        idx === 1 ? this.atlas.blueStoolSprite : this.atlas.redStoolSprite;

      // Top 2 stools behind table
      layers.push({
        sortY: ty - 1,
        draw: () => {
          ctx.drawImage(stoolSprite, tx + 7, ty - 8);
          ctx.drawImage(stoolSprite, tx + 33, ty - 8);
        },
      });

      // Folding table
      layers.push({
        sortY: ty + 23,
        draw: () => {
          ctx.drawImage(this.atlas.foldingTableSprite, tx - 1, ty - 2);
        },
      });

      // Front 2 stools in front of table
      layers.push({
        sortY: ty + 32,
        draw: () => {
          ctx.drawImage(stoolSprite, tx + 7, ty + 24);
          ctx.drawImage(stoolSprite, tx + 33, ty + 24);
        },
      });
    });

    // Chef Character Sprite + Carried Prep Tray or Cooked Dish
    let carriedSprite: HTMLCanvasElement | null = null;
    let isHotDish = false;
    if (state.carried) {
      if (state.carried.kind === 'prep_tray') {
        carriedSprite = this.atlas.prepTraySprite;
      } else {
        carriedSprite = this.atlas.dishSprites[state.carried.recipeId] ?? null;
        isHotDish = RECIPE_BY_ID[state.carried.recipeId].station !== 'drink';
      }
    }

    // Seated Customers' Ordered Dishes on Folding Tables (sortY = 192, just above table 191)
    const customers = state.customers ?? [];
    for (const c of customers) {
      if (c.tableDish) {
        const dish = c.tableDish;
        layers.push({
          sortY: 192,
          draw: () => {
            const dishSprite = this.atlas.dishSprites[dish.recipeId];
            if (dishSprite) {
              ctx.drawImage(dishSprite, dish.x, dish.y);
            }
            if (dish.friedEgg) {
              ctx.fillStyle = '#fef9c3';
              ctx.fillRect(dish.x + 5, dish.y + 4, 4, 3);
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(dish.x + 6, dish.y + 5, 2, 1);
            }
            if (dish.isHot) {
              const puff = Math.floor(state.elapsedSeconds * 5 + dish.x) % 4;
              ctx.fillStyle = 'rgba(255, 247, 214, 0.72)';
              ctx.fillRect(dish.x + 6, dish.y - 2 - puff, 2, 1);
              ctx.fillRect(dish.x + 9, dish.y - 3 - ((puff + 2) % 4), 1, 2);
            }
          },
        });
      }

      // Interior & doorway customers (y < 226) Y-sorted with stools, tables, and chef
      if (c.y < 226) {
        const isSeated =
          c.state === 'SEATED_DECIDING' ||
          c.state === 'WAITING_ORDER_TAKE' ||
          c.state === 'WAITING_FOOD' ||
          c.state === 'EATING';
        const customerSortY = isSeated
          ? c.seatIndex === 0 || c.seatIndex === 1
            ? 168
            : 202
          : c.y;
        layers.push({
          sortY: customerSortY,
          draw: () => {
            this.customerRenderer.renderCustomer(ctx, c, state.elapsedSeconds);
          },
        });
      }
    }

    layers.push({
      sortY: state.chef.y,
      draw: () => {
        this.characterRenderer.render(
          ctx,
          state.chef,
          state.elapsedSeconds,
          carriedSprite,
          isHotDish,
        );
      },
    });

    layers.sort((a, b) => a.sortY - b.sortY);
    for (const layer of layers) {
      layer.draw();
    }
  }

  private drawSidewalkCustomers(
    ctx: CanvasRenderingContext2D,
    state: DinerRenderState,
  ): void {
    const sidewalkCustomers = (state.customers ?? [])
      .filter((c) => c.y >= 226)
      .sort((a, b) => a.y - b.y);
    for (const c of sidewalkCustomers) {
      this.customerRenderer.renderCustomer(ctx, c, state.elapsedSeconds);
    }
  }

  private drawStorefrontAndNeon(
    ctx: CanvasRenderingContext2D,
    isOpen: boolean,
    neonIntensity: number,
    elapsedSeconds: number,
  ): void {
    // Storefront Metal Rolling Shutter & Concrete Base (left & right of doorway)
    for (const [sx, sw] of [
      [24, 188],
      [268, 188],
    ] as const) {
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(sx, 213, sw, 14);
      ctx.fillStyle = PALETTE.steelDeep;
      ctx.fillRect(sx + 1, 214, sw - 2, 12);
      // Corrugated shutter ribs
      for (let rx = sx + 3; rx < sx + sw - 4; rx += 8) {
        ctx.fillStyle = PALETTE.steelShadow;
        ctx.fillRect(rx, 215, 6, 4);
        ctx.fillStyle = PALETTE.steelBase;
        ctx.fillRect(rx, 215, 6, 1);
      }
    }

    // Storefront Doorway Threshold & Welcome Mat
    ctx.fillStyle = PALETTE.outlineInk;
    ctx.fillRect(216, 218, 48, 9);
    ctx.fillStyle = PALETTE.woodShadow;
    ctx.fillRect(218, 219, 44, 7);
    ctx.fillStyle = '#8c2d2d';
    ctx.fillRect(223, 220, 34, 4);
    ctx.fillStyle = '#b34242';
    ctx.fillRect(224, 220, 32, 1);

    // Striped Thai Diner Awning with Scallop Rim & Breeze Sway Shadow
    for (let x = 24; x < 456; x += 12) {
      const isCrimson = (x / 12) % 2 === 0;
      ctx.fillStyle = isCrimson ? '#7a2232' : '#d8c5a0';
      ctx.fillRect(x, 205, 12, 9);
      ctx.fillStyle = isCrimson ? '#9e2e42' : '#ebe0c7';
      ctx.fillRect(x, 205, 12, 2);
      ctx.fillStyle = isCrimson ? '#521520' : '#a89674';
      ctx.fillRect(x, 213, 12, 2);
    }

    // Swaying Open / Close Flip Sign beside Doorway
    const signSway = Math.round(Math.sin(elapsedSeconds * 2.1) * 0.7);
    const signX = 221 + signSway;
    const signY = 208;
    ctx.fillStyle = PALETTE.outlineInk;
    ctx.fillRect(signX - 1, signY - 1, 40, 15);
    ctx.fillStyle = isOpen ? '#093036' : '#381220';
    ctx.fillRect(signX, signY, 38, 13);
    ctx.fillStyle = isOpen ? PALETTE.neonCyan : PALETTE.neonMagenta;
    ctx.fillRect(signX, signY, 38, 1);
    ctx.fillRect(signX, signY + 12, 38, 1);
    ctx.fillRect(signX, signY, 1, 13);
    ctx.fillRect(signX + 37, signY, 1, 13);

    ctx.font = 'bold 6px "Pixelify Sans", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isOpen ? PALETTE.neonCyanBright : PALETTE.neonMagentaBright;
    ctx.fillText(isOpen ? 'OPEN' : 'CLOSED', signX + 19, signY + 7);

    // Dual-Layer Glowing Thai Neon Signboard ("ร้านตามสั่ง • LAST ORDER")
    const flicker =
      Math.sin(elapsedSeconds * 19.3) * Math.sin(elapsedSeconds * 4.7) > -0.82;
    const neonLit = neonIntensity > 0.25 && flicker;
    const bx = 160;
    const by = 188;
    const bw = 160;
    const bh = 20;

    // Outer neon bloom halo behind signboard
    if (neonLit) {
      ctx.fillStyle = `rgba(255, 59, 139, ${(neonIntensity * 0.18).toFixed(3)})`;
      ctx.fillRect(bx - 5, by - 4, bw + 10, bh + 8);
      ctx.fillStyle = `rgba(53, 232, 255, ${(neonIntensity * 0.12).toFixed(3)})`;
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    }

    // Metal backing & dual neon border
    ctx.fillStyle = '#0c091a';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = neonLit ? PALETTE.neonMagenta : '#4d1b33';
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by + bh - 1, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillRect(bx + bw - 1, by, 1, bh);

    ctx.fillStyle = neonLit ? PALETTE.neonCyan : '#224754';
    ctx.fillRect(bx + 2, by + 2, bw - 4, 1);
    ctx.fillRect(bx + 2, by + bh - 3, bw - 4, 1);

    // Dual-layer neon tube text (soft glow shadow + crisp bright core)
    ctx.font = 'bold 7px "Pixelify Sans", "Prompt", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (neonLit) {
      ctx.fillStyle = PALETTE.neonMagenta;
      ctx.fillText('ร้านตามสั่ง • LAST ORDER', bx + bw / 2 + 1, by + 11);
      ctx.fillStyle = PALETTE.neonCyanBright;
      ctx.fillText('ร้านตามสั่ง • LAST ORDER', bx + bw / 2, by + 10);
    } else {
      ctx.fillStyle = '#3f5a66';
      ctx.fillText('ร้านตามสั่ง • LAST ORDER', bx + bw / 2, by + 10);
    }
  }

  private drawStreetAndPuddles(
    ctx: CanvasRenderingContext2D,
    isOpen: boolean,
    neonIntensity: number,
    elapsedSeconds: number,
  ): void {
    // Sidewalk & Thai Red-and-White Curb (y: 226..248)
    for (let x = 0; x < WORLD_WIDTH; x += 48) {
      ctx.drawImage(this.atlas.sidewalkTile, x, 226);
    }

    // Metal storm drain grates along curb
    for (const gx of [122, 344]) {
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(gx, 240, 20, 5);
      ctx.fillStyle = PALETTE.steelDeep;
      for (let sl = gx + 2; sl < gx + 19; sl += 3) {
        ctx.fillRect(sl, 241, 2, 3);
      }
    }

    // Potted Ferns flanking storefront
    ctx.drawImage(this.atlas.pottedFernSprite, 184, 217);
    ctx.drawImage(this.atlas.pottedFernSprite, 282, 217);

    // Sleeping Stray Alley Cat on Cardboard Box near left sidewalk corner
    const catTwitch = Math.sin(elapsedSeconds * 2.4) > 0.65;
    const catSprite = catTwitch
      ? this.atlas.alleyCatFrames[1]
      : this.atlas.alleyCatFrames[0];
    ctx.drawImage(catSprite, 44, 224);

    // Cracked Dark-Indigo Wet Midnight Asphalt Road (y: 248..304)
    ctx.fillStyle = PALETTE.asphaltBase;
    ctx.fillRect(0, 248, WORLD_WIDTH, 56);
    ctx.fillStyle = PALETTE.asphaltDeep;
    ctx.fillRect(0, 248, WORLD_WIDTH, 4);

    // Asphalt micro-cracks & aggregate speckles
    ctx.fillStyle = PALETTE.asphaltCrack;
    for (let cx = 24; cx < WORLD_WIDTH; cx += 64) {
      ctx.fillRect(cx, 256, 12, 1);
      ctx.fillRect(cx + 10, 257, 7, 1);
      ctx.fillRect(cx + 16, 258, 4, 1);
      ctx.fillRect(cx + 30, 289, 10, 1);
      ctx.fillRect(cx + 38, 290, 5, 1);
    }
    ctx.fillStyle = PALETTE.asphaltGravel;
    for (let gx = 10; gx < WORLD_WIDTH; gx += 19) {
      ctx.fillRect(gx, 253 + ((gx * 3) % 44), 1, 1);
    }

    // Center dashed yellow road stripe
    ctx.fillStyle = PALETTE.roadStripeYellow;
    for (let x = 8; x < WORLD_WIDTH; x += 34) {
      ctx.fillRect(x, 273, 18, 2);
      ctx.fillStyle = '#9e7220';
      ctx.fillRect(x, 275, 18, 1);
      ctx.fillStyle = PALETTE.roadStripeYellow;
    }

    // Rainwater Puddles Mirroring Pink/Cyan/Amber Neon Reflections
    const shimmerA = Math.floor(elapsedSeconds * 4.5) % 2 === 0;
    const shimmerB = Math.floor(elapsedSeconds * 3.1 + 1) % 2 === 0;
    const puddles: readonly { x: number; y: number; w: number; h: number }[] = [
      { x: 174, y: 256, w: 54, h: 8 },
      { x: 254, y: 254, w: 60, h: 9 },
      { x: 386, y: 258, w: 46, h: 7 },
    ];

    for (const p of puddles) {
      ctx.fillStyle = PALETTE.puddleBase;
      ctx.fillRect(p.x + 3, p.y, p.w - 6, p.h);
      ctx.fillRect(p.x, p.y + 2, p.w, p.h - 4);
      ctx.fillStyle = '#263254';
      ctx.fillRect(p.x + 4, p.y + 1, p.w - 8, 1);

      if (neonIntensity > 0.25) {
        const pinkAlpha = (neonIntensity * 0.52).toFixed(2);
        const cyanAlpha = (neonIntensity * 0.45).toFixed(2);
        const amberAlpha = (neonIntensity * 0.42).toFixed(2);
        const scanOffset = Math.floor(elapsedSeconds * 6) % 3;

        ctx.fillStyle = shimmerA
          ? `rgba(255, 59, 139, ${pinkAlpha})`
          : `rgba(53, 232, 255, ${cyanAlpha})`;
        ctx.fillRect(p.x + 8 + scanOffset, p.y + 2, p.w - 20, 2);

        ctx.fillStyle = isOpen
          ? `rgba(53, 232, 255, ${cyanAlpha})`
          : `rgba(255, 194, 89, ${amberAlpha})`;
        ctx.fillRect(p.x + (shimmerB ? 15 : 10), p.y + 4, p.w - 24, 1);

        ctx.fillStyle = `rgba(255, 243, 196, ${(neonIntensity * 0.28).toFixed(2)})`;
        ctx.fillRect(p.x + 12 + ((scanOffset + 1) % 3), p.y + 6, Math.max(8, p.w - 34), 1);

        // Streetlamp puddle reflection near x=386
        if (p.x > 350) {
          ctx.fillStyle = `rgba(255, 194, 89, ${amberAlpha})`;
          ctx.fillRect(p.x + 11, p.y + 3, 20, 2);
          ctx.fillStyle = `rgba(254, 243, 199, ${(neonIntensity * 0.34).toFixed(2)})`;
          ctx.fillRect(p.x + 15 + (shimmerA ? 1 : 0), p.y + 3, 8, 1);
        }
      }
    }
  }

  private drawTrafficAndUtilityPole(
    ctx: CanvasRenderingContext2D,
    lampGlow: number,
    elapsedSeconds: number,
  ): void {
    // Passing 16-bit Motorbikes and Bangkok Green-Yellow / Pink Taxis
    for (const v of this.vehicles) {
      const vx = Math.round(v.x);
      const vy = Math.round(v.y);

      if (v.kind === 'motorbike') {
        if (lampGlow > 0.28) {
          ctx.fillStyle = 'rgba(254, 243, 166, 0.2)';
          const beamX = v.direction === 1 ? vx + 18 : vx - 30;
          ctx.fillRect(beamX, vy + 3, 30, 9);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
          const tailX = v.direction === 1 ? vx - 12 : vx + 18;
          ctx.fillRect(tailX, vy + 7, 12, 3);
        }
        const sprite =
          v.direction === 1
            ? this.atlas.motorbikeRightSprite
            : this.atlas.motorbikeLeftSprite;
        ctx.drawImage(sprite, vx, vy);
      } else {
        if (lampGlow > 0.28) {
          ctx.fillStyle = 'rgba(254, 243, 166, 0.22)';
          const beamX = v.direction === 1 ? vx + 39 : vx - 44;
          ctx.fillRect(beamX, vy + 5, 44, 11);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
          const tailX = v.direction === 1 ? vx - 14 : vx + 39;
          ctx.fillRect(tailX, vy + 9, 14, 4);
        }
        const sprite =
          v.kind === 'taxi_green'
            ? v.direction === 1
              ? this.atlas.taxiGreenRightSprite
              : this.atlas.taxiGreenLeftSprite
            : v.direction === 1
              ? this.atlas.taxiPinkRightSprite
              : this.atlas.taxiPinkLeftSprite;
        ctx.drawImage(sprite, vx, vy);
      }
    }

    // Weathered Concrete Utility Pole + Ceramic Insulators + Streetlamp (right sidewalk)
    const poleX = 430;
    ctx.fillStyle = PALETTE.outlineInk;
    ctx.fillRect(poleX - 1, 90, 8, 150);
    ctx.fillStyle = PALETTE.sidewalkDark;
    ctx.fillRect(poleX, 92, 6, 146);
    ctx.fillStyle = PALETTE.sidewalkLight;
    ctx.fillRect(poleX + 1, 92, 2, 146);
    // Crossbar & ceramic insulators
    ctx.fillStyle = PALETTE.steelDeep;
    ctx.fillRect(poleX - 10, 102, 26, 3);
    ctx.fillStyle = PALETTE.steelSpec;
    ctx.fillRect(poleX - 8, 99, 2, 3);
    ctx.fillRect(poleX + 12, 99, 2, 3);

    // Curved streetlamp arm & bulb housing
    ctx.fillStyle = PALETTE.steelShadow;
    ctx.fillRect(poleX - 20, 170, 22, 3);
    ctx.fillRect(poleX - 24, 172, 6, 3);
    ctx.fillStyle = lampGlow > 0.3 ? PALETTE.tungstenCore : PALETTE.steelSpec;
    ctx.fillRect(poleX - 23, 175, 5, 2);

    // Tangled Black Overhead Electrical Wires Swaying Gently in the Midnight Breeze
    const wireSway = Math.sin(elapsedSeconds * 1.4) * 1.6;
    ctx.strokeStyle = '#090812';
    ctx.lineWidth = 1;
    const wireOffsets = [
      [0, 100, 12],
      [2, 101, 18],
      [-2, 103, 24],
    ] as const;
    for (const [startOff, baseY, sag] of wireOffsets) {
      ctx.beginPath();
      ctx.moveTo(0, baseY + startOff);
      ctx.quadraticCurveTo(
        220,
        baseY + sag + wireSway,
        poleX + 2,
        baseY + startOff,
      );
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(poleX + 4, baseY + startOff);
      ctx.quadraticCurveTo(
        poleX + 28,
        baseY + sag * 0.5 + wireSway,
        WORLD_WIDTH,
        baseY + startOff + 3,
      );
      ctx.stroke();
    }
  }

  private drawLightingAtmosphere(
    ctx: CanvasRenderingContext2D,
    lighting: AmbientLightingState,
    isOpen: boolean,
    elapsedSeconds: number,
  ): void {
    // 1. Time-of-day atmospheric color wash
    ctx.fillStyle = lighting.ambientOverlayColor;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // 2. Late afternoon sun shafts (16:00 -> 18:00)
    if (lighting.sunWarmth > 0.08) {
      ctx.fillStyle = `rgba(255, 194, 108, ${(lighting.sunWarmth * 0.16).toFixed(3)})`;
      ctx.fillRect(216, 152, 48, 86);
      ctx.fillRect(0, 226, WORLD_WIDTH, 78);
    }

    // 3. Three Hanging Conical-Shade Tungsten Bulbs (with gentle breeze sway)
    const bulbPositions: readonly [number, number][] = [
      [110, 96],
      [240, 134],
      [352, 174],
    ];
    for (let i = 0; i < bulbPositions.length; i += 1) {
      const pos = bulbPositions[i];
      if (!pos) {
        continue;
      }
      const [bx, by] = pos;
      const sway = Math.round(Math.sin(elapsedSeconds * 1.9 + i * 1.4) * 1.1);
      const lx = bx + sway;

      // Cord + conical metal shade + glowing bulb
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(lx, by - 14, 1, 8);
      ctx.fillStyle = PALETTE.steelDeep;
      ctx.fillRect(lx - 5, by - 6, 11, 3);
      ctx.fillStyle = PALETTE.steelLight;
      ctx.fillRect(lx - 3, by - 7, 7, 1);
      ctx.fillStyle =
        lighting.lampGlow > 0.25 ? PALETTE.tungstenCore : PALETTE.plateShadow;
      ctx.fillRect(lx - 1, by - 3, 3, 2);
    }

    // 4. Volumetric Radial Golden-Amber Light Pools ('lighter' additive pass)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (lighting.lampGlow > 0.2) {
      const pools: readonly [number, number, number][] = [
        [110, 108, 56],
        [240, 146, 66],
        [352, 186, 60],
        [92, 180, 44],
        [222, 180, 46],
        [240, 214, 50], // storefront entrance tungsten spill
        [408, 212, 58], // streetlamp pool on sidewalk & curb
      ];
      pools.forEach(([cx, cy, radius], idx) => {
        const flicker = 0.94 + Math.sin(elapsedSeconds * 7.5 + idx * 2.1) * 0.06;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
        grad.addColorStop(
          0,
          `rgba(255, 214, 128, ${(lighting.lampGlow * flicker * 0.27).toFixed(3)})`,
        );
        grad.addColorStop(
          0.52,
          `rgba(232, 126, 36, ${(lighting.lampGlow * flicker * 0.12).toFixed(3)})`,
        );
        grad.addColorStop(1, 'rgba(232, 126, 36, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle warm stove pilot glow in kitchen corner
      const stoveGrad = ctx.createRadialGradient(360, 62, 2, 360, 62, 42);
      stoveGrad.addColorStop(0, `rgba(251, 146, 60, ${(lighting.lampGlow * 0.22).toFixed(3)})`);
      stoveGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = stoveGrad;
      ctx.beginPath();
      ctx.arc(360, 62, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neon sign bloom onto sidewalk & doorway
    if (lighting.neonIntensity > 0.28) {
      const pulse = 0.88 + Math.sin(elapsedSeconds * 5.2) * 0.12;
      const neonGrad = ctx.createRadialGradient(240, 206, 8, 240, 214, 92);
      const rgb = isOpen ? '53, 232, 255' : '255, 59, 139';
      neonGrad.addColorStop(
        0,
        `rgba(${rgb}, ${(lighting.neonIntensity * pulse * 0.18).toFixed(3)})`,
      );
      neonGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = neonGrad;
      ctx.fillRect(140, 168, 200, 96);
    }

    // Floating dust motes / fireflies / warm streetlamp embers
    for (const m of this.motes) {
      const mx = Math.round(
        m.baseX + Math.sin(elapsedSeconds * m.speed + m.phase) * 5,
      );
      const my = Math.round(
        m.baseY + Math.cos(elapsedSeconds * m.speed * 0.8 + m.phase) * 3,
      );
      const alpha =
        0.25 + 0.35 * Math.abs(Math.sin(elapsedSeconds * 1.8 + m.phase));
      ctx.fillStyle = m.warm
        ? `rgba(255, 224, 130, ${alpha.toFixed(2)})`
        : `rgba(158, 244, 255, ${(alpha * 0.75).toFixed(2)})`;
      ctx.fillRect(mx, my, 1, 1);
    }

    ctx.restore();
  }

  private drawCookingFxAndCallouts(
    ctx: CanvasRenderingContext2D,
    state: DinerRenderState,
  ): void {
    // 1. Volumetric Smoke Physics (Golden Wok Hei Aroma drifting out doorway, Burnt Smoke, Steam)
    const smokeParticles = state.smokeParticles ?? [];
    for (const p of smokeParticles) {
      const lifeRatio = 1 - p.age / p.maxAge;
      const alpha = Math.max(0, Math.min(1, lifeRatio * 0.72));
      const sx = Math.round(p.x);
      const sy = Math.round(p.y);
      const sz = Math.round(p.size + (1 - lifeRatio) * 2.5);

      if (p.kind === 'golden_aroma') {
        ctx.fillStyle = `rgba(251, 191, 36, ${(alpha * 0.55).toFixed(2)})`;
        ctx.fillRect(sx - 1, sy - 1, sz + 2, sz + 2);
        ctx.fillStyle = `rgba(255, 243, 196, ${(alpha * 0.75).toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
        if (Math.floor((p.age + p.x) * 6) % 3 === 0) {
          ctx.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
          ctx.fillRect(sx + sz, sy - 1, 1, 1);
        }
      } else if (p.kind === 'burnt_dark') {
        ctx.fillStyle = `rgba(41, 37, 52, ${(alpha * 0.85).toFixed(2)})`;
        ctx.fillRect(sx - 1, sy - 1, sz + 2, sz + 2);
        ctx.fillStyle = `rgba(75, 85, 99, ${(alpha * 0.65).toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
      } else {
        ctx.fillStyle = `rgba(241, 245, 249, ${(alpha * 0.7).toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
      }
    }

    // 2. Wok Hei Flame Burst Particles
    const flameParticles = state.flameParticles ?? [];
    for (const f of flameParticles) {
      const lifeRatio = 1 - f.age / f.maxAge;
      const fx = Math.round(f.x);
      const fy = Math.round(f.y);
      ctx.fillStyle =
        lifeRatio > 0.65
          ? '#fffbeb'
          : lifeRatio > 0.35
            ? PALETTE.wokFlameYellow
            : PALETTE.wokFlameOrange;
      ctx.fillRect(fx, fy, f.size, f.size);
    }

    // 3. Soup Boiler World-Space Simmer Progress Bar
    if (state.boiler) {
      const b = state.boiler;
      const bx = 236;
      const by = 34;
      const bw = 46;
      const bh = 6;
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#141028';
      ctx.fillRect(bx, by, bw, bh);

      // Peak boil green/gold target band
      const peakX = bx + Math.round(b.peakStart * bw);
      const peakW = Math.max(4, Math.round((b.peakEnd - b.peakStart) * bw));
      ctx.fillStyle = '#14532d';
      ctx.fillRect(peakX, by + 1, peakW, bh - 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(peakX, by, peakW, 1);

      // Current progress bar fill
      const clampedProg = Math.min(1, b.progress);
      const fillW = Math.round(clampedProg * bw);
      const inPeak = b.progress >= b.peakStart && b.progress <= b.peakEnd;
      ctx.fillStyle = b.overboiled
        ? '#ef4444'
        : inPeak
          ? '#fde047'
          : '#38bdf8';
      ctx.fillRect(bx, by + 1, fillW, bh - 2);
    }

    // 4. Floating Crisp Pixel Callouts
    const callouts = state.callouts ?? [];
    const lang = state.language ?? 'th';
    for (const c of callouts) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      let label = '';
      let color = '#fef08a';
      if (c.kind === 'wok_hei') {
        label = lang === 'th' ? 'กลิ่นหอม WOK HEI!' : 'WOK HEI!';
        color = '#fde047';
      } else if (c.kind === 'burnt') {
        label = lang === 'th' ? 'ไหม้!' : 'BURNT!';
        color = '#f87171';
      } else if (c.kind === 'boil_peak') {
        label = lang === 'th' ? 'เดือดได้ที่!' : 'PEAK BOIL!';
        color = '#4ade80';
      } else if (c.kind === 'drink_perfect') {
        label = lang === 'th' ? 'ชงเป๊ะ!' : 'PERFECT!';
        color = '#67e8f9';
      } else {
        label = lang === 'th' ? 'จัดจานแล้ว!' : 'PLATED!';
        color = '#fed7aa';
      }

      ctx.font = 'bold 7px "Pixelify Sans", "Prompt", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillText(label, cx + 1, cy + 1);
      ctx.fillStyle = color;
      ctx.fillText(label, cx, cy);
    }

    // 5. Floating Service Payment / Tip / Reputation Callouts
    const serviceCallouts = state.serviceCallouts ?? [];
    for (const sc of serviceCallouts) {
      const sx = Math.round(sc.x);
      const sy = Math.round(sc.y);
      const color =
        sc.tone === 'gold'
          ? '#fde047'
          : sc.tone === 'emerald'
            ? '#4ade80'
            : sc.tone === 'crimson'
              ? '#f87171'
              : '#67e8f9';
      ctx.font = 'bold 7px "Pixelify Sans", "Prompt", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillText(sc.text, sx + 1, sy + 1);
      ctx.fillStyle = color;
      ctx.fillText(sc.text, sx, sy);
    }
  }

  private drawActiveStationHighlight(
    ctx: CanvasRenderingContext2D,
    stationId: StationId,
    elapsedSeconds: number,
  ): void {
    const station = STATIONS.find((s) => s.id === stationId);
    if (!station) {
      return;
    }

    const { x, y, width, height } = station.bounds;
    const blink = Math.floor(elapsedSeconds * 5) % 2 === 0;
    const strokeColor = blink ? PALETTE.highlightAmber : PALETTE.highlightCream;

    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.fillRect(x - 1, y - 1, width + 2, height + 2);

    ctx.fillStyle = strokeColor;
    const bracketLen = 7;
    // Top-left corner
    ctx.fillRect(x - 2, y - 2, bracketLen, 1);
    ctx.fillRect(x - 2, y - 2, 1, bracketLen);
    // Top-right corner
    ctx.fillRect(x + width + 2 - bracketLen, y - 2, bracketLen, 1);
    ctx.fillRect(x + width + 1, y - 2, 1, bracketLen);
    // Bottom-left corner
    ctx.fillRect(x - 2, y + height + 1, bracketLen, 1);
    ctx.fillRect(x - 2, y + height + 2 - bracketLen, 1, bracketLen);
    // Bottom-right corner
    ctx.fillRect(x + width + 2 - bracketLen, y + height + 1, bracketLen, 1);
    ctx.fillRect(x + width + 1, y + height + 2 - bracketLen, 1, bracketLen);
  }
}
