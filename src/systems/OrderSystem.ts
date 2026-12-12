import { ARCHETYPE_BY_ID, CustomerArchetypeId } from '../data/customerArchetypes';
import { RECIPE_BY_ID, RecipeId, SpiceLevel } from '../data/recipes';
import { TableStationId } from '../data/stations';
import {
  CookedDishItem,
  CookingSystem,
  MasteryMap,
  QualityBreakdown,
} from './CookingSystem';

export interface LiveOrder {
  readonly id: string;
  readonly orderNumber: number;
  readonly customerId: string;
  readonly archetypeId: CustomerArchetypeId;
  readonly tableId: TableStationId;
  readonly tableNumber: 1 | 2 | 3;
  readonly seatIndex: 0 | 1 | 2 | 3;
  readonly recipeId: RecipeId;
  readonly spiceLevel: SpiceLevel;
  readonly friedEgg: boolean;
  readonly taken: boolean;
  readonly patienceRemaining: number;
  readonly patienceMax: number;
}

export type OrderReactionKind =
  | 'rank_s'
  | 'rank_a'
  | 'rank_b'
  | 'wrong_mod'
  | 'cold_burnt';

export interface OrderEvaluationSummary {
  readonly orderId: string;
  readonly customerId: string;
  readonly archetypeId: CustomerArchetypeId;
  readonly tableNumber: 1 | 2 | 3;
  readonly recipeId: RecipeId;
  readonly breakdown: QualityBreakdown;
  readonly recipeMatched: boolean;
  readonly spiceMatched: boolean;
  readonly eggMatched: boolean;
  readonly accuracyMatched: boolean;
  readonly waitRatio: number;
  readonly basePriceThb: number;
  readonly tipThb: number;
  readonly totalEarnedThb: number;
  readonly reputationDelta: number;
  readonly gainedXp: number;
  readonly unlockedSecretNow: boolean;
  readonly isPhotoOpS: boolean;
  readonly reactionKind: OrderReactionKind;
}

let liveOrderSeq = 1;

function pickWeightedSpice(weights: Record<SpiceLevel, number>): SpiceLevel {
  const roll = Math.random();
  if (roll < weights.mild) {
    return 'mild';
  }
  if (roll < weights.mild + weights.medium) {
    return 'medium';
  }
  return 'hellfire';
}

export class OrderSystem {
  public static createOrderSpec(archetypeId: CustomerArchetypeId): {
    recipeId: RecipeId;
    spiceLevel: SpiceLevel;
    friedEgg: boolean;
  } {
    const cfg = ARCHETYPE_BY_ID[archetypeId];
    const pool = cfg.favoriteRecipes;
    const recipeId =
      pool[Math.floor(Math.random() * pool.length)] ?? 'pad_kra_pao';
    const recipe = RECIPE_BY_ID[recipeId];

    const spiceLevel: SpiceLevel = recipe.supportsSpice
      ? pickWeightedSpice(cfg.spiceWeights)
      : 'mild';
    const friedEgg =
      recipe.supportsFriedEgg && Math.random() < cfg.friedEggChance;

    return {
      recipeId,
      spiceLevel,
      friedEgg,
    };
  }

  public static createLiveOrder(params: {
    customerId: string;
    archetypeId: CustomerArchetypeId;
    tableId: TableStationId;
    seatIndex: 0 | 1 | 2 | 3;
    patienceMax: number;
  }): LiveOrder {
    const spec = OrderSystem.createOrderSpec(params.archetypeId);
    const num = liveOrderSeq;
    liveOrderSeq += 1;

    const tableNumber: 1 | 2 | 3 =
      params.tableId === 'table_1' ? 1 : params.tableId === 'table_2' ? 2 : 3;

    return {
      id: `live_order_${num}_${Date.now()}`,
      orderNumber: num,
      customerId: params.customerId,
      archetypeId: params.archetypeId,
      tableId: params.tableId,
      tableNumber,
      seatIndex: params.seatIndex,
      recipeId: spec.recipeId,
      spiceLevel: spec.spiceLevel,
      friedEgg: spec.friedEgg,
      taken: false,
      patienceRemaining: params.patienceMax,
      patienceMax: params.patienceMax,
    };
  }

