import { IngredientFreshnessMap } from '../data/ingredients';
import { RECIPE_BY_ID, RECIPES, RecipeId, SpiceLevel } from '../data/recipes';

export interface PrepTrayItem {
  readonly kind: 'prep_tray';
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly friedEgg: boolean;
  readonly useSecretVariant: boolean;
  readonly baseFreshness: number;
}

export interface QualityBreakdown {
  readonly taste: number;
  readonly freshness: number;
  readonly temperature: number;
  readonly presentation: number;
  readonly total: number;
  readonly rank: 'S' | 'A' | 'B' | 'C';
  readonly hitWokHei: boolean;
  readonly burnt: boolean;
  readonly secretVariantApplied: boolean;
}

export interface CookedDishItem {
  readonly kind: 'cooked_dish';
  readonly uid: string;
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly friedEgg: boolean;
  readonly useSecretVariant: boolean;
  readonly tasteScore: number;
  readonly freshnessScore: number;
  readonly temperature: number; // 100 down to 20
  readonly presentationScore: number;
  readonly hitWokHei: boolean;
  readonly burnt: boolean;
}

export type CarriedItem = PrepTrayItem | CookedDishItem;

export type WokStage = 'HEAT_AND_TOSS' | 'SEASONING_TAP' | 'READY_TO_PLATE';

export interface WokSession {
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly friedEgg: boolean;
  readonly useSecretVariant: boolean;
  readonly baseFreshness: number;
  readonly masteryLevel: number;
  stage: WokStage;
  heatLevel: number; // 0..1.15
  sweetStart: number;
  sweetEnd: number;
  seasoningCursor: number; // 0..1 oscillating
  seasoningDir: 1 | -1;
  targetSeasoning: number; // 0.25 (mild) | 0.5 (medium) | 0.78 (hellfire)
  hitWokHei: boolean;
  burnt: boolean;
  heatAccuracy: number; // 0..100
  seasoningAccuracy: number; // 0..100
  smokeEmitTimer: number;
  comboStreak: number;
}

export interface BoilerSession {
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly useSecretVariant: boolean;
  readonly baseFreshness: number;
  readonly masteryLevel: number;
  progress: number; // 0..1.25 (0.68..0.92 peak boil, >0.98 overcook)
  readonly peakStart: number;
  readonly peakEnd: number;
  bubbleTimer: number;
  overboiled: boolean;
}

export type DrinkStage = 'SCOOP_ICE' | 'POUR_BASE' | 'SWIRL_MILK' | 'READY_TO_SERVE';

export interface DrinkSession {
  readonly recipeId: RecipeId;
  readonly useSecretVariant: boolean;
  readonly baseFreshness: number;
  readonly masteryLevel: number;
  stage: DrinkStage;
  cursor: number; // 0..1
  cursorDir: 1 | -1;
  iceScore: number;
  pourScore: number;
  swirlScore: number;
}

export interface PracticeTicket {
  readonly id: string;
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly friedEgg: boolean;
  readonly labelIndex: number;
}

export interface DishMasteryProgress {
  readonly level: number; // 1..5
  readonly xp: number;
  readonly xpToNext: number;
  readonly cookedCount: number;
}

export type MasteryMap = Record<RecipeId, DishMasteryProgress>;

export interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  kind: 'golden_aroma' | 'burnt_dark' | 'steam_white';
}

export interface FlameParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  age: number;
  maxAge: number;
  kind: 'wok_hei' | 'burnt' | 'boil_peak' | 'drink_perfect' | 'plated';
}

export interface DishEvaluationResult {
  readonly recipeId: RecipeId;
  readonly breakdown: QualityBreakdown;
  readonly matchedTicket: boolean;
  readonly gainedXp: number;
  readonly newMasteryLevel: number;
  readonly unlockedSecretNow: boolean;
  readonly feedbackKey:
    | 'rank_s_wok_hei'
    | 'rank_s_clean'
    | 'rank_a'
    | 'rank_b'
    | 'rank_c_burnt'
    | 'rank_c_cold';
}

export interface CookingEvents {
  readonly sizzleTick: boolean;
  readonly sizzleIntensity: number;
  readonly wokHeiFlame: boolean;
  readonly wokClank: boolean;
  readonly burntBurst: boolean;
  readonly boilerBubble: boolean;
  readonly drinkPour: boolean;
  readonly iceClink: boolean;
  readonly serviceBell: boolean;
}

