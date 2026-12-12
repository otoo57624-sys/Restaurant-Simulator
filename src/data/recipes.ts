import { IngredientId } from './ingredients';

export type CookingStationType = 'wok' | 'boiler' | 'drink';

export type RecipeId =
  | 'pad_kra_pao'
  | 'thai_fried_rice'
  | 'thai_omelette'
  | 'tom_yum_mama'
  | 'thai_iced_tea'
  | 'thai_iced_coffee';

export type SpiceLevel = 'mild' | 'medium' | 'hellfire';

export interface RecipeDefinition {
  readonly id: RecipeId;
  readonly station: CookingStationType;
  readonly category: 'main' | 'special' | 'drink';
  readonly ingredients: readonly IngredientId[];
  readonly basePriceThb: number;
  readonly supportsSpice: boolean;
  readonly supportsFriedEgg: boolean;
  readonly heatSensitivity: number; // 1.0 = normal, 1.35 = high
}

export const RECIPES: readonly RecipeDefinition[] = [
  {
    id: 'pad_kra_pao',
    station: 'wok',
    category: 'main',
    ingredients: [
      'minced_pork',
      'jasmine_rice',
      'holy_basil',
      'chili_garlic',
      'fish_oyster_sauce',
      'egg',
    ],
    basePriceThb: 60,
    supportsSpice: true,
    supportsFriedEgg: true,
    heatSensitivity: 1.15,
  },
  {
    id: 'thai_fried_rice',
    station: 'wok',
    category: 'main',
    ingredients: [
      'jasmine_rice',
      'chicken',
      'egg',
      'spring_onion_kale',
      'dark_soy_sugar',
    ],
    basePriceThb: 55,
    supportsSpice: false,
    supportsFriedEgg: true,
    heatSensitivity: 1.35,
  },
  {
    id: 'thai_omelette',
    station: 'wok',
    category: 'main',
    ingredients: ['egg', 'jasmine_rice', 'minced_pork', 'fish_oyster_sauce'],
    basePriceThb: 45,
    supportsSpice: false,
    supportsFriedEgg: false,
    heatSensitivity: 1.05,
  },
  {
    id: 'tom_yum_mama',
    station: 'boiler',
    category: 'special',
    ingredients: [
      'instant_noodles',
      'crispy_pork',
      'egg',
      'chili_garlic',
      'holy_basil',
    ],
    basePriceThb: 95,
    supportsSpice: true,
    supportsFriedEgg: false,
    heatSensitivity: 1.1,
  },
  {
    id: 'thai_iced_tea',
    station: 'drink',
    category: 'drink',
    ingredients: ['thai_tea_leaf', 'condensed_milk_ice'],
    basePriceThb: 35,
    supportsSpice: false,
    supportsFriedEgg: false,
    heatSensitivity: 0.85,
  },
  {
    id: 'thai_iced_coffee',
    station: 'drink',
    category: 'drink',
    ingredients: ['roasted_coffee', 'condensed_milk_ice'],
    basePriceThb: 35,
    supportsSpice: false,
    supportsFriedEgg: false,
    heatSensitivity: 0.85,
  },
];

export const RECIPE_BY_ID: Record<RecipeId, RecipeDefinition> = {
  pad_kra_pao: RECIPES[0]!,
  thai_fried_rice: RECIPES[1]!,
  thai_omelette: RECIPES[2]!,
  tom_yum_mama: RECIPES[3]!,
  thai_iced_tea: RECIPES[4]!,
  thai_iced_coffee: RECIPES[5]!,
};
