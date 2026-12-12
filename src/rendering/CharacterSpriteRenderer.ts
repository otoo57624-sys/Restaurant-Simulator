import { PALETTE } from './PixelArtPalette';
import { createOffscreenCanvas } from './PixelSpriteAtlas';

export type FacingDirection = 'down' | 'up' | 'left' | 'right';

export interface ChefSpriteState {
  readonly x: number;
  readonly y: number;
  readonly facing: FacingDirection;
  readonly isMoving: boolean;
  readonly walkCycleTime: number;
  readonly nearStation: boolean;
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
 * Renders an expressive 24x32 hand-pixeled 16-bit Thai street chef sprite
 * cached on offscreen pixel buffers with 4-directional 4-frame walk cycles,
 * idle breathing, apron straps, tucked striped towel, sel-out outlining,
 * and a golden pixel target ring when standing near an inspectable station.
 */
export class CharacterSpriteRenderer {
  private readonly spriteCache: Record<FacingDirection, readonly HTMLCanvasElement[]>;

  constructor() {
    this.spriteCache = {
      down: [0, 1, 2, 3].map((f) => this.bakeChefFrame('down', f)),
      up: [0, 1, 2, 3].map((f) => this.bakeChefFrame('up', f)),
      left: [0, 1, 2, 3].map((f) => this.bakeChefFrame('left', f)),
      right: [0, 1, 2, 3].map((f) => this.bakeChefFrame('right', f)),
    };
  }

  public render(
    ctx: CanvasRenderingContext2D,
    chef: ChefSpriteState,
    elapsedSeconds: number,
    carriedSprite?: HTMLCanvasElement | null,
    isHotDish = false,
  ): void {
    const pxX = Math.round(chef.x);
    const pxY = Math.round(chef.y);

    // Interactive target ring under chef's feet when near a station
    if (chef.nearStation) {
      const pulse = Math.floor(elapsedSeconds * 4) % 2 === 0;
      const ringColor = pulse ? PALETTE.highlightAmber : PALETTE.neonCyan;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
      ctx.fillRect(pxX - 10, pxY - 2, 20, 5);
      ctx.fillStyle = ringColor;
      ctx.fillRect(pxX - 8, pxY - 3, 16, 1);
      ctx.fillRect(pxX - 8, pxY + 3, 16, 1);
      ctx.fillRect(pxX - 10, pxY - 2, 2, 1);
      ctx.fillRect(pxX + 8, pxY - 2, 2, 1);
      ctx.fillRect(pxX - 10, pxY + 2, 2, 1);
      ctx.fillRect(pxX + 8, pxY + 2, 2, 1);
      ctx.fillRect(pxX - 11, pxY - 1, 1, 3);
      ctx.fillRect(pxX + 10, pxY - 1, 1, 3);
    }

    // Contact drop shadow
    ctx.fillStyle = PALETTE.shadowContact;
    ctx.fillRect(pxX - 7, pxY - 2, 14, 3);
    ctx.fillRect(pxX - 5, pxY + 1, 10, 1);

    const frameIndex = chef.isMoving ? Math.floor(chef.walkCycleTime * 9) % 4 : 0;
    const frames = this.spriteCache[chef.facing];
    const sprite = frames[frameIndex] ?? frames[0];
    if (!sprite) {
      return;
    }

    const idleBreathOffset =
      !chef.isMoving && Math.sin(elapsedSeconds * 3.1) > 0.4 ? -1 : 0;

    // 24x32 sprite anchored horizontally at center, vertically at feet (pxY)
    ctx.drawImage(sprite, pxX - 12, pxY - 31 + idleBreathOffset);

    if (carriedSprite) {
      const carryOffsetX =
        chef.facing === 'left'
          ? -12
          : chef.facing === 'right'
            ? 1
            : -7;
      const carryOffsetY =
        chef.facing === 'up' ? -19 : -15;
      const cx = pxX + carryOffsetX;
      const cy = pxY + carryOffsetY + idleBreathOffset;
      ctx.drawImage(carriedSprite, cx, cy);

      if (isHotDish) {
        const puff = Math.floor(elapsedSeconds * 6) % 5;
        ctx.fillStyle = 'rgba(255, 247, 214, 0.72)';
        ctx.fillRect(cx + 5, cy - 2 - puff, 2, 2);
        ctx.fillRect(cx + 9, cy - 4 - ((puff + 2) % 5), 1, 2);
      }
    }
  }

