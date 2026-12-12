import {
  ARCHETYPE_BY_ID,
  CUSTOMER_ARCHETYPES,
  CustomerArchetypeConfig,
  CustomerArchetypeId,
} from '../data/customerArchetypes';
import { CustomerEntity } from '../systems/CustomerSystem';
import { FacingDirection } from './CharacterSpriteRenderer';
import { PALETTE } from './PixelArtPalette';
import { createOffscreenCanvas } from './PixelSpriteAtlas';

type SeatedPose =
  | 'idle'
  | 'eat_lift'
  | 'hand_raise'
  | 'tap_impatient'
  | 'camera_flash';

interface ArchetypeSpriteSet {
  readonly walk: Record<FacingDirection, readonly HTMLCanvasElement[]>;
  readonly seatedDown: Record<SeatedPose, HTMLCanvasElement>;
  readonly seatedUp: Record<SeatedPose, HTMLCanvasElement>;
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
 * Bakes and renders bespoke 24x32 multi-tone 16-bit pixel-art sprites for all 5
 * midnight diner customer archetypes, complete with walk cycles, seated eating/chopstick
 * lifts, impatient leg-taps, S-rank camera flashes, and crisp 16x16 diegetic badges.
 */
export class CustomerSpriteRenderer {
  private readonly cache: Record<CustomerArchetypeId, ArchetypeSpriteSet>;

  constructor() {
    const built = {} as Record<CustomerArchetypeId, ArchetypeSpriteSet>;
    for (const cfg of CUSTOMER_ARCHETYPES) {
      built[cfg.id] = {
        walk: {
          down: [0, 1, 2, 3].map((f) => this.bakeWalkingFrame(cfg, 'down', f)),
          up: [0, 1, 2, 3].map((f) => this.bakeWalkingFrame(cfg, 'up', f)),
          left: [0, 1, 2, 3].map((f) => this.bakeWalkingFrame(cfg, 'left', f)),
          right: [0, 1, 2, 3].map((f) => this.bakeWalkingFrame(cfg, 'right', f)),
        },
        seatedDown: {
          idle: this.bakeSeatedFrame(cfg, 'down', 'idle'),
          eat_lift: this.bakeSeatedFrame(cfg, 'down', 'eat_lift'),
          hand_raise: this.bakeSeatedFrame(cfg, 'down', 'hand_raise'),
          tap_impatient: this.bakeSeatedFrame(cfg, 'down', 'tap_impatient'),
          camera_flash: this.bakeSeatedFrame(cfg, 'down', 'camera_flash'),
        },
        seatedUp: {
          idle: this.bakeSeatedFrame(cfg, 'up', 'idle'),
          eat_lift: this.bakeSeatedFrame(cfg, 'up', 'eat_lift'),
          hand_raise: this.bakeSeatedFrame(cfg, 'up', 'hand_raise'),
          tap_impatient: this.bakeSeatedFrame(cfg, 'up', 'tap_impatient'),
          camera_flash: this.bakeSeatedFrame(cfg, 'up', 'camera_flash'),
        },
      };
    }
    this.cache = built;
  }

