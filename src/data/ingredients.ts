export type IngredientId =
  | 'minced_pork'
  | 'crispy_pork'
  | 'chicken'
  | 'egg'
  | 'jasmine_rice'
  | 'instant_noodles'
  | 'holy_basil'
  | 'chili_garlic'
  | 'spring_onion_kale'
  | 'fish_oyster_sauce'
  | 'dark_soy_sugar'
  | 'thai_tea_leaf'
  | 'roasted_coffee'
  | 'condensed_milk_ice';

export type IngredientCategory =
  | 'protein_staple'
  | 'aromatic_veg'
  | 'seasoning_drink';

export interface IngredientDefinition {
  readonly id: IngredientId;
  readonly category: IngredientCategory;
  readonly defaultFreshness: number; // 0..100
  readonly pixelColorPrimary: string;
  readonly pixelColorAccent: string;
}

export const INGREDIENTS: readonly IngredientDefinition[] = [
  {
    id: 'minced_pork',
    category: 'protein_staple',
    defaultFreshness: 95,
    pixelColorPrimary: '#d97a73',
    pixelColorAccent: '#f2b1ab',
  },
  {
    id: 'crispy_pork',
    category: 'protein_staple',
    defaultFreshness: 94,
    pixelColorPrimary: '#c96b28',
    pixelColorAccent: '#f7c86d',
  },
  {
    id: 'chicken',
    category: 'protein_staple',
    defaultFreshness: 95,
    pixelColorPrimary: '#f2d08a',
    pixelColorAccent: '#fff3c4',
  },
  {
    id: 'egg',
    category: 'protein_staple',
    defaultFreshness: 96,
    pixelColorPrimary: '#d99e73',
    pixelColorAccent: '#f7cca6',
  },
  {
    id: 'jasmine_rice',
    category: 'protein_staple',
    defaultFreshness: 98,
    pixelColorPrimary: '#f5f2ea',
    pixelColorAccent: '#d6d0c4',
  },
  {
    id: 'instant_noodles',
    category: 'protein_staple',
    defaultFreshness: 98,
    pixelColorPrimary: '#eab308',
    pixelColorAccent: '#fde047',
  },
  {
    id: 'holy_basil',
    category: 'aromatic_veg',
    defaultFreshness: 92,
    pixelColorPrimary: '#378c43',
    pixelColorAccent: '#66bd64',
  },
  {
    id: 'chili_garlic',
    category: 'aromatic_veg',
    defaultFreshness: 93,
    pixelColorPrimary: '#e02d36',
    pixelColorAccent: '#f5f2ea',
  },
  {
    id: 'spring_onion_kale',
    category: 'aromatic_veg',
    defaultFreshness: 91,
    pixelColorPrimary: '#2f854b',
    pixelColorAccent: '#9ae6b4',
  },
  {
    id: 'fish_oyster_sauce',
    category: 'seasoning_drink',
    defaultFreshness: 99,
    pixelColorPrimary: '#7c2d12',
    pixelColorAccent: '#d97706',
  },
  {
    id: 'dark_soy_sugar',
    category: 'seasoning_drink',
    defaultFreshness: 99,
    pixelColorPrimary: '#3b2214',
    pixelColorAccent: '#fef3c7',
  },
  {
    id: 'thai_tea_leaf',
    category: 'seasoning_drink',
    defaultFreshness: 97,
    pixelColorPrimary: '#e86a24',
    pixelColorAccent: '#ff9c4d',
  },
  {
    id: 'roasted_coffee',
    category: 'seasoning_drink',
    defaultFreshness: 97,
    pixelColorPrimary: '#382219',
    pixelColorAccent: '#8c5838',
  },
  {
    id: 'condensed_milk_ice',
    category: 'seasoning_drink',
    defaultFreshness: 98,
    pixelColorPrimary: '#bae6fd',
    pixelColorAccent: '#faf8f2',
  },
];

export type IngredientFreshnessMap = Record<IngredientId, number>;

export function createInitialFreshnessMap(): IngredientFreshnessMap {
  const map = {} as IngredientFreshnessMap;
  for (const item of INGREDIENTS) {
    map[item.id] = item.defaultFreshness;
  }
  return map;
}