  private bakeChefFrame(facing: FacingDirection, frame: number): HTMLCanvasElement {
    return createOffscreenCanvas(24, 32, (ctx) => {
      const walkBob = frame === 1 || frame === 3 ? -1 : 0;
      const legStep = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const armSwing = frame === 1 ? 1 : frame === 3 ? -1 : 0;

      const by = 1 + walkBob;

      // 1. Legs & Two-Tone Sneakers (y: 23..30)
      if (facing === 'left' || facing === 'right') {
        const stride = frame === 1 ? -2 : frame === 3 ? 2 : 0;
        // Back leg
        px(ctx, 10 - stride, 23, 4, 6, PALETTE.outlineInk);
        px(ctx, 11 - stride, 24, 2, 3, PALETTE.pantsDeep);
        px(ctx, 11 - stride, 27, 2, 2, PALETTE.shoeDark);
        // Front leg
        px(ctx, 10 + stride, 23, 4, 7, PALETTE.outlineInk);
        px(ctx, 11 + stride, 24, 2, 4, PALETTE.pantsBase);
        px(ctx, 11 + stride, 28, 2, 1, PALETTE.shoeTrim);
      } else {
        // Left leg
        px(ctx, 7, 23 + legStep, 5, 7, PALETTE.outlineInk);
        px(ctx, 8, 24 + legStep, 3, 4, PALETTE.pantsBase);
        px(ctx, 8, 28 + legStep, 3, 2, PALETTE.shoeDark);
        px(ctx, 8, 28 + legStep, 3, 1, PALETTE.shoeTrim);
        // Right leg
        px(ctx, 12, 23 - legStep, 5, 7, PALETTE.outlineInk);
        px(ctx, 13, 24 - legStep, 3, 4, PALETTE.pantsBase);
        px(ctx, 13, 28 - legStep, 3, 2, PALETTE.shoeDark);
        px(ctx, 13, 28 - legStep, 3, 1, PALETTE.shoeTrim);
      }

      // 2. Torso: Dark T-Shirt + Crisp White Apron + Tucked Towel (y: 13..24)
      px(ctx, 6, by + 12, 12, 11, PALETTE.outlineInk);
      px(ctx, 7, by + 13, 10, 9, PALETTE.teeBase);
      px(ctx, 7, by + 13, 10, 2, PALETTE.teeLight);
      px(ctx, 7, by + 20, 10, 2, PALETTE.teeDeep);

      if (facing === 'down') {
        // Neck & White Apron Front
        px(ctx, 10, by + 12, 4, 2, PALETTE.skinShadow);
        px(ctx, 8, by + 13, 1, 3, PALETTE.apronBase); // left strap
        px(ctx, 15, by + 13, 1, 3, PALETTE.apronBase); // right strap
        px(ctx, 8, by + 15, 8, 8, PALETTE.apronBase);
        px(ctx, 9, by + 15, 6, 1, PALETTE.apronSpec);
        px(ctx, 8, by + 21, 8, 2, PALETTE.apronShadow);
        // Apron Pocket
        px(ctx, 9, by + 18, 6, 3, PALETTE.apronDeep);
        px(ctx, 10, by + 19, 4, 1, PALETTE.apronBase);
        // Tucked Kitchen Towel on Right Hip
        px(ctx, 14, by + 17, 3, 6, PALETTE.outlineInk);
        px(ctx, 15, by + 18, 2, 4, PALETTE.apronSpec);
        px(ctx, 15, by + 20, 2, 1, PALETTE.towelStripe);
      } else if (facing === 'up') {
        // Back Apron Tie Straps & Towel
        px(ctx, 8, by + 16, 8, 1, PALETTE.apronBase);
        px(ctx, 10, by + 17, 1, 4, PALETTE.apronShadow);
        px(ctx, 13, by + 17, 1, 4, PALETTE.apronShadow);
        px(ctx, 14, by + 17, 3, 5, PALETTE.outlineInk);
        px(ctx, 15, by + 18, 2, 3, PALETTE.apronSpec);
      } else if (facing === 'left') {
        // Side Apron + Towel
        px(ctx, 7, by + 14, 5, 9, PALETTE.apronBase);
        px(ctx, 7, by + 14, 2, 8, PALETTE.apronSpec);
        px(ctx, 12, by + 17, 3, 5, PALETTE.outlineInk);
        px(ctx, 13, by + 18, 2, 3, PALETTE.apronSpec);
      } else {
        px(ctx, 12, by + 14, 5, 9, PALETTE.apronBase);
        px(ctx, 15, by + 14, 2, 8, PALETTE.apronSpec);
        px(ctx, 9, by + 17, 3, 5, PALETTE.outlineInk);
        px(ctx, 9, by + 18, 2, 3, PALETTE.apronSpec);
      }

      // 3. Arms with Walk Swing
      if (facing === 'down' || facing === 'up') {
        // Left arm
        px(ctx, 4, by + 13 + armSwing, 3, 7, PALETTE.outlineInk);
        px(ctx, 5, by + 14 + armSwing, 2, 3, PALETTE.teeBase);
        px(ctx, 5, by + 17 + armSwing, 2, 2, PALETTE.skinBase);
        // Right arm
        px(ctx, 17, by + 13 - armSwing, 3, 7, PALETTE.outlineInk);
        px(ctx, 17, by + 14 - armSwing, 2, 3, PALETTE.teeBase);
        px(ctx, 17, by + 17 - armSwing, 2, 2, PALETTE.skinBase);
      } else {
        const ax = facing === 'left' ? 10 + armSwing : 11 - armSwing;
        px(ctx, ax, by + 14, 3, 7, PALETTE.outlineInk);
        px(ctx, ax + 1, by + 15, 2, 3, PALETTE.teeLight);
        px(ctx, ax + 1, by + 18, 2, 2, PALETTE.skinBase);
      }

      // 4. Head, Hair, Crimson Headband & Expressive Eyes (y: 0..13)
      px(ctx, 5, by + 1, 14, 12, PALETTE.outlineInk);
      // Hair base + top volume
      px(ctx, 6, by + 0, 12, 5, PALETTE.outlineInk);
      px(ctx, 7, by + 1, 10, 4, PALETTE.hairBase);
      px(ctx, 8, by + 1, 6, 2, PALETTE.hairHighlight);
      px(ctx, 6, by + 3, 1, 4, PALETTE.hairDeep);
      px(ctx, 17, by + 3, 1, 4, PALETTE.hairDeep);

      // Skin face box
      px(ctx, 7, by + 5, 10, 7, PALETTE.skinBase);
      px(ctx, 7, by + 11, 10, 1, PALETTE.skinShadow);
      px(ctx, 8, by + 6, 8, 2, PALETTE.skinLight);

      // Crimson Thai Street Chef Headband
      px(ctx, 6, by + 3, 12, 2, PALETTE.headbandBase);
      px(ctx, 8, by + 3, 5, 1, PALETTE.headbandLight);
      px(ctx, 6, by + 4, 12, 1, PALETTE.headbandDeep);

      if (facing === 'down') {
        // Expressive eyes with sclera catchlight & subtle warm smile/blush
        px(ctx, 8, by + 7, 2, 3, PALETTE.outlineInk);
        px(ctx, 8, by + 7, 1, 1, PALETTE.apronSpec);
        px(ctx, 14, by + 7, 2, 3, PALETTE.outlineInk);
        px(ctx, 14, by + 7, 1, 1, PALETTE.apronSpec);
        px(ctx, 7, by + 9, 1, 1, PALETTE.skinShadow);
        px(ctx, 16, by + 9, 1, 1, PALETTE.skinShadow);
      } else if (facing === 'up') {
        // Back of hair + headband knot tails
        px(ctx, 6, by + 5, 12, 7, PALETTE.hairDeep);
        px(ctx, 7, by + 5, 10, 5, PALETTE.hairBase);
        px(ctx, 11, by + 4, 3, 2, PALETTE.headbandLight);
        px(ctx, 14, by + 5, 2, 3, PALETTE.headbandBase);
      } else if (facing === 'left') {
        px(ctx, 11, by + 5, 6, 7, PALETTE.hairDeep);
        px(ctx, 12, by + 5, 4, 5, PALETTE.hairBase);
        px(ctx, 8, by + 7, 2, 3, PALETTE.outlineInk);
        px(ctx, 8, by + 7, 1, 1, PALETTE.apronSpec);
      } else {
        px(ctx, 7, by + 5, 6, 7, PALETTE.hairDeep);
        px(ctx, 8, by + 5, 4, 5, PALETTE.hairBase);
        px(ctx, 14, by + 7, 2, 3, PALETTE.outlineInk);
        px(ctx, 15, by + 7, 1, 1, PALETTE.apronSpec);
      }
    });
  }
}