  public renderCustomer(
    ctx: CanvasRenderingContext2D,
    customer: CustomerEntity,
    elapsedSeconds: number,
  ): void {
    const pxX = Math.round(customer.x);
    const pxY = Math.round(customer.y);
    const set = this.cache[customer.archetypeId];
    if (!set) {
      return;
    }

    const isSeatedState =
      customer.state === 'SEATED_DECIDING' ||
      customer.state === 'WAITING_ORDER_TAKE' ||
      customer.state === 'WAITING_FOOD' ||
      customer.state === 'EATING';

    // Ground shadow for walking customers
    if (!isSeatedState) {
      ctx.fillStyle = PALETTE.shadowContact;
      ctx.fillRect(pxX - 6, pxY - 2, 12, 3);
      ctx.fillRect(pxX - 4, pxY + 1, 8, 1);
    }

    let sprite: HTMLCanvasElement | undefined;
    let drawOffsetY = 0;

    if (isSeatedState) {
      const bank = customer.facing === 'up' ? set.seatedUp : set.seatedDown;
      let pose: SeatedPose = 'idle';

      if (customer.state === 'WAITING_ORDER_TAKE') {
        pose = 'hand_raise';
      } else if (customer.state === 'EATING') {
        if (customer.photoFlashTimer > 0) {
          pose = 'camera_flash';
        } else {
          pose = Math.floor(elapsedSeconds * 3.4) % 2 === 0 ? 'eat_lift' : 'idle';
        }
      } else if (customer.state === 'WAITING_FOOD' && customer.order) {
        const ratio =
          customer.order.patienceRemaining / Math.max(1, customer.order.patienceMax);
        if (ratio < 0.38) {
          pose = Math.floor(elapsedSeconds * 5) % 2 === 0 ? 'tap_impatient' : 'idle';
        }
      }

      sprite = bank[pose];
      drawOffsetY = pose === 'eat_lift' ? -1 : 0;
    } else {
      const frames = set.walk[customer.facing];
      const frameIndex = customer.isMoving
        ? Math.floor(customer.walkCycleTime * 8.5) % 4
        : 0;
      sprite = frames[frameIndex] ?? frames[0];
      if (!customer.isMoving && Math.sin(elapsedSeconds * 3.0) > 0.45) {
        drawOffsetY = -1;
      }
    }

    if (sprite) {
      ctx.drawImage(sprite, pxX - 12, pxY - 31 + drawOffsetY);
    }

    // S-Rank Photo Camera Flash Starburst (world space)
    if (customer.photoFlashTimer > 1.15) {
      const flashAlpha = (customer.photoFlashTimer - 1.15) / 0.5;
      const fx = pxX + (customer.facing === 'up' ? 6 : 7);
      const fy = pxY - 19;
      ctx.fillStyle = `rgba(255, 251, 235, ${Math.min(0.95, flashAlpha).toFixed(2)})`;
      ctx.fillRect(fx - 4, fy - 1, 9, 3);
      ctx.fillRect(fx - 1, fy - 4, 3, 9);
      ctx.fillStyle = `rgba(186, 230, 253, ${(flashAlpha * 0.7).toFixed(2)})`;
      ctx.fillRect(fx - 6, fy, 13, 1);
      ctx.fillRect(fx, fy - 6, 1, 13);
    }

    // Above-head diegetic pixel badges & patience bar
    this.renderAboveHeadIndicators(ctx, customer, pxX, pxY - 33, elapsedSeconds);
  }