export const MASTERY_XP_THRESHOLDS = [0, 100, 240, 420, 650] as const; // Lv 1..5

export function createInitialMasteryMap(): MasteryMap {
  const map = {} as MasteryMap;
  for (const r of RECIPES) {
    map[r.id] = {
      level: 1,
      xp: 0,
      xpToNext: MASTERY_XP_THRESHOLDS[1],
      cookedCount: 0,
    };
  }
  return map;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computeDishFreshness(
  recipeId: RecipeId,
  freshnessMap: IngredientFreshnessMap,
): number {
  const recipe = RECIPE_BY_ID[recipeId];
  let sum = 0;
  for (const ing of recipe.ingredients) {
    sum += freshnessMap[ing] ?? 95;
  }
  return Math.round(sum / Math.max(1, recipe.ingredients.length));
}

function createRandomTicket(index: number): PracticeTicket {
  const recipe = RECIPES[index % RECIPES.length]!;
  const spiceChoices: readonly SpiceLevel[] = ['mild', 'medium', 'hellfire'];
  const spiceLevel: SpiceLevel = recipe.supportsSpice
    ? spiceChoices[(index * 2 + Math.floor(Math.random() * 3)) % 3]!
    : 'medium';
  const friedEgg = recipe.supportsFriedEgg ? index % 2 === 0 : false;
  return {
    id: `ticket_${Date.now()}_${index}_${Math.floor(Math.random() * 999)}`,
    recipeId: recipe.id,
    spiceLevel,
    friedEgg,
    labelIndex: (index % 99) + 1,
  };
}

/**
 * Core Phase 2 Cooking Simulation Engine.
 * Drives tactile mini-games (Wok Hei, Soup Boiler, Drink Counter),
 * volumetric smoke & flame particle physics, Street Aroma Appeal,
 * 4-pillar quality scoring, and Dish Mastery progression.
 */
export class CookingSystem {
  public carried: CarriedItem | null = null;
  public wok: WokSession | null = null;
  public boiler: BoilerSession | null = null;
  public drink: DrinkSession | null = null;
  public passSlots: CookedDishItem[] = [];
  public tickets: PracticeTicket[] = [
    createRandomTicket(0),
    createRandomTicket(3),
    createRandomTicket(4),
  ];

  public smokeParticles: SmokeParticle[] = [];
  public flameParticles: FlameParticle[] = [];
  public callouts: FloatingCallout[] = [];

  public streetAromaAppeal = 42; // 0..100
  public screenShakeTimer = 0;
  public wokFlameBurstTimer = 0;
  public wokHeiCombo = 0;

  private uidCounter = 1;
  private sizzleTimer = 0;
  private ticketCounter = 5;

  public reset(): void {
    this.carried = null;
    this.wok = null;
    this.boiler = null;
    this.drink = null;
    this.passSlots = [];
    this.smokeParticles = [];
    this.flameParticles = [];
    this.callouts = [];
    this.streetAromaAppeal = 42;
    this.screenShakeTimer = 0;
    this.wokFlameBurstTimer = 0;
    this.wokHeiCombo = 0;
  }

  public createPrepTray(
    recipeId: RecipeId,
    spiceLevel: SpiceLevel,
    friedEgg: boolean,
    useSecretVariant: boolean,
    freshnessMap: IngredientFreshnessMap,
    masteryLevel: number,
  ): PrepTrayItem {
    const canSecret = masteryLevel >= 3 && useSecretVariant;
    return {
      kind: 'prep_tray',
      recipeId,
      spiceLevel,
      friedEgg,
      useSecretVariant: canSecret,
      baseFreshness: computeDishFreshness(recipeId, freshnessMap),
    };
  }

  public pickPrepTray(tray: PrepTrayItem): void {
    this.carried = tray;
  }

  public startWokFromTray(tray: PrepTrayItem, masteryLevel: number): boolean {
    if (this.wok !== null) {
      return false;
    }
    const recipe = RECIPE_BY_ID[tray.recipeId];
    if (recipe.station !== 'wok') {
      return false;
    }

    // Mastery widens the Golden Wok Hei sweet spot smoothly
    const sweetHalfWidth = 0.1 + (masteryLevel - 1) * 0.014;
    const sweetCenter = 0.72;
    const targetSeasoning =
      tray.spiceLevel === 'mild'
        ? 0.24
        : tray.spiceLevel === 'hellfire'
          ? 0.78
          : 0.5;

    this.wok = {
      recipeId: tray.recipeId,
      spiceLevel: tray.spiceLevel,
      friedEgg: tray.friedEgg,
      useSecretVariant: tray.useSecretVariant,
      baseFreshness: tray.baseFreshness,
      masteryLevel,
      stage: 'HEAT_AND_TOSS',
      heatLevel: 0.06,
      sweetStart: clamp(sweetCenter - sweetHalfWidth, 0.48, 0.72),
      sweetEnd: clamp(sweetCenter + sweetHalfWidth, 0.74, 0.9),
      seasoningCursor: 0.15,
      seasoningDir: 1,
      targetSeasoning,
      hitWokHei: false,
      burnt: false,
      heatAccuracy: 0,
      seasoningAccuracy: 0,
      smokeEmitTimer: 0,
      comboStreak: this.wokHeiCombo,
    };
    this.carried = null;
    return true;
  }

  public triggerWokInput(eventsOut: CookingEvents): CookingEvents {
    const events = { ...eventsOut };
    if (!this.wok) {
      return events;
    }

    if (this.wok.stage === 'HEAT_AND_TOSS') {
      const h = this.wok.heatLevel;
      const inSweet = h >= this.wok.sweetStart && h <= this.wok.sweetEnd;
      const overheated = h > 0.93;

      if (inSweet) {
        this.wokHeiCombo += 1;
        this.wok.comboStreak = this.wokHeiCombo;
        this.wok.hitWokHei = true;
        this.wok.heatAccuracy = 100;
        this.wokFlameBurstTimer = 0.68;
        this.screenShakeTimer = 0.28;
        this.streetAromaAppeal = clamp(this.streetAromaAppeal + 22, 0, 100);
        this.spawnWokHeiBurst();
        events.wokHeiFlame = true;
        events.wokClank = true;
      } else if (overheated) {
        this.wokHeiCombo = 0;
        this.wok.comboStreak = 0;
        this.wok.burnt = true;
        this.wok.heatAccuracy = 42;
        this.streetAromaAppeal = clamp(this.streetAromaAppeal - 12, 0, 100);
        this.spawnBurntSmokeCloud();
        events.burntBurst = true;
        events.wokClank = true;
      } else {
        this.wokHeiCombo = 0;
        this.wok.comboStreak = 0;
        const dist =
          h < this.wok.sweetStart
            ? this.wok.sweetStart - h
            : h - this.wok.sweetEnd;
        this.wok.heatAccuracy = Math.round(clamp(88 - dist * 120, 48, 88));
        this.streetAromaAppeal = clamp(this.streetAromaAppeal + 6, 0, 100);
        this.spawnAromaSmokePuff(false);
        events.wokClank = true;
      }

      this.wok.stage = 'SEASONING_TAP';
      return events;
    }

    if (this.wok.stage === 'SEASONING_TAP') {
      const diff = Math.abs(this.wok.seasoningCursor - this.wok.targetSeasoning);
      this.wok.seasoningAccuracy = Math.round(clamp(100 - diff * 145, 45, 100));
      this.wok.stage = 'READY_TO_PLATE';
      events.wokClank = true;
      return events;
    }

    if (this.wok.stage === 'READY_TO_PLATE') {
      if (this.carried !== null) {
        return events;
      }
      const w = this.wok;
      const masteryBonus = (w.masteryLevel - 1) * 2.5 + (w.useSecretVariant ? 4 : 0);
      const tasteRaw =
        w.heatAccuracy * 0.56 +
        w.seasoningAccuracy * 0.44 +
        masteryBonus -
        (w.burnt ? 22 : 0);
      const presentationRaw =
        (w.burnt ? 58 : 88) +
        (w.hitWokHei ? 8 : 0) +
        (w.friedEgg ? 4 : 0) +
        (w.useSecretVariant ? 4 : 0);

      this.carried = {
        kind: 'cooked_dish',
        uid: `dish_${this.uidCounter++}`,
        recipeId: w.recipeId,
        spiceLevel: w.spiceLevel,
        friedEgg: w.friedEgg,
        useSecretVariant: w.useSecretVariant,
        tasteScore: Math.round(clamp(tasteRaw, 25, 100)),
        freshnessScore: w.baseFreshness,
        temperature: 100,
        presentationScore: Math.round(clamp(presentationRaw, 30, 100)),
        hitWokHei: w.hitWokHei,
        burnt: w.burnt,
      };
      this.wok = null;
      this.callouts.push({
        x: 368,
        y: 52,
        vy: -16,
        age: 0,
        maxAge: 1.15,
        kind: 'plated',
      });
      events.serviceBell = true;
      return events;
    }

    return events;
  }

  public startBoilerFromTray(tray: PrepTrayItem, masteryLevel: number): boolean {
    if (this.boiler !== null) {
      return false;
    }
    const recipe = RECIPE_BY_ID[tray.recipeId];
    if (recipe.station !== 'boiler') {
      return false;
    }

    const bonusHalf = (masteryLevel - 1) * 0.018;
    this.boiler = {
      recipeId: tray.recipeId,
      spiceLevel: tray.spiceLevel,
      useSecretVariant: tray.useSecretVariant,
      baseFreshness: tray.baseFreshness,
      masteryLevel,
      progress: 0,
      peakStart: clamp(0.68 - bonusHalf, 0.58, 0.7),
      peakEnd: clamp(0.92 + bonusHalf, 0.9, 0.97),
      bubbleTimer: 0,
      overboiled: false,
    };
    this.carried = null;
    return true;
  }

  public liftBoilerPot(eventsOut: CookingEvents): CookingEvents {
    const events = { ...eventsOut };
    if (!this.boiler || this.carried !== null) {
      return events;
    }

    const b = this.boiler;
    const p = b.progress;
    const inPeak = p >= b.peakStart && p <= b.peakEnd;
    const overboiled = p > 1.02;

    let boilScore = 76;
    if (inPeak) {
      boilScore = 97;
      this.streetAromaAppeal = clamp(this.streetAromaAppeal + 14, 0, 100);
      this.callouts.push({
        x: 260,
        y: 44,
        vy: -15,
        age: 0,
        maxAge: 1.2,
        kind: 'boil_peak',
      });
    } else if (overboiled) {
      boilScore = 54;
      this.streetAromaAppeal = clamp(this.streetAromaAppeal - 8, 0, 100);
    } else if (p < b.peakStart) {
      boilScore = Math.round(clamp(45 + (p / b.peakStart) * 40, 35, 84));
    }

    const masteryBonus = (b.masteryLevel - 1) * 2.5 + (b.useSecretVariant ? 4 : 0);
    const tasteScore = Math.round(clamp(boilScore + masteryBonus, 30, 100));
    const presentationScore = Math.round(
      clamp(overboiled ? 62 : inPeak ? 96 : 82 + (b.useSecretVariant ? 4 : 0), 40, 100),
    );

    this.carried = {
      kind: 'cooked_dish',
      uid: `dish_${this.uidCounter++}`,
      recipeId: b.recipeId,
      spiceLevel: b.spiceLevel,
      friedEgg: false,
      useSecretVariant: b.useSecretVariant,
      tasteScore,
      freshnessScore: b.baseFreshness,
      temperature: 100,
      presentationScore,
      hitWokHei: inPeak,
      burnt: overboiled,
    };
    this.boiler = null;
    events.serviceBell = true;
    return events;
  }

  public startDrinkFromTray(tray: PrepTrayItem, masteryLevel: number): boolean {
    if (this.drink !== null) {
      return false;
    }
    const recipe = RECIPE_BY_ID[tray.recipeId];
    if (recipe.station !== 'drink') {
      return false;
    }
    this.drink = {
      recipeId: tray.recipeId,
      useSecretVariant: tray.useSecretVariant,
      baseFreshness: tray.baseFreshness,
      masteryLevel,
      stage: 'SCOOP_ICE',
      cursor: 0.1,
      cursorDir: 1,
      iceScore: 0,
      pourScore: 0,
      swirlScore: 0,
    };
    this.carried = null;
    return true;
  }

  public triggerDrinkInput(eventsOut: CookingEvents): CookingEvents {
    const events = { ...eventsOut };
    if (!this.drink) {
      return events;
    }

    if (this.drink.stage === 'SCOOP_ICE') {
      const dist = Math.abs(this.drink.cursor - 0.5);
      const bonus = (this.drink.masteryLevel - 1) * 0.02;
      this.drink.iceScore = Math.round(clamp(100 - Math.max(0, dist - bonus) * 145, 58, 100));
      this.drink.stage = 'POUR_BASE';
      this.drink.cursor = 0.15;
      this.drink.cursorDir = 1;
      events.iceClink = true;
      return events;
    }

    if (this.drink.stage === 'POUR_BASE') {
      const dist = Math.abs(this.drink.cursor - 0.5);
      const bonus = (this.drink.masteryLevel - 1) * 0.02;
      this.drink.pourScore = Math.round(clamp(100 - Math.max(0, dist - bonus) * 145, 55, 100));
      this.drink.stage = 'SWIRL_MILK';
      this.drink.cursor = 0.2;
      this.drink.cursorDir = 1;
      events.drinkPour = true;
      return events;
    }

    if (this.drink.stage === 'SWIRL_MILK') {
      const dist = Math.abs(this.drink.cursor - 0.5);
      const bonus = (this.drink.masteryLevel - 1) * 0.02;
      this.drink.swirlScore = Math.round(clamp(100 - Math.max(0, dist - bonus) * 145, 55, 100));
      this.drink.stage = 'READY_TO_SERVE';
      events.drinkPour = true;

      if (this.carried === null) {
        const d = this.drink;
        const masteryBonus = (d.masteryLevel - 1) * 2 + (d.useSecretVariant ? 4 : 0);
        const tasteScore = Math.round(
          clamp(d.iceScore * 0.22 + d.pourScore * 0.43 + d.swirlScore * 0.35 + masteryBonus, 45, 100),
        );
        const presentationScore = Math.round(
          clamp(d.swirlScore * 0.55 + d.iceScore * 0.25 + 20 + (d.useSecretVariant ? 4 : 0), 50, 100),
        );

        this.carried = {
          kind: 'cooked_dish',
          uid: `dish_${this.uidCounter++}`,
          recipeId: d.recipeId,
          spiceLevel: 'medium',
          friedEgg: false,
          useSecretVariant: d.useSecretVariant,
          tasteScore,
          freshnessScore: d.baseFreshness,
          temperature: 100,
          presentationScore,
          hitWokHei: d.iceScore >= 85 && d.pourScore >= 88 && d.swirlScore >= 88,
          burnt: false,
        };
        this.drink = null;
        this.callouts.push({
          x: 342,
          y: 112,
          vy: -14,
          age: 0,
          maxAge: 1.0,
          kind: 'drink_perfect',
        });
        events.serviceBell = true;
      }
      return events;
    }

    return events;
  }

  public placeCarriedOnPass(): boolean {
    if (!this.carried || this.carried.kind !== 'cooked_dish') {
      return false;
    }
    if (this.passSlots.length >= 3) {
      return false;
    }
    this.passSlots.push(this.carried);
    this.carried = null;
    return true;
  }

  public pickFromPass(index: number): boolean {
    if (this.carried !== null) {
      return false;
    }
    const item = this.passSlots[index];
    if (!item) {
      return false;
    }
    this.passSlots.splice(index, 1);
    this.carried = item;
    return true;
  }

  public refreshPracticeTickets(): void {
    this.tickets = [
      createRandomTicket(this.ticketCounter++),
      createRandomTicket(this.ticketCounter++),
      createRandomTicket(this.ticketCounter++),
    ];
  }

  public consumeCarriedDish(): CookedDishItem | null {
    if (this.carried?.kind !== 'cooked_dish') {
      return null;
    }
    const dish = this.carried;
    this.carried = null;
    return dish;
  }

  public static evaluateQualityBreakdown(
    dish: CookedDishItem,
    bonusTaste = 0,
  ): QualityBreakdown {
    const taste = Math.round(clamp(dish.tasteScore + bonusTaste, 0, 100));
    const freshness = Math.round(clamp(dish.freshnessScore, 0, 100));
    const temperature = Math.round(clamp(dish.temperature, 0, 100));
    const presentation = Math.round(clamp(dish.presentationScore, 0, 100));

    const total = Math.round(
      taste * 0.38 + freshness * 0.2 + temperature * 0.22 + presentation * 0.2,
    );

    const rank: 'S' | 'A' | 'B' | 'C' =
      total >= 90 ? 'S' : total >= 78 ? 'A' : total >= 62 ? 'B' : 'C';

    return {
      taste,
      freshness,
      temperature,
      presentation,
      total,
      rank,
      hitWokHei: dish.hitWokHei,
      burnt: dish.burnt,
      secretVariantApplied: dish.useSecretVariant,
    };
  }

  public static applyMasteryXp(
    masteryMap: MasteryMap,
    recipeId: RecipeId,
    gainedXp: number,
  ): MasteryMap {
    const prevMastery = masteryMap[recipeId];
    const newXp = prevMastery.xp + gainedXp;
    let newLevel = prevMastery.level;
    while (
      newLevel < 5 &&
      newXp >= (MASTERY_XP_THRESHOLDS[newLevel] ?? Infinity)
    ) {
      newLevel += 1;
    }
    const nextThreshold =
      newLevel < 5 ? (MASTERY_XP_THRESHOLDS[newLevel] ?? 650) : 650;

    return {
      ...masteryMap,
      [recipeId]: {
        level: newLevel,
        xp: newXp,
        xpToNext: nextThreshold,
        cookedCount: prevMastery.cookedCount + 1,
      },
    };
  }

  public evaluateAndServeDish(
    dishSource: 'carried' | number,
    masteryMap: MasteryMap,
  ): {
    readonly evaluation: DishEvaluationResult;
    readonly updatedMastery: MasteryMap;
  } | null {
    let dish: CookedDishItem | null = null;
    if (dishSource === 'carried') {
      if (this.carried?.kind !== 'cooked_dish') {
        return null;
      }
      dish = this.carried;
      this.carried = null;
    } else {
      const slot = this.passSlots[dishSource];
      if (!slot) {
        return null;
      }
      dish = slot;
      this.passSlots.splice(dishSource, 1);
    }

    // Match against Practice Ticket Board if recipe matches
    const ticketIdx = this.tickets.findIndex((t) => t.recipeId === dish.recipeId);
    let matchedTicket = false;
    let modifierMatchBonus = 0;
    if (ticketIdx !== -1) {
      const ticket = this.tickets[ticketIdx]!;
      matchedTicket = true;
      if (ticket.spiceLevel === dish.spiceLevel) {
        modifierMatchBonus += 3;
      }
      if (ticket.friedEgg === dish.friedEgg) {
        modifierMatchBonus += 3;
      }
      this.tickets.splice(ticketIdx, 1, createRandomTicket(this.ticketCounter++));
    }

    const taste = Math.round(clamp(dish.tasteScore + modifierMatchBonus, 0, 100));
    const freshness = Math.round(clamp(dish.freshnessScore, 0, 100));
    const temperature = Math.round(clamp(dish.temperature, 0, 100));
    const presentation = Math.round(clamp(dish.presentationScore, 0, 100));

    const total = Math.round(
      taste * 0.38 + freshness * 0.2 + temperature * 0.22 + presentation * 0.2,
    );

    const rank: 'S' | 'A' | 'B' | 'C' =
      total >= 90 ? 'S' : total >= 78 ? 'A' : total >= 62 ? 'B' : 'C';

    let feedbackKey: DishEvaluationResult['feedbackKey'] = 'rank_b';
    if (dish.burnt) {
      feedbackKey = 'rank_c_burnt';
    } else if (temperature < 60) {
      feedbackKey = 'rank_c_cold';
    } else if (rank === 'S') {
      feedbackKey = dish.hitWokHei ? 'rank_s_wok_hei' : 'rank_s_clean';
    } else if (rank === 'A') {
      feedbackKey = 'rank_a';
    }

    // Dish Mastery XP award
    const prevMastery = masteryMap[dish.recipeId];
    const gainedXp =
      (rank === 'S' ? 45 : rank === 'A' ? 32 : rank === 'B' ? 22 : 12) +
      (matchedTicket ? 12 : 0);

    const newXp = prevMastery.xp + gainedXp;
    let newLevel = prevMastery.level;
    while (
      newLevel < 5 &&
      newXp >= (MASTERY_XP_THRESHOLDS[newLevel] ?? Infinity)
    ) {
      newLevel += 1;
    }

    const nextThreshold =
      newLevel < 5 ? (MASTERY_XP_THRESHOLDS[newLevel] ?? 650) : 650;

    const updatedMastery: MasteryMap = {
      ...masteryMap,
      [dish.recipeId]: {
        level: newLevel,
        xp: newXp,
        xpToNext: nextThreshold,
        cookedCount: prevMastery.cookedCount + 1,
      },
    };

    return {
      evaluation: {
        recipeId: dish.recipeId,
        breakdown: {
          taste,
          freshness,
          temperature,
          presentation,
          total,
          rank,
          hitWokHei: dish.hitWokHei,
          burnt: dish.burnt,
          secretVariantApplied: dish.useSecretVariant,
        },
        matchedTicket,
        gainedXp,
        newMasteryLevel: newLevel,
        unlockedSecretNow: prevMastery.level < 3 && newLevel >= 3,
        feedbackKey,
      },
      updatedMastery,
    };
  }

  public update(dtSeconds: number): CookingEvents {
    const events = {
      sizzleTick: false,
      sizzleIntensity: 0,
      wokHeiFlame: false,
      wokClank: false,
      burntBurst: false,
      boilerBubble: false,
      drinkPour: false,
      iceClink: false,
      serviceBell: false,
    };

    if (this.screenShakeTimer > 0) {
      this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dtSeconds);
    }
    if (this.wokFlameBurstTimer > 0) {
      this.wokFlameBurstTimer = Math.max(0, this.wokFlameBurstTimer - dtSeconds);
    }

    // Passive decay of Street Aroma Appeal back toward baseline (35)
    if (this.streetAromaAppeal > 35) {
      this.streetAromaAppeal = Math.max(35, this.streetAromaAppeal - dtSeconds * 0.65);
    } else if (this.streetAromaAppeal < 35) {
      this.streetAromaAppeal = Math.min(35, this.streetAromaAppeal + dtSeconds * 0.5);
    }

    // 1. Update Wok Mini-Game
    if (this.wok) {
      const recipe = RECIPE_BY_ID[this.wok.recipeId];
      if (this.wok.stage === 'HEAT_AND_TOSS') {
        const climbRate = 0.34 * recipe.heatSensitivity;
        this.wok.heatLevel += dtSeconds * climbRate;

        // Sizzle audio pulse
        this.sizzleTimer -= dtSeconds;
        if (this.sizzleTimer <= 0) {
          events.sizzleTick = true;
          events.sizzleIntensity = clamp(this.wok.heatLevel, 0.2, 1.0);
          this.sizzleTimer = 0.22;
        }

        // Emit smoke wisps while sizzling; if overheated (> 0.93) emit dark burnt smoke!
        this.wok.smokeEmitTimer -= dtSeconds;
        if (this.wok.smokeEmitTimer <= 0) {
          if (this.wok.heatLevel > 0.93) {
            this.spawnAromaSmokePuff(true);
            this.streetAromaAppeal = clamp(this.streetAromaAppeal - 1.5, 0, 100);
          } else if (this.wok.heatLevel > 0.35) {
            this.spawnAromaSmokePuff(false);
          }
          this.wok.smokeEmitTimer = 0.16;
        }

        // Cap at 1.15 so player clearly sees overheat warning
        if (this.wok.heatLevel >= 1.15) {
          this.wok.heatLevel = 1.15;
          this.wok.burnt = true;
        }
      } else if (this.wok.stage === 'SEASONING_TAP') {
        this.wok.seasoningCursor += this.wok.seasoningDir * dtSeconds * 1.45;
        if (this.wok.seasoningCursor >= 1) {
          this.wok.seasoningCursor = 1;
          this.wok.seasoningDir = -1;
        } else if (this.wok.seasoningCursor <= 0) {
          this.wok.seasoningCursor = 0;
          this.wok.seasoningDir = 1;
        }
      }
    }

    // 2. Update Boiler Autonomous Simmering (~6s real time)
    if (this.boiler) {
      this.boiler.progress = Math.min(1.18, this.boiler.progress + dtSeconds * 0.14);
      if (this.boiler.progress > 1.02) {
        this.boiler.overboiled = true;
      }
      this.boiler.bubbleTimer -= dtSeconds;
      if (this.boiler.bubbleTimer <= 0) {
        if (this.boiler.progress > 0.35) {
          events.boilerBubble = true;
          this.smokeParticles.push({
            x: 256 + (Math.random() - 0.5) * 14,
            y: 50,
            vx: (Math.random() - 0.5) * 4,
            vy: -12 - Math.random() * 6,
            age: 0,
            maxAge: 1.6,
            size: 2,
            kind: this.boiler.overboiled ? 'burnt_dark' : 'steam_white',
          });
        }
        this.boiler.bubbleTimer = this.boiler.progress > 0.65 ? 0.32 : 0.6;
      }
    }

    // 3. Update Drink Counter Cursor
    if (this.drink && this.drink.stage !== 'READY_TO_SERVE') {
      const speed =
        this.drink.stage === 'SCOOP_ICE'
          ? 1.45
          : this.drink.stage === 'POUR_BASE'
            ? 1.65
            : 1.8;
      this.drink.cursor += this.drink.cursorDir * dtSeconds * speed;
      if (this.drink.cursor >= 1) {
        this.drink.cursor = 1;
        this.drink.cursorDir = -1;
      } else if (this.drink.cursor <= 0) {
        this.drink.cursor = 0;
        this.drink.cursorDir = 1;
      }
    }

    // 4. Cool down cooked dishes slowly (faster if carried, slower under Serving Pass heat lamps)
    if (this.carried?.kind === 'cooked_dish') {
      this.carried = {
        ...this.carried,
        temperature: Math.max(25, this.carried.temperature - dtSeconds * 1.4),
      };
    }
    for (let i = 0; i < this.passSlots.length; i += 1) {
      const slot = this.passSlots[i];
      if (slot) {
        this.passSlots[i] = {
          ...slot,
          temperature: Math.max(45, slot.temperature - dtSeconds * 0.45),
        };
      }
    }

    // 5. Update Volumetric Wok Smoke Physics (drifts out through the storefront onto the midnight street!)
    for (let i = this.smokeParticles.length - 1; i >= 0; i -= 1) {
      const p = this.smokeParticles[i]!;
      p.age += dtSeconds;
      if (p.age >= p.maxAge) {
        this.smokeParticles.splice(i, 1);
        continue;
      }

      // Gently guide aroma smoke toward the storefront doorway (x ~ 240, y ~ 230+)
      if (p.kind !== 'steam_white') {
        const targetDoorX = 240;
        const steerX = (targetDoorX - p.x) * 0.16;
        p.vx += (steerX - p.vx * 0.35) * dtSeconds;
        p.vy += (11 - p.vy * 0.4) * dtSeconds; // drifts down across dining room out to street
      }
      p.x += p.vx * dtSeconds + Math.sin(p.age * 4 + i) * 0.12;
      p.y += p.vy * dtSeconds;
    }

    // 6. Update Flame Burst Particles
    for (let i = this.flameParticles.length - 1; i >= 0; i -= 1) {
      const f = this.flameParticles[i]!;
      f.age += dtSeconds;
      if (f.age >= f.maxAge) {
        this.flameParticles.splice(i, 1);
        continue;
      }
      f.x += f.vx * dtSeconds;
      f.y += f.vy * dtSeconds;
      f.vy -= 14 * dtSeconds;
    }

    // 7. Update Floating Pixel Callouts
    for (let i = this.callouts.length - 1; i >= 0; i -= 1) {
      const c = this.callouts[i]!;
      c.age += dtSeconds;
      if (c.age >= c.maxAge) {
        this.callouts.splice(i, 1);
        continue;
      }
      c.y += c.vy * dtSeconds;
    }

    return events;
  }

  private spawnWokHeiBurst(): void {
    // Flame burst particles over wok
    for (let i = 0; i < 16; i += 1) {
      this.flameParticles.push({
        x: 356 + (Math.random() - 0.5) * 26,
        y: 56 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 34,
        vy: -24 - Math.random() * 28,
        age: 0,
        maxAge: 0.42 + Math.random() * 0.25,
        size: Math.random() > 0.4 ? 3 : 2,
      });
    }

    // Golden aromatic smoke puffs drifting out toward the midnight street
    for (let i = 0; i < 12; i += 1) {
      this.smokeParticles.push({
        x: 356 + (Math.random() - 0.5) * 20,
        y: 52 + (Math.random() - 0.5) * 8,
        vx: -24 - Math.random() * 18,
        vy: 14 + Math.random() * 14,
        age: 0,
        maxAge: 4.8 + Math.random() * 1.8,
        size: 3 + (i % 3),
        kind: 'golden_aroma',
      });
    }

    this.callouts.push({
      x: 368,
      y: 44,
      vy: -18,
      age: 0,
      maxAge: 1.45,
      kind: 'wok_hei',
    });
  }

  private spawnBurntSmokeCloud(): void {
    for (let i = 0; i < 12; i += 1) {
      this.smokeParticles.push({
        x: 356 + (Math.random() - 0.5) * 20,
        y: 52,
        vx: -20 - Math.random() * 14,
        vy: 14 + Math.random() * 10,
        age: 0,
        maxAge: 4.4 + Math.random() * 1.4,
        size: 4 + (i % 3),
        kind: 'burnt_dark',
      });
    }

    this.callouts.push({
      x: 368,
      y: 44,
      vy: -14,
      age: 0,
      maxAge: 1.3,
      kind: 'burnt',
    });
  }

  private spawnAromaSmokePuff(burnt: boolean): void {
    this.smokeParticles.push({
      x: 358 + (Math.random() - 0.5) * 18,
      y: 52,
      vx: -16 - Math.random() * 10,
      vy: 10 + Math.random() * 10,
      age: 0,
      maxAge: burnt ? 3.8 : 4.2,
      size: burnt ? 4 : 3,
      kind: burnt ? 'burnt_dark' : 'golden_aroma',
    });
  }
}
