import { IngredientId } from '../data/ingredients';
import { RecipeId } from '../data/recipes';

function createPixelCanvas(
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

function drawCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      if (x * x + y * y <= r * r) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
      }
    }
  }
}

function drawEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y += 1) {
    for (let x = -rx; x <= rx; x += 1) {
      const nx = x / rx;
      const ny = y / ry;
      if (nx * nx + ny * ny <= 1) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
      }
    }
  }
}

function drawPorcelainPlate(ctx: CanvasRenderingContext2D): void {
  // Ground plate drop shadow
  drawEllipse(ctx, 24, 30, 20, 15, 'rgba(9, 8, 20, 0.5)');
  // Sel-out rim outline
  drawEllipse(ctx, 24, 25, 20, 16, '#141124');
  // Outer blue-cobalt classic Thai ceramic glaze rim (6-tone shade ramp)
  drawEllipse(ctx, 24, 26, 19, 15, '#94a3b8');
  drawEllipse(ctx, 24, 25, 19, 15, '#cbd5e1');
  drawEllipse(ctx, 24, 24, 19, 14, '#f8fafc');
  // Traditional Thai porcelain double cobalt rings
  drawEllipse(ctx, 24, 24, 17, 12, '#1d4ed8');
  drawEllipse(ctx, 24, 24, 16, 11, '#f1f5f9');
  // Recessed center well
  drawEllipse(ctx, 24, 25, 14, 9, '#cbd5e1');
  drawEllipse(ctx, 24, 24, 13, 8, '#e8eef5');
  drawEllipse(ctx, 23, 23, 10, 6, '#f8fafc');
  // Crisp ceramic rim specular highlights
  px(ctx, 12, 11, 10, 1, '#ffffff');
  px(ctx, 8, 15, 3, 1, '#ffffff');
  px(ctx, 34, 14, 2, 1, '#ffffff');
}

function drawCucumberSlices(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
): void {
  for (const [ox, oy] of [
    [0, 0],
    [4, 2],
  ] as const) {
    drawCircle(ctx, x + ox, y + oy, 3, '#14532d');
    drawCircle(ctx, x + ox, y + oy, 2, '#4ade80');
    px(ctx, x + ox - 1, y + oy - 1, 2, 2, '#dcfce7');
  }
}

function drawCrispyFriedEgg(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
): void {
  // 6-tone lacy crispy browned edge -> blister amber -> bright white -> molten yolk
  drawEllipse(ctx, cx, cy, 8, 6, '#78350f');
  drawEllipse(ctx, cx, cy, 7, 5, '#d97706');
  drawEllipse(ctx, cx, cy, 6, 4, '#cbd5e1');
  drawEllipse(ctx, cx - 1, cy - 1, 5, 3, '#f8fafc');
  px(ctx, cx - 3, cy - 3, 4, 1, '#ffffff');
  // Crisp lace blister dots
  px(ctx, cx - 6, cy + 2, 1, 1, '#f59e0b');
  px(ctx, cx + 5, cy - 2, 1, 1, '#fbbf24');
  px(ctx, cx + 4, cy + 3, 2, 1, '#b45309');
  // Glossy runny amber-orange yolk
  drawCircle(ctx, cx + 1, cy, 3, '#c2410c');
  drawCircle(ctx, cx + 1, cy, 2, '#f97316');
  px(ctx, cx, cy - 1, 2, 2, '#fde047');
  px(ctx, cx, cy - 1, 1, 1, '#ffffff');
}

function drawRiceMound(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  drawEllipse(ctx, cx, cy + 1, rx, ry, '#94a3b8');
  drawEllipse(ctx, cx, cy, rx, ry, '#cbd5e1');
  drawEllipse(ctx, cx, cy - 1, rx - 1, ry - 1, '#e2e8f0');
  drawEllipse(ctx, cx - 1, cy - 1, rx - 1, ry - 1, '#f8fafc');
  drawEllipse(ctx, cx - 2, cy - 2, Math.max(2, rx - 3), Math.max(2, ry - 3), '#ffffff');
  // Individual jasmine rice grain dither speckles
  const grains: readonly [number, number][] = [
    [-3, -2],
    [0, -3],
    [3, -1],
    [-4, 1],
    [1, 1],
    [4, 2],
    [-2, 3],
  ];
  for (const [gx, gy] of grains) {
    px(ctx, cx + gx, cy + gy, 2, 1, '#cbd5e1');
    px(ctx, cx + gx, cy + gy - 1, 1, 1, '#ffffff');
  }
}