  private renderAboveHeadIndicators(
    ctx: CanvasRenderingContext2D,
    c: CustomerEntity,
    cx: number,
    topY: number,
    elapsedSeconds: number,
  ): void {
    const bob = Math.floor(elapsedSeconds * 3.5) % 2 === 0 ? 0 : -1;

    // 1. Patience Bar when waiting for order or food
    if (
      (c.state === 'WAITING_ORDER_TAKE' || c.state === 'WAITING_FOOD') &&
      c.order
    ) {
      const ratio = Math.max(
        0,
        Math.min(1, c.order.patienceRemaining / Math.max(1, c.order.patienceMax)),
      );
      const bx = cx - 8;
      const by = topY - 4;
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(bx - 1, by - 1, 18, 5);
      ctx.fillStyle = '#181429';
      ctx.fillRect(bx, by, 16, 3);

      const fillW = Math.max(1, Math.round(ratio * 16));
      const blinkRed = ratio < 0.28 && Math.floor(elapsedSeconds * 6) % 2 === 0;
      ctx.fillStyle =
        ratio > 0.55
          ? '#22c55e'
          : ratio > 0.28
            ? '#f59e0b'
            : blinkRed
              ? '#ef4444'
              : '#b91c1c';
      ctx.fillRect(bx, by, fillW, 3);

      // Sweat drop pixel icon if low patience (< 32%)
      if (ratio < 0.32 && c.state === 'WAITING_FOOD') {
        const dropY = by - 8 + (Math.floor(elapsedSeconds * 5) % 2);
        ctx.fillStyle = PALETTE.outlineInk;
        ctx.fillRect(cx + 5, dropY, 4, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cx + 6, dropY + 1, 2, 4);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(cx + 6, dropY + 2, 1, 1);
      }
    }

    // 2. Crisp 16x16-style Reaction / Menu / Aroma Pixel Badges
    const badgeY =
      c.state === 'WAITING_ORDER_TAKE' || c.state === 'WAITING_FOOD'
        ? topY - 19 + bob
        : topY - 14 + bob;

    if (c.reactionIcon === 'menu_ready') {
      // Cream Thai diner order slip speech bubble
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 7, badgeY, 14, 12);
      ctx.fillRect(cx - 2, badgeY + 12, 4, 2);
      ctx.fillStyle = '#faf3e0';
      ctx.fillRect(cx - 6, badgeY + 1, 12, 10);
      // Red slip header + ruled order lines
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx - 5, badgeY + 2, 10, 2);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(cx - 5, badgeY + 5, 7, 1);
      ctx.fillRect(cx - 5, badgeY + 7, 5, 1);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx + 3, badgeY + 5, 2, 4);
    } else if (c.reactionIcon === 'sniff_aroma') {
      // Aroma bubble with golden rising wok-hei curl
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 6, badgeY, 12, 11);
      ctx.fillStyle = '#1f1b33';
      ctx.fillRect(cx - 5, badgeY + 1, 10, 9);
      const shift = Math.floor(elapsedSeconds * 5) % 2;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 3 + shift, badgeY + 3, 2, 5);
      ctx.fillRect(cx + 1 - shift, badgeY + 2, 2, 6);
    } else if (c.reactionIcon === 'photo_flash') {
      // Camera badge
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 6, badgeY + 1, 12, 9);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - 5, badgeY + 2, 10, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 2, badgeY + 3, 4, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 1, badgeY + 4, 2, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx + 2, badgeY + 2, 2, 2);
    } else if (c.reactionIcon === 'heart') {
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 5, badgeY + 1, 4, 3);
      ctx.fillRect(cx + 1, badgeY + 1, 4, 3);
      ctx.fillRect(cx - 4, badgeY + 3, 8, 4);
      ctx.fillRect(cx - 2, badgeY + 7, 4, 2);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(cx - 4, badgeY + 2, 3, 3);
      ctx.fillRect(cx + 1, badgeY + 2, 3, 3);
      ctx.fillRect(cx - 3, badgeY + 4, 6, 3);
      ctx.fillRect(cx - 1, badgeY + 7, 2, 1);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(cx - 3, badgeY + 2, 1, 1);
    } else if (c.reactionIcon === 'coin') {
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 4, badgeY + 1, 8, 9);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 3, badgeY + 2, 6, 7);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cx - 2, badgeY + 3, 2, 4);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx, badgeY + 4, 1, 3);
    } else if (c.reactionIcon === 'storm') {
      // Storm cloud + jagged bolt
      ctx.fillStyle = PALETTE.outlineInk;
      ctx.fillRect(cx - 6, badgeY + 1, 12, 7);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 5, badgeY + 2, 10, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx - 4, badgeY + 2, 6, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 1, badgeY + 7, 2, 2);
      ctx.fillRect(cx, badgeY + 9, 2, 2);
    }
  }

  private bakeWalkingFrame(
    cfg: CustomerArchetypeConfig,
    facing: FacingDirection,
    frame: number,
  ): HTMLCanvasElement {
    return createOffscreenCanvas(24, 32, (ctx) => {
      const p = cfg.palette;
      const walkBob = frame === 1 || frame === 3 ? -1 : 0;
      const legStep = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const armSwing = frame === 1 ? 1 : frame === 3 ? -1 : 0;
      const by = 1 + walkBob;

      // 1. Legs & Shoes
      if (facing === 'left' || facing === 'right') {
        const stride = frame === 1 ? -2 : frame === 3 ? 2 : 0;
        px(ctx, 10 - stride, 23, 4, 6, PALETTE.outlineInk);
        px(ctx, 11 - stride, 24, 2, 3, p.pantsDeep);
        px(ctx, 11 - stride, 27, 2, 2, p.shoeColor);

        px(ctx, 10 + stride, 23, 4, 7, PALETTE.outlineInk);
        px(ctx, 11 + stride, 24, 2, 4, p.pantsBase);
        px(ctx, 11 + stride, 28, 2, 1, p.shoeColor);
      } else {
        px(ctx, 7, 23 + legStep, 5, 7, PALETTE.outlineInk);
        px(ctx, 8, 24 + legStep, 3, 4, p.pantsBase);
        px(ctx, 8, 28 + legStep, 3, 2, p.shoeColor);

        px(ctx, 12, 23 - legStep, 5, 7, PALETTE.outlineInk);
        px(ctx, 13, 24 - legStep, 3, 4, p.pantsBase);
        px(ctx, 13, 28 - legStep, 3, 2, p.shoeColor);
      }

      // 2. Torso & Archetype Outfit
      this.drawTorso(ctx, cfg, facing, by, false);

      // 3. Arms with Walk Swing
      if (facing === 'down' || facing === 'up') {
        px(ctx, 4, by + 13 + armSwing, 3, 7, PALETTE.outlineInk);
        px(ctx, 5, by + 14 + armSwing, 2, 3, p.shirtBase);
        px(ctx, 5, by + 17 + armSwing, 2, 2, p.skinBase);

        px(ctx, 17, by + 13 - armSwing, 3, 7, PALETTE.outlineInk);
        px(ctx, 17, by + 14 - armSwing, 2, 3, p.shirtBase);
        px(ctx, 17, by + 17 - armSwing, 2, 2, p.skinBase);

        // Delivery Rider holds helmet under right arm
        if (p.accessory === 'rider_vest_helmet') {
          px(ctx, 16, by + 15 - armSwing, 5, 5, PALETTE.outlineInk);
          px(ctx, 17, by + 16 - armSwing, 3, 3, p.shirtLight);
          px(ctx, 18, by + 17 - armSwing, 2, 1, '#0f172a');
        }
      } else {
        const ax = facing === 'left' ? 10 + armSwing : 11 - armSwing;
        px(ctx, ax, by + 14, 3, 7, PALETTE.outlineInk);
        px(ctx, ax + 1, by + 15, 2, 3, p.shirtLight);
        px(ctx, ax + 1, by + 18, 2, 2, p.skinBase);

        if (p.accessory === 'rider_vest_helmet') {
          px(ctx, ax - 1, by + 16, 5, 4, PALETTE.outlineInk);
          px(ctx, ax, by + 17, 3, 2, p.shirtLight);
        }
      }

      // 4. Head, Hair, Eyes & Accessories
      this.drawHead(ctx, cfg, facing, by);
    });
  }

  private bakeSeatedFrame(
    cfg: CustomerArchetypeConfig,
    facing: 'down' | 'up',
    pose: SeatedPose,
  ): HTMLCanvasElement {
    return createOffscreenCanvas(24, 32, (ctx) => {
      const p = cfg.palette;
      const by = 2;

      // 1. Seated Bent Knees / Legs (slightly tucked)
      const tapOffset = pose === 'tap_impatient' ? -1 : 0;
      px(ctx, 7, 23, 5, 6, PALETTE.outlineInk);
      px(ctx, 8, 24, 3, 3, p.pantsBase);
      px(ctx, 8, 27, 3, 2, p.shoeColor);

      px(ctx, 12, 23 + tapOffset, 5, 6, PALETTE.outlineInk);
      px(ctx, 13, 24 + tapOffset, 3, 3, p.pantsBase);
      px(ctx, 13, 27 + tapOffset, 3, 2, p.shoeColor);

      // 2. Torso
      this.drawTorso(ctx, cfg, facing, by, true);

      // 3. Arms by Seated Pose
      if (pose === 'hand_raise') {
        // Left arm resting, right arm raised high to signal waiter
        px(ctx, 4, by + 14, 3, 6, PALETTE.outlineInk);
        px(ctx, 5, by + 15, 2, 3, p.shirtBase);
        px(ctx, 5, by + 18, 2, 1, p.skinBase);

        px(ctx, 17, by + 5, 3, 9, PALETTE.outlineInk);
        px(ctx, 17, by + 6, 2, 2, p.skinBase);
        px(ctx, 17, by + 8, 2, 5, p.shirtBase);
      } else if (pose === 'eat_lift') {
        // Lifting chopsticks/spoon toward mouth
        px(ctx, 4, by + 13, 3, 6, PALETTE.outlineInk);
        px(ctx, 5, by + 14, 2, 3, p.shirtBase);
        px(ctx, 5, by + 17, 2, 2, p.skinBase);

        px(ctx, 16, by + 11, 4, 6, PALETTE.outlineInk);
        px(ctx, 17, by + 12, 2, 3, p.shirtBase);
        px(ctx, 16, by + 11, 2, 2, p.skinBase);
        // Wooden chopsticks / spoon pixels
        px(ctx, 13, by + 10, 3, 1, '#fef3c7');
        px(ctx, 14, by + 11, 2, 1, '#e5e7eb');
      } else if (pose === 'camera_flash') {
        // Holding smartphone/camera up to snap S-rank dish!
        px(ctx, 4, by + 13, 3, 6, PALETTE.outlineInk);
        px(ctx, 5, by + 14, 2, 3, p.shirtBase);
        px(ctx, 5, by + 17, 2, 2, p.skinBase);

        px(ctx, 16, by + 10, 4, 6, PALETTE.outlineInk);
        px(ctx, 17, by + 12, 2, 3, p.shirtBase);
        px(ctx, 16, by + 10, 2, 2, p.skinBase);
        // Phone body
        px(ctx, 14, by + 8, 3, 4, '#0f172a');
        px(ctx, 15, by + 9, 1, 2, '#38bdf8');
      } else {
        // Idle / Tap Impatient
        px(ctx, 4, by + 14, 3, 6, PALETTE.outlineInk);
        px(ctx, 5, by + 15, 2, 3, p.shirtBase);
        px(ctx, 5, by + 18, 2, 2, p.skinBase);

        px(ctx, 17, by + 14, 3, 6, PALETTE.outlineInk);
        px(ctx, 17, by + 15, 2, 3, p.shirtBase);
        px(ctx, 17, by + 18, 2, 2, p.skinBase);
      }

      // 4. Head
      this.drawHead(ctx, cfg, facing, by);
    });
  }

  private drawTorso(
    ctx: CanvasRenderingContext2D,
    cfg: CustomerArchetypeConfig,
    facing: FacingDirection,
    by: number,
    seated: boolean,
  ): void {
    const p = cfg.palette;
    const torsoH = p.accessory === 'trench_cap' && !seated ? 13 : 11;

    px(ctx, 6, by + 12, 12, torsoH, PALETTE.outlineInk);
    px(ctx, 7, by + 13, 10, torsoH - 2, p.shirtBase);
    px(ctx, 7, by + 13, 10, 2, p.shirtLight);
    px(ctx, 7, by + 13 + torsoH - 4, 10, 2, p.shirtDeep);

    if (p.accessory === 'tie' && facing === 'down') {
      // Loosened crimson tie on dress shirt
      px(ctx, 10, by + 13, 4, 1, p.skinShadow);
      px(ctx, 11, by + 14, 2, 5, p.accentColor);
      px(ctx, 11, by + 14, 1, 3, p.accentLight);
    } else if (p.accessory === 'hoodie_backpack') {
      if (facing === 'up') {
        // Backpack on back
        px(ctx, 8, by + 14, 8, 7, PALETTE.outlineInk);
        px(ctx, 9, by + 15, 6, 5, p.accentColor);
        px(ctx, 9, by + 15, 6, 1, p.accentLight);
      } else {
        // Backpack shoulder straps & hoodie drawstrings
        px(ctx, 8, by + 13, 1, 7, p.accentColor);
        px(ctx, 15, by + 13, 1, 7, p.accentColor);
        if (facing === 'down') {
          px(ctx, 11, by + 14, 1, 3, '#f8fafc');
          px(ctx, 13, by + 14, 1, 3, '#f8fafc');
        }
      }
    } else if (p.accessory === 'rider_vest_helmet') {
      // Reflective yellow safety band on chest & back
      px(ctx, 7, by + 17, 10, 2, p.accentColor);
      px(ctx, 8, by + 17, 8, 1, p.accentLight);
    } else if (p.accessory === 'shoulder_towel') {
      // Classic Thai red checkered cloth over left shoulder
      px(ctx, 7, by + 12, 3, 8, p.accentColor);
      px(ctx, 8, by + 13, 1, 2, p.accentLight);
      px(ctx, 8, by + 16, 1, 2, p.accentLight);
    } else if (p.accessory === 'trench_cap') {
      // Trench collar & cyan scarf accent
      if (facing === 'down') {
        px(ctx, 10, by + 13, 4, 3, p.accentColor);
        px(ctx, 11, by + 13, 2, 2, p.accentLight);
      }
      px(ctx, 7, by + 18, 10, 1, PALETTE.outlineInk); // trench belt
    }
  }

  private drawHead(
    ctx: CanvasRenderingContext2D,
    cfg: CustomerArchetypeConfig,
    facing: FacingDirection,
    by: number,
  ): void {
    const p = cfg.palette;

    // Head outline & hair
    px(ctx, 5, by + 1, 14, 12, PALETTE.outlineInk);
    px(ctx, 6, by + 0, 12, 5, PALETTE.outlineInk);
    px(ctx, 7, by + 1, 10, 4, p.hairBase);
    px(ctx, 8, by + 1, 6, 2, p.hairHighlight);
    px(ctx, 6, by + 3, 1, 4, p.hairDeep);
    px(ctx, 17, by + 3, 1, 4, p.hairDeep);

    // Face skin
    px(ctx, 7, by + 5, 10, 7, p.skinBase);
    px(ctx, 7, by + 11, 10, 1, p.skinShadow);
    px(ctx, 8, by + 6, 8, 2, p.skinLight);

    // Mysterious Midnight Visitor wears a dark cap
    if (p.accessory === 'trench_cap') {
      px(ctx, 5, by + 2, 14, 3, '#09090b');
      px(ctx, 7, by + 1, 10, 2, '#18181b');
      if (facing === 'down') {
        px(ctx, 6, by + 4, 12, 1, p.accentLight);
      }
    }

    if (facing === 'down') {
      px(ctx, 8, by + 7, 2, 3, PALETTE.outlineInk);
      px(ctx, 8, by + 7, 1, 1, '#f8fafc');
      px(ctx, 14, by + 7, 2, 3, PALETTE.outlineInk);
      px(ctx, 14, by + 7, 1, 1, '#f8fafc');
      px(ctx, 7, by + 9, 1, 1, p.skinShadow);
      px(ctx, 16, by + 9, 1, 1, p.skinShadow);
    } else if (facing === 'up') {
      px(ctx, 6, by + 5, 12, 7, p.hairDeep);
      px(ctx, 7, by + 5, 10, 5, p.hairBase);
      if (p.accessory === 'hoodie_backpack') {
        // Hoodie rim at nape
        px(ctx, 7, by + 10, 10, 2, p.shirtDeep);
      }
    } else if (facing === 'left') {
      px(ctx, 11, by + 5, 6, 7, p.hairDeep);
      px(ctx, 12, by + 5, 4, 5, p.hairBase);
      px(ctx, 8, by + 7, 2, 3, PALETTE.outlineInk);
      px(ctx, 8, by + 7, 1, 1, '#f8fafc');
    } else {
      px(ctx, 7, by + 5, 6, 7, p.hairDeep);
      px(ctx, 8, by + 5, 4, 5, p.hairBase);
      px(ctx, 14, by + 7, 2, 3, PALETTE.outlineInk);
      px(ctx, 15, by + 7, 1, 1, '#f8fafc');
    }
  }
}

export function getArchetypeName(
  archetypeId: CustomerArchetypeId,
  lang: 'th' | 'en',
): string {
  return ARCHETYPE_BY_ID[archetypeId].copy[lang].name;
}