  public static evaluateServedDish(
    order: LiveOrder,
    dish: CookedDishItem,
    mastery: MasteryMap,
  ): OrderEvaluationSummary {
    const cfg = ARCHETYPE_BY_ID[order.archetypeId];
    const orderedRecipe = RECIPE_BY_ID[order.recipeId];
    const servedRecipe = RECIPE_BY_ID[dish.recipeId];

    const breakdown = CookingSystem.evaluateQualityBreakdown(dish);
    const recipeMatched = dish.recipeId === order.recipeId;
    const spiceMatched =
      !orderedRecipe.supportsSpice || dish.spiceLevel === order.spiceLevel;
    const eggMatched =
      !orderedRecipe.supportsFriedEgg || dish.friedEgg === order.friedEgg;
    const accuracyMatched = recipeMatched && spiceMatched && eggMatched;

    const waitRatio =
      order.patienceMax > 0
        ? Math.max(0, Math.min(1, order.patienceRemaining / order.patienceMax))
        : 0.5;

    let basePriceThb = orderedRecipe.basePriceThb;
    if (!recipeMatched) {
      basePriceThb = Math.round(servedRecipe.basePriceThb * 0.5);
    } else if (dish.useSecretVariant) {
      basePriceThb += 12;
    }

    let tipThb = 0;
    let reputationDelta = 0;
    let reactionKind: OrderReactionKind = 'rank_b';

    if (dish.burnt || breakdown.rank === 'C') {
      tipThb = 0;
      reputationDelta = -2;
      reactionKind = 'cold_burnt';
    } else if (!recipeMatched) {
      tipThb = 0;
      reputationDelta = -2;
      reactionKind = 'wrong_mod';
    } else if (!accuracyMatched) {
      tipThb = Math.max(0, Math.round(cfg.baseTipThb * 0.25));
      reputationDelta = breakdown.rank === 'S' ? 1 : 0;
      reactionKind = 'wrong_mod';
    } else if (breakdown.rank === 'S') {
      const speedBonus = 0.85 + waitRatio * 0.85;
      tipThb = Math.round(cfg.baseTipThb * cfg.tipMultiplier * speedBonus);
      reputationDelta = order.archetypeId === 'midnight_visitor' ? 4 : 3;
      reactionKind = 'rank_s';
    } else if (breakdown.rank === 'A') {
      const speedBonus = 0.6 + waitRatio * 0.55;
      tipThb = Math.round(cfg.baseTipThb * cfg.tipMultiplier * speedBonus);
      reputationDelta = 2;
      reactionKind = 'rank_a';
    } else {
      tipThb =
        waitRatio >= 0.35
          ? Math.max(3, Math.round(cfg.baseTipThb * 0.45))
          : 0;
      reputationDelta = 1;
      reactionKind = 'rank_b';
    }

    const totalEarnedThb = basePriceThb + tipThb;
    const isPhotoOpS =
      recipeMatched &&
      breakdown.rank === 'S' &&
      !dish.burnt &&
      Math.random() < cfg.photoChanceOnRankS;

    // Grant Dish Mastery XP
    const prevLevel = mastery[dish.recipeId]?.level ?? 1;
    const gainedXp =
      breakdown.rank === 'S'
        ? 45
        : breakdown.rank === 'A'
          ? 32
          : breakdown.rank === 'B'
            ? 20
            : 10;
    const prevXp = mastery[dish.recipeId]?.xp ?? 0;
    const nextLevel =
      prevXp + gainedXp >= 280
        ? 5
        : prevXp + gainedXp >= 170
          ? 4
          : prevXp + gainedXp >= 90
            ? 3
            : prevXp + gainedXp >= 35
              ? 2
              : 1;
    const unlockedSecretNow = prevLevel < 3 && nextLevel >= 3;

    return {
      orderId: order.id,
      customerId: order.customerId,
      archetypeId: order.archetypeId,
      tableNumber: order.tableNumber,
      recipeId: order.recipeId,
      breakdown,
      recipeMatched,
      spiceMatched,
      eggMatched,
      accuracyMatched,
      waitRatio,
      basePriceThb,
      tipThb,
      totalEarnedThb,
      reputationDelta,
      gainedXp,
      unlockedSecretNow,
      isPhotoOpS,
      reactionKind,
    };
  }
}