function drawDish48(recipeId: RecipeId, friedEgg: boolean): HTMLCanvasElement {
  return createPixelCanvas(48, 48, (ctx) => {
    if (recipeId === 'thai_iced_tea' || recipeId === 'thai_iced_coffee') {
      const isTea = recipeId === 'thai_iced_tea';
      const deep = isTea ? '#7c2d12' : '#1c0f09';
      const dark = isTea ? '#9a3412' : '#26140c';
      const base = isTea ? '#ea580c' : '#4a2a18';
      const mid = isTea ? '#f97316' : '#734529';
      const bright = isTea ? '#fdba74' : '#a16842';

      // Ground shadow
      drawEllipse(ctx, 24, 42, 11, 4, 'rgba(9, 8, 20, 0.5)');

      // Red-and-white striped straw leaning right
      px(ctx, 28, 3, 3, 14, '#141124');
      px(ctx, 29, 4, 1, 12, '#ffffff');
      px(ctx, 29, 5, 1, 2, '#ef4444');
      px(ctx, 29, 9, 1, 2, '#ef4444');
      px(ctx, 29, 13, 1, 2, '#ef4444');
      px(ctx, 30, 3, 4, 2, '#ef4444');
      px(ctx, 32, 3, 1, 2, '#ffffff');

      // Tall transparent plastic/glass cup outline
      px(ctx, 13, 10, 22, 32, '#141124');
      px(ctx, 14, 11, 20, 30, '#cbd5e1');
      px(ctx, 15, 12, 18, 28, deep);

      // 6-tone liquid gradient body
      px(ctx, 15, 19, 18, 20, dark);
      px(ctx, 15, 19, 15, 19, base);
      px(ctx, 16, 20, 11, 17, mid);
      px(ctx, 17, 21, 5, 14, bright);

      if (isTea) {
        // Creamy evaporated milk cascading swirl from top
        px(ctx, 15, 16, 18, 5, '#fef3c7');
        px(ctx, 16, 16, 16, 4, '#ffffff');
        px(ctx, 17, 21, 3, 6, '#fffbeb');
        px(ctx, 23, 21, 4, 8, '#fef3c7');
        px(ctx, 28, 21, 3, 4, '#ffffff');
      } else {
        // Sweet condensed milk pool at base + cream swirl
        px(ctx, 15, 34, 18, 6, '#f5ebd6');
        px(ctx, 16, 35, 16, 4, '#fffbeb');
        px(ctx, 16, 16, 16, 4, '#e7d5bc');
        px(ctx, 21, 22, 3, 9, '#d6b892');
      }

      // Faceted sparkling ice cubes packed on top
      const cubes: readonly [number, number][] = [
        [15, 12],
        [22, 11],
        [27, 13],
        [18, 15],
        [25, 16],
      ];
      for (const [ix, iy] of cubes) {
        px(ctx, ix, iy, 6, 5, '#38bdf8');
        px(ctx, ix, iy, 5, 4, '#7dd3fc');
        px(ctx, ix + 1, iy + 1, 4, 3, '#e0f2fe');
        px(ctx, ix + 1, iy + 1, 2, 1, '#ffffff');
      }

      // Cup rim & vertical glass specular highlight + chilled condensation drops
      px(ctx, 13, 10, 22, 2, '#f8fafc');
      px(ctx, 16, 14, 2, 23, 'rgba(255,255,255,0.5)');
      px(ctx, 31, 24, 1, 2, '#bae6fd');
      px(ctx, 30, 30, 1, 2, '#bae6fd');
      px(ctx, 14, 27, 1, 2, '#e0f2fe');
      return;
    }

    if (recipeId === 'tom_yum_mama') {
      // Iconic Thai Aluminum Hotpot (หม้อไฟปล่องกลาง)
      drawEllipse(ctx, 24, 35, 19, 10, 'rgba(9, 8, 20, 0.5)');
      // Side metal handles
      px(ctx, 2, 20, 6, 7, '#141124');
      px(ctx, 3, 21, 4, 5, '#cbd5e1');
      px(ctx, 40, 20, 6, 7, '#141124');
      px(ctx, 41, 21, 4, 5, '#cbd5e1');

      // Outer brushed aluminum bowl
      drawEllipse(ctx, 24, 26, 19, 14, '#141124');
      drawEllipse(ctx, 24, 27, 18, 13, '#64748b');
      drawEllipse(ctx, 24, 25, 18, 12, '#cbd5e1');
      drawEllipse(ctx, 24, 24, 17, 11, '#f1f5f9');

      // Fiery red-orange creamy Tom Yum broth + chili oil glistening sheen
      drawEllipse(ctx, 24, 24, 15, 9, '#991b1b');
      drawEllipse(ctx, 24, 24, 14, 8, '#dc2626');
      drawEllipse(ctx, 24, 23, 12, 7, '#ea580c');
      drawEllipse(ctx, 22, 22, 9, 5, '#f97316');
      px(ctx, 13, 21, 3, 1, '#fed7aa');
      px(ctx, 27, 19, 2, 1, '#fdba74');

      // Wavy golden Mama noodles
      for (let nx = 12; nx <= 28; nx += 4) {
        px(ctx, nx, 23, 3, 2, '#fde047');
        px(ctx, nx + 1, 25, 3, 2, '#facc15');
        px(ctx, nx + 2, 22, 2, 1, '#fef9c3');
      }

      // Crispy pork belly chunks & pink shrimp curls
      px(ctx, 13, 19, 6, 4, '#92400e');
      px(ctx, 14, 19, 4, 2, '#f59e0b');
      px(ctx, 14, 19, 3, 1, '#fef3c7'); // crackling crust
      px(ctx, 17, 20, 1, 1, '#ffffff');

      // Pink-and-white curled shrimp
      px(ctx, 29, 25, 5, 4, '#fb7185');
      px(ctx, 30, 26, 3, 2, '#ffe4e6');
      px(ctx, 31, 26, 1, 1, '#ffffff');
      px(ctx, 33, 27, 2, 2, '#e11d48');

      // Halved soft-boiled egg
      drawEllipse(ctx, 31, 20, 4, 3, '#ffffff');
      drawCircle(ctx, 31, 20, 2, '#f59e0b');
      px(ctx, 30, 19, 1, 1, '#fde047');

      // Center aluminum hotpot chimney stack + specular metal rim
      px(ctx, 20, 11, 8, 14, '#141124');
      px(ctx, 21, 12, 6, 12, '#94a3b8');
      px(ctx, 22, 12, 2, 12, '#f8fafc');
      px(ctx, 21, 11, 6, 2, '#1e293b');
      px(ctx, 22, 10, 4, 2, '#fb923c'); // glowing charcoal ember inside chimney
      px(ctx, 23, 10, 2, 1, '#fef08a');

      // Fresh lime wedge & green coriander leaf
      drawCircle(ctx, 15, 27, 3, '#166534');
      px(ctx, 14, 26, 2, 2, '#bef264');
      px(ctx, 26, 28, 3, 2, '#22c55e');
      px(ctx, 27, 27, 2, 1, '#86efac');
      return;
    }

    // Standard porcelain ceramic plate for Rice dishes
    drawPorcelainPlate(ctx);

    if (recipeId === 'pad_kra_pao') {
      // Shaded steamed jasmine rice on left half
      drawRiceMound(ctx, 17, 24, 7, 6);

      // Glossy chili-garlic minced pork on right half (6-tone savory glaze)
      drawEllipse(ctx, 28, 25, 8, 6, '#451a03');
      drawEllipse(ctx, 28, 24, 7, 5, '#7c2d12');
      drawEllipse(ctx, 27, 23, 6, 4, '#9a3412');
      drawEllipse(ctx, 26, 22, 4, 2, '#b45309');
      // Pork crumble highlights, oil glaze & chili flecks
      const speckles: readonly [number, number, string][] = [
        [24, 22, '#d97706'],
        [27, 21, '#f59e0b'],
        [30, 23, '#b45309'],
        [26, 25, '#fbbf24'],
        [28, 22, '#fef3c7'],
        [31, 25, '#ef4444'],
        [25, 24, '#ef4444'],
        [29, 21, '#dc2626'],
      ];
      for (const [sx, sy, col] of speckles) {
        px(ctx, sx, sy, 2, 1, col);
      }
      // Bright green holy basil leaves
      px(ctx, 25, 20, 3, 2, '#15803d');
      px(ctx, 26, 20, 2, 1, '#4ade80');
      px(ctx, 30, 24, 3, 2, '#166534');
      px(ctx, 31, 24, 2, 1, '#4ade80');
      px(ctx, 28, 26, 3, 2, '#22c55e');

      drawCucumberSlices(ctx, 13, 30);

      if (friedEgg) {
        drawCrispyFriedEgg(ctx, 20, 20);
      }
      return;
    }

    if (recipeId === 'thai_fried_rice') {
      // Golden wok-fried rice dome (6-tone wok caramelization)
      drawEllipse(ctx, 24, 24, 10, 7, '#92400e');
      drawEllipse(ctx, 24, 23, 9, 6, '#d97706');
      drawEllipse(ctx, 23, 22, 8, 5, '#f59e0b');
      drawEllipse(ctx, 23, 21, 6, 4, '#fbbf24');
      drawEllipse(ctx, 22, 21, 4, 2, '#fde047');

      // Egg bits, diced carrot, green onion rings & specular rice grains
      const bits: readonly [number, number, string][] = [
        [19, 20, '#fef08a'],
        [24, 19, '#ffffff'],
        [21, 20, '#ffffff'],
        [27, 21, '#ea580c'],
        [21, 23, '#22c55e'],
        [25, 24, '#22c55e'],
        [28, 24, '#fef08a'],
        [22, 25, '#b45309'],
      ];
      for (const [bx, by, col] of bits) {
        px(ctx, bx, by, 2, 1, col);
      }

      // Cucumber slices + fresh tomato wedge + lime wedge
      drawCucumberSlices(ctx, 13, 28);
      px(ctx, 32, 20, 4, 3, '#dc2626');
      px(ctx, 33, 20, 2, 2, '#fca5a5');
      drawCircle(ctx, 32, 28, 3, '#15803d');
      px(ctx, 31, 27, 2, 2, '#bef264');

      if (friedEgg) {
        drawCrispyFriedEgg(ctx, 24, 19);
      }
      return;
    }

    // Thai Omelette on Rice (ข้าวไข่เจียวหมูสับราดซอสพริก)
    drawRiceMound(ctx, 19, 26, 7, 5);
    // Puffy golden-brown omelette folded over top (6-tone fluffy rim)
    drawEllipse(ctx, 25, 22, 9, 6, '#78350f');
    drawEllipse(ctx, 25, 21, 8, 5, '#d97706');
    drawEllipse(ctx, 24, 20, 7, 4, '#fbbf24');
    drawEllipse(ctx, 23, 19, 5, 2, '#fef08a');
    px(ctx, 22, 18, 3, 1, '#fffbeb');
    // Crispy browned edges & minced pork dimples
    px(ctx, 18, 23, 2, 1, '#92400e');
    px(ctx, 30, 23, 2, 1, '#92400e');
    px(ctx, 26, 20, 1, 1, '#b45309');
    // Zig-zag bright red Sriracha chili sauce drizzle + glossy shine
    px(ctx, 20, 20, 3, 1, '#ef4444');
    px(ctx, 22, 21, 3, 1, '#dc2626');
    px(ctx, 24, 20, 3, 1, '#ef4444');
    px(ctx, 26, 21, 3, 1, '#dc2626');
    px(ctx, 21, 20, 1, 1, '#fca5a5');
  });
}

function drawIngredient24(id: IngredientId): HTMLCanvasElement {
  return createPixelCanvas(24, 24, (ctx) => {
    px(ctx, 3, 19, 18, 2, 'rgba(9,8,20,0.4)');
    switch (id) {
      case 'minced_pork':
        drawEllipse(ctx, 12, 13, 7, 5, '#7f1d1d');
        drawEllipse(ctx, 12, 12, 6, 4, '#d97a73');
        px(ctx, 9, 10, 3, 2, '#f5c6c2');
        px(ctx, 14, 12, 2, 2, '#b95c54');
        break;
      case 'crispy_pork':
        px(ctx, 5, 7, 14, 10, '#141124');
        px(ctx, 6, 8, 12, 3, '#fbbf24'); // golden crackling
        px(ctx, 6, 11, 12, 3, '#fecaca'); // fat layer
        px(ctx, 6, 14, 12, 2, '#9a3412'); // meat layer
        px(ctx, 7, 8, 3, 1, '#fef3c7');
        break;
      case 'chicken':
        drawEllipse(ctx, 12, 12, 7, 5, '#92400e');
        drawEllipse(ctx, 12, 12, 6, 4, '#fde68a');
        px(ctx, 9, 10, 4, 2, '#fffbeb');
        break;
      case 'egg':
        drawEllipse(ctx, 12, 12, 5, 7, '#78350f');
        drawEllipse(ctx, 12, 12, 4, 6, '#f5d0a9');
        px(ctx, 10, 8, 2, 3, '#fff7ed');
        break;
      case 'jasmine_rice':
        drawEllipse(ctx, 12, 13, 7, 5, '#94a3b8');
        drawEllipse(ctx, 12, 12, 6, 4, '#ffffff');
        px(ctx, 9, 11, 2, 1, '#cbd5e1');
        px(ctx, 13, 13, 2, 1, '#cbd5e1');
        break;
      case 'instant_noodles':
        px(ctx, 5, 7, 14, 10, '#713f12');
        px(ctx, 6, 8, 12, 8, '#facc15');
        for (let y = 9; y < 15; y += 2) {
          px(ctx, 7, y, 10, 1, '#fef08a');
        }
        break;
      case 'holy_basil':
        drawCircle(ctx, 9, 12, 4, '#14532d');
        drawCircle(ctx, 14, 10, 4, '#166534');
        drawCircle(ctx, 12, 14, 4, '#22c55e');
        px(ctx, 11, 12, 2, 2, '#86efac');
        break;
      case 'chili_garlic':
        px(ctx, 6, 10, 8, 3, '#dc2626');
        px(ctx, 13, 9, 4, 2, '#22c55e');
        drawCircle(ctx, 9, 15, 3, '#e2e8f0');
        px(ctx, 8, 14, 2, 2, '#ffffff');
        break;
      case 'spring_onion_kale':
        px(ctx, 5, 14, 14, 3, '#166534');
        px(ctx, 6, 13, 11, 2, '#4ade80');
        px(ctx, 16, 13, 3, 3, '#f8fafc');
        break;
      case 'fish_oyster_sauce':
      case 'dark_soy_sugar':
        px(ctx, 9, 4, 6, 15, '#141124');
        px(ctx, 10, 5, 4, 3, id === 'fish_oyster_sauce' ? '#ef4444' : '#fbbf24');
        px(ctx, 10, 8, 4, 10, id === 'fish_oyster_sauce' ? '#7c2d12' : '#29170f');
        px(ctx, 10, 11, 4, 3, '#f5ebd6');
        break;
      case 'thai_tea_leaf':
        px(ctx, 6, 6, 12, 12, '#7c2d12');
        px(ctx, 7, 7, 10, 10, '#ea580c');
        px(ctx, 8, 9, 8, 5, '#fef3c7');
        break;
      case 'roasted_coffee':
        px(ctx, 6, 6, 12, 12, '#1c110b');
        px(ctx, 7, 7, 10, 10, '#4a2e1d');
        px(ctx, 8, 9, 8, 5, '#d6b892');
        break;
      case 'condensed_milk_ice':
        px(ctx, 6, 8, 7, 9, '#141124');
        px(ctx, 7, 9, 5, 7, '#f8fafc');
        px(ctx, 7, 11, 5, 3, '#38bdf8');
        px(ctx, 13, 11, 5, 5, '#7dd3fc');
        px(ctx, 14, 12, 3, 3, '#e0f2fe');
        break;
    }
  });
}

class PixelFoodCache {
  private readonly dishes = new Map<string, HTMLCanvasElement>();
  private readonly ingredients = new Map<IngredientId, HTMLCanvasElement>();

  public getDishCanvas(recipeId: RecipeId, friedEgg: boolean): HTMLCanvasElement {
    const key = `${recipeId}_${friedEgg ? 'egg' : 'base'}`;
    const cached = this.dishes.get(key);
    if (cached) {
      return cached;
    }
    const created = drawDish48(recipeId, friedEgg);
    this.dishes.set(key, created);
    return created;
  }

  public getIngredientCanvas(id: IngredientId): HTMLCanvasElement {
    const cached = this.ingredients.get(id);
    if (cached) {
      return cached;
    }
    const created = drawIngredient24(id);
    this.ingredients.set(id, created);
    return created;
  }
}

export const pixelFoodCache = new PixelFoodCache();
