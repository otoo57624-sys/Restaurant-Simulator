import React, { useEffect, useRef } from 'react';
import { RECIPE_BY_ID } from '../data/recipes';
import { BoilerSession, DrinkSession, WokSession } from '../systems/CookingSystem';

interface CookingMiniGameCanvasProps {
  readonly activeWok: WokSession | null;
  readonly activeBoiler: BoilerSession | null;
  readonly activeDrink: DrinkSession | null;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

function drawPxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawEllipsePx(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y += 2) {
    for (let x = -rx; x <= rx; x += 2) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 2, 2);
      }
    }
  }
}

/**
 * Dedicated 320x200 live animated HTML5 Canvas stage for the 3 Thai diner cooking mini-games
 * (Wok Hei Flame Toss, Soup Boiler Tom Yum Simmer, and 3-Step Drink Counter Rhythm).
 */
export const CookingMiniGameCanvas: React.FC<CookingMiniGameCanvasProps> = ({
  activeWok,
  activeBoiler,
  activeDrink,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ activeWok, activeBoiler, activeDrink });
  stateRef.current = { activeWok, activeBoiler, activeDrink };

  const fxRef = useRef<{
    wokTossTimer: number;
    wokSauceTimer: number;
    drinkIceLevel: number;
    drinkLiquidLevel: number;
    drinkMilkSwirl: number;
    lastWokStage: string | null;
    lastDrinkStage: string | null;
    particles: BurstParticle[];
  }>({
    wokTossTimer: 0,
    wokSauceTimer: 0,
    drinkIceLevel: 0,
    drinkLiquidLevel: 0,
    drinkMilkSwirl: 0,
    lastWokStage: null,
    lastDrinkStage: null,
    particles: [],
  });

  // Trigger dramatic stage-transition animations when stage changes
  useEffect(() => {
    const fx = fxRef.current;
    if (activeWok) {
      if (fx.lastWokStage === 'HEAT_AND_TOSS' && activeWok.stage === 'SEASONING_TAP') {
        fx.wokTossTimer = activeWok.hitWokHei ? 0.72 : 0.42;
        const count = activeWok.hitWokHei ? 34 : 14;
        for (let i = 0; i < count; i += 1) {
          fx.particles.push({
            x: 152 + (Math.random() - 0.5) * 44,
            y: 112 + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 140,
            vy: -70 - Math.random() * 110,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.3,
            color:
              activeWok.hitWokHei
                ? i % 3 === 0
                  ? '#fffbeb'
                  : i % 2 === 0
                    ? '#fde047'
                    : '#f97316'
                : activeWok.burnt
                  ? '#4b5563'
                  : '#fbbf24',
            size: i % 4 === 0 ? 4 : 3,
          });
        }
      } else if (fx.lastWokStage === 'SEASONING_TAP' && activeWok.stage === 'READY_TO_PLATE') {
        fx.wokSauceTimer = 0.5;
        for (let i = 0; i < 18; i += 1) {
          fx.particles.push({
            x: 152 + (Math.random() - 0.5) * 34,
            y: 110,
            vx: (Math.random() - 0.5) * 70,
            vy: -40 - Math.random() * 50,
            life: 0,
            maxLife: 0.42,
            color: i % 2 === 0 ? '#d97706' : '#fef3c7',
            size: 3,
          });
        }
      }
      fx.lastWokStage = activeWok.stage;
    } else {
      fx.lastWokStage = null;
    }

    if (activeDrink) {
      if (activeDrink.stage === 'SCOOP_ICE' && fx.lastDrinkStage !== 'SCOOP_ICE') {
        fx.drinkIceLevel = 0;
        fx.drinkLiquidLevel = 0;
        fx.drinkMilkSwirl = 0;
      } else if (fx.lastDrinkStage === 'SCOOP_ICE' && activeDrink.stage === 'POUR_BASE') {
        fx.drinkIceLevel = 1;
        for (let i = 0; i < 14; i += 1) {
          fx.particles.push({
            x: 160 + (Math.random() - 0.5) * 26,
            y: 96,
            vx: (Math.random() - 0.5) * 75,
            vy: -35 - Math.random() * 45,
            life: 0,
            maxLife: 0.4,
            color: i % 2 === 0 ? '#e0f2fe' : '#ffffff',
            size: 3,
          });
        }
      } else if (fx.lastDrinkStage === 'POUR_BASE' && activeDrink.stage === 'SWIRL_MILK') {
        fx.drinkLiquidLevel = 1;
        for (let i = 0; i < 14; i += 1) {
          fx.particles.push({
            x: 160 + (Math.random() - 0.5) * 24,
            y: 112,
            vx: (Math.random() - 0.5) * 60,
            vy: -30 - Math.random() * 35,
            life: 0,
            maxLife: 0.38,
            color: activeDrink.recipeId === 'thai_iced_tea' ? '#fb923c' : '#85583a',
            size: 3,
          });
        }
      }
      fx.lastDrinkStage = activeDrink.stage;
    } else {
      fx.lastDrinkStage = null;
    }
  }, [activeWok, activeDrink]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      const fx = fxRef.current;
      if (fx.wokTossTimer > 0) {
        fx.wokTossTimer = Math.max(0, fx.wokTossTimer - dt);
      }
      if (fx.wokSauceTimer > 0) {
        fx.wokSauceTimer = Math.max(0, fx.wokSauceTimer - dt);
      }
      for (let i = fx.particles.length - 1; i >= 0; i -= 1) {
        const p = fx.particles[i]!;
        p.life += dt;
        if (p.life >= p.maxLife) {
          fx.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr =
          typeof window !== 'undefined'
            ? Math.min(3, Math.max(1, window.devicePixelRatio || 1))
            : 1;
        const targetW = Math.round(320 * dpr);
        const targetH = Math.round(200 * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
        const { activeWok: wok, activeBoiler: boiler, activeDrink: drink } = stateRef.current;

        // Micro camera shake during dramatic Wok Hei burst
        const shakeAmp = fx.wokTossTimer > 0.2 && wok?.hitWokHei ? 3 : 0;
        const shakeX = shakeAmp > 0 ? Math.round(Math.sin(elapsed * 95) * shakeAmp) : 0;
        const shakeY = shakeAmp > 0 ? Math.round(Math.cos(elapsed * 82) * shakeAmp) : 0;

        ctx.save();
        ctx.clearRect(0, 0, 320, 200);
        ctx.translate(shakeX, shakeY);

        if (wok) {
          renderWokStage(ctx, wok, fx.wokTossTimer, fx.wokSauceTimer, elapsed);
        } else if (boiler) {
          renderBoilerStage(ctx, boiler, elapsed);
        } else if (drink) {
          renderDrinkStage(ctx, drink, fx.drinkIceLevel, fx.drinkLiquidLevel, elapsed);
        }

        // Shared burst particles on top
        for (const p of fx.particles) {
          drawPxRect(ctx, p.x, p.y, p.size, p.size, p.color);
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={200}
      className="pixelated block w-full h-auto border-2 border-[#4a2c1d] bg-[#14101f]"
    />
  );
};

function renderWokStage(
  ctx: CanvasRenderingContext2D,
  wok: WokSession,
  tossTimer: number,
  sauceTimer: number,
  elapsed: number,
): void {
  // 1. Stainless & Mint-Tile Kitchen Stove Backdrop
  drawPxRect(ctx, 0, 0, 320, 200, '#131624');
  for (let x = 0; x < 320; x += 32) {
    drawPxRect(ctx, x, 0, 30, 56, '#1b2236');
    drawPxRect(ctx, x, 54, 32, 2, '#0f131f');
  }
  // Brushed stainless stovetop deck
  drawPxRect(ctx, 0, 56, 320, 144, '#242b3d');
  drawPxRect(ctx, 0, 56, 320, 4, '#475569');
  // Warm overhead tungsten light pool
  const glow = ctx.createRadialGradient(154, 114, 12, 154, 114, 120);
  glow.addColorStop(0, 'rgba(255, 196, 100, 0.22)');
  glow.addColorStop(1, 'rgba(255, 196, 100, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(20, 10, 270, 180);

  // 2. Cast-Iron Burner Ring + Roaring Blue & Orange Gas Flames
  drawEllipsePx(ctx, 154, 128, 68, 34, '#090b12');
  drawEllipsePx(ctx, 154, 126, 60, 28, '#1e293b');
  const flicker = Math.floor(elapsed * 16) % 2;
  // Gas jets ring
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const jx = 154 + Math.cos(a) * 52;
    const jy = 126 + Math.sin(a) * 23;
    drawPxRect(ctx, jx - 3, jy - 2, 6, 4, i % 2 === flicker ? '#38bdf8' : '#7dd3fc');
  }

  // Dynamic flame tongues underneath wok
  const heatIntensity = wok.stage === 'HEAT_AND_TOSS' ? wok.heatLevel : 0.72;
  const flameCount = Math.round(6 + heatIntensity * 12);
  for (let i = 0; i < flameCount; i += 1) {
    const fx = 104 + ((i * 19 + Math.floor(elapsed * 24) * 7) % 100);
    const fh = Math.round(8 + heatIntensity * 18 + Math.sin(elapsed * 18 + i) * 4);
    drawPxRect(ctx, fx, 124 - fh, 6, fh, '#f97316');
    drawPxRect(ctx, fx + 1, 124 - Math.round(fh * 0.65), 4, Math.round(fh * 0.65), '#fde047');
  }

  // 3. Carbon-Steel Wok (with dramatic toss tilt!)
  const tossLift = tossTimer > 0 ? Math.round(Math.sin((tossTimer / 0.72) * Math.PI) * 16) : 0;
  const wokCx = 154;
  const wokCy = 114 - tossLift;

  // Wooden handle extending right
  drawPxRect(ctx, wokCx + 52, wokCy - 6, 46, 10, '#140c08');
  drawPxRect(ctx, wokCx + 54, wokCy - 4, 42, 6, '#7c3f23');
  drawPxRect(ctx, wokCx + 54, wokCy - 4, 42, 2, '#a85a32');

  // Heavy wok bowl + inner carbon-steel sheen
  drawEllipsePx(ctx, wokCx, wokCy + 3, 62, 36, '#090814');
  drawEllipsePx(ctx, wokCx, wokCy, 60, 34, '#1f2533');
  drawEllipsePx(ctx, wokCx, wokCy - 2, 56, 30, '#2c3447');
  drawEllipsePx(ctx, wokCx, wokCy - 1, 50, 26, '#171c29');
  // Metallic rim specular arc
  drawPxRect(ctx, wokCx - 38, wokCy - 28, 36, 2, '#94a3b8');

  // Sizzling oil puddle + dancing ingredients inside wok
  drawEllipsePx(ctx, wokCx, wokCy + 2, 34, 17, wok.burnt ? '#1c1917' : '#78350f');
  drawEllipsePx(ctx, wokCx, wokCy + 1, 28, 13, wok.burnt ? '#292524' : '#b45309');

  const isOmelette = wok.recipeId === 'thai_omelette';
  const isFriedRice = wok.recipeId === 'thai_fried_rice';
  const leapY = tossTimer > 0 ? Math.round(Math.sin((tossTimer / 0.72) * Math.PI) * 32) : 0;

  for (let i = 0; i < 14; i += 1) {
    const hop = Math.round(Math.abs(Math.sin(elapsed * 11 + i * 1.4)) * (3 + heatIntensity * 6));
    const ix = wokCx - 26 + ((i * 13) % 52);
    const iy = wokCy - 4 + ((i * 7) % 14) - hop - leapY;
    const col = wok.burnt
      ? '#3f3f46'
      : isOmelette
        ? i % 2 === 0
          ? '#fbbf24'
          : '#fef08a'
        : isFriedRice
          ? i % 3 === 0
            ? '#fef08a'
            : i % 3 === 1
              ? '#fbbf24'
              : '#22c55e'
          : i % 4 === 0
            ? '#ef4444'
            : i % 4 === 1
              ? '#22c55e'
              : i % 4 === 2
                ? '#d97a73'
                : '#fffbeb';
    drawPxRect(ctx, ix, iy, 5, 4, col);
  }

  // Roaring Pixel Fire Column during Wok Hei Hit!
  if (tossTimer > 0 && wok.hitWokHei) {
    const colH = Math.round(32 + Math.sin(elapsed * 30) * 10);
    for (let x = wokCx - 30; x <= wokCx + 24; x += 8) {
      drawPxRect(ctx, x, wokCy - colH, 10, colH, '#f97316');
      drawPxRect(ctx, x + 2, wokCy - colH + 8, 6, colH - 8, '#fde047');
      drawPxRect(ctx, x + 3, wokCy - 14, 4, 14, '#fffbeb');
    }
    ctx.font = 'bold 11px "Press Start 2P", "Pixelify Sans", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090814';
    ctx.fillText(`WOK HEI! x${Math.max(1, wok.comboStreak)}`, wokCx + 1, 31);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`WOK HEI! x${Math.max(1, wok.comboStreak)}`, wokCx, 30);
  }

  // 4. Stage-Specific Visual Props & Gauges
  if (wok.stage === 'HEAT_AND_TOSS') {
    // Glowing Flame-Arc Gauge across top of canvas
    const gx = 36;
    const gy = 16;
    const gw = 248;
    const gh = 16;
    drawPxRect(ctx, gx - 2, gy - 2, gw + 4, gh + 4, '#090814');
    drawPxRect(ctx, gx, gy, gw, gh, '#1e1b33');

    const sweetX = gx + Math.round((wok.sweetStart / 1.15) * gw);
    const sweetW = Math.max(14, Math.round(((wok.sweetEnd - wok.sweetStart) / 1.15) * gw));
    drawPxRect(ctx, sweetX, gy, sweetW, gh, '#ca8a04');
    drawPxRect(ctx, sweetX, gy, sweetW, 3, '#fef08a');

    const redX = gx + Math.round((0.93 / 1.15) * gw);
    drawPxRect(ctx, redX, gy, gx + gw - redX, gh, '#991b1b');

    const needleX = gx + Math.min(gw - 4, Math.round((wok.heatLevel / 1.15) * gw));
    drawPxRect(ctx, needleX - 2, gy - 3, 6, gh + 6, '#ffffff');
    drawPxRect(ctx, needleX - 1, gy - 2, 4, gh + 4, wok.heatLevel > 0.93 ? '#ef4444' : '#38bdf8');
  } else if (wok.stage === 'SEASONING_TAP') {
    // Animated Sauce Bottle & Ladle sweeping over target spice bar
    const gx = 40;
    const gy = 20;
    const gw = 240;
    const gh = 14;
    drawPxRect(ctx, gx - 2, gy - 2, gw + 4, gh + 4, '#090814');
    drawPxRect(ctx, gx, gy, gw, gh, '#1e1b33');

    const targetX = gx + Math.round(wok.targetSeasoning * gw);
    drawPxRect(ctx, targetX - 16, gy, 32, gh, '#15803d');
    drawPxRect(ctx, targetX - 16, gy, 32, 3, '#4ade80');

    const cursorX = gx + Math.round(wok.seasoningCursor * gw);
    drawPxRect(ctx, cursorX - 2, gy - 3, 5, gh + 6, '#fde047');

    // Bottle sprite hovering above pan synced with cursor
    const bx = 94 + Math.round(wok.seasoningCursor * 120);
    drawPxRect(ctx, bx, 46, 12, 20, '#090814');
    drawPxRect(ctx, bx + 1, 47, 10, 18, '#7c2d12');
    drawPxRect(ctx, bx + 3, 41, 6, 6, '#ef4444');
    drawPxRect(ctx, bx + 2, 52, 8, 6, '#f5ebd6');
  } else {
    // Stage 3: Porcelain Plate sliding in on left
    const plateX = 48;
    const plateY = 122;
    drawEllipsePx(ctx, plateX, plateY, 34, 24, '#090814');
    drawEllipsePx(ctx, plateX, plateY - 2, 32, 22, '#f8fafc');
    drawEllipsePx(ctx, plateX, plateY - 2, 26, 17, '#3b82f6');
    drawEllipsePx(ctx, plateX, plateY - 2, 24, 15, '#f1f5f9');
    if (sauceTimer > 0) {
      drawPxRect(ctx, wokCx - 4, wokCy - 24, 8, 8, '#fde047');
    }
  }
}

function renderBoilerStage(
  ctx: CanvasRenderingContext2D,
  boiler: BoilerSession,
  elapsed: number,
): void {
  // Backdrop & glowing burner
  drawPxRect(ctx, 0, 0, 320, 200, '#121826');
  drawPxRect(ctx, 0, 62, 320, 138, '#1e293b');
  drawEllipsePx(ctx, 148, 126, 74, 38, '#090814');
  drawEllipsePx(ctx, 148, 124, 68, 34, boiler.overboiled ? '#dc2626' : '#38bdf8');

  // Thai Aluminum Hotpot with Center Chimney
  drawEllipsePx(ctx, 148, 114, 66, 40, '#090814');
  drawEllipsePx(ctx, 148, 110, 64, 38, '#cbd5e1');
  drawEllipsePx(ctx, 148, 108, 56, 32, boiler.overboiled ? '#7f1d1d' : '#ea580c');
  drawEllipsePx(ctx, 148, 106, 50, 28, boiler.overboiled ? '#991b1b' : '#f97316');

  // Floating noodles, shrimp & crispy pork bobbing in broth
  const bob = Math.round(Math.sin(elapsed * 6) * 2);
  for (let nx = 108; nx <= 178; nx += 14) {
    drawPxRect(ctx, nx, 104 + bob, 10, 5, '#fde047');
    drawPxRect(ctx, nx + 2, 112 - bob, 9, 4, '#facc15');
  }
  drawPxRect(ctx, 114, 92 + bob, 12, 8, '#fb7185'); // shrimp
  drawPxRect(ctx, 174, 94 - bob, 12, 8, '#f59e0b'); // crispy pork
  drawPxRect(ctx, 172, 114 + bob, 10, 8, '#ffffff'); // egg

  // Center aluminum chimney
  drawPxRect(ctx, 134, 64, 28, 44, '#090814');
  drawPxRect(ctx, 136, 66, 24, 40, '#94a3b8');
  drawPxRect(ctx, 138, 66, 8, 40, '#f8fafc');
  drawPxRect(ctx, 140, 62, 16, 6, '#fb923c');

  // Rising Tom Yum boiling bubbles
  const bubbleRate = boiler.progress > 0.65 ? 9 : 4;
  for (let b = 0; b < bubbleRate; b += 1) {
    const cycle = (elapsed * 1.4 + b * 0.21) % 1;
    const bx = 104 + ((b * 27) % 88);
    const by = 122 - cycle * 42;
    drawPxRect(ctx, bx, by, cycle < 0.5 ? 5 : 3, cycle < 0.5 ? 5 : 3, '#fed7aa');
  }

  // Right-Side Boiling Thermometer Gauge
  const tx = 266;
  const ty = 24;
  const th = 148;
  drawPxRect(ctx, tx - 3, ty - 3, 24, th + 6, '#090814');
  drawPxRect(ctx, tx, ty, 18, th, '#141024');

  const peakTop = ty + th - Math.round(boiler.peakEnd * (th / 1.18));
  const peakBot = ty + th - Math.round(boiler.peakStart * (th / 1.18));
  drawPxRect(ctx, tx, peakTop, 18, Math.max(8, peakBot - peakTop), '#15803d');
  drawPxRect(ctx, tx, peakTop, 18, 2, '#4ade80');

  const fillH = Math.min(th, Math.round((boiler.progress / 1.18) * th));
  const inPeak = boiler.progress >= boiler.peakStart && boiler.progress <= boiler.peakEnd;
  drawPxRect(
    ctx,
    tx + 3,
    ty + th - fillH,
    12,
    fillH,
    boiler.overboiled ? '#ef4444' : inPeak ? '#fde047' : '#38bdf8',
  );
}

function renderDrinkStage(
  ctx: CanvasRenderingContext2D,
  drink: DrinkSession,
  iceDone: number,
  liquidDone: number,
  elapsed: number,
): void {
  const isTea = RECIPE_BY_ID[drink.recipeId].id === 'thai_iced_tea';
  const liquidColor = isTea ? '#ea580c' : '#4a2a18';
  const liquidLight = isTea ? '#fb923c' : '#734529';

  // Warm Teak Counter Backdrop
  drawPxRect(ctx, 0, 0, 320, 200, '#1e1410');
  drawPxRect(ctx, 0, 140, 320, 60, '#3e2418');
  drawPxRect(ctx, 0, 140, 320, 4, '#6e422b');

  // Tall Crystal Glass centered at x=160
  const gx = 128;
  const gy = 54;
  const gw = 64;
  const gh = 104;
  drawPxRect(ctx, gx - 3, gy - 2, gw + 6, gh + 4, '#090814');
  drawPxRect(ctx, gx, gy, gw, gh, '#334155');
  drawPxRect(ctx, gx + 4, gy + 4, gw - 8, gh - 8, '#0f172a');

  // Fill liquid if POUR_BASE done or active
  if (liquidDone > 0 || drink.stage === 'SWIRL_MILK') {
    drawPxRect(ctx, gx + 4, gy + 26, gw - 8, gh - 30, liquidColor);
    drawPxRect(ctx, gx + 8, gy + 28, 18, gh - 34, liquidLight);
  } else if (drink.stage === 'POUR_BASE') {
    const partial = Math.round(30 + Math.abs(Math.sin(elapsed * 4)) * 20);
    drawPxRect(ctx, gx + 4, gy + gh - 4 - partial, gw - 8, partial, liquidColor);
  }

  // Faceted sparkling ice cubes if SCOOP_ICE done or active
  if (iceDone > 0 || drink.stage !== 'SCOOP_ICE') {
    for (let i = 0; i < 6; i += 1) {
      const ix = gx + 8 + (i % 3) * 16;
      const iy = gy + 12 + Math.floor(i / 3) * 16;
      drawPxRect(ctx, ix, iy, 14, 14, '#7dd3fc');
      drawPxRect(ctx, ix + 2, iy + 2, 9, 9, '#e0f2fe');
      drawPxRect(ctx, ix + 3, iy + 3, 4, 3, '#ffffff');
    }
  }

  // Creamy milk ribbon preview during SWIRL_MILK
  if (drink.stage === 'SWIRL_MILK') {
    drawPxRect(ctx, gx + 8, gy + 20, gw - 16, 8, '#fef3c7');
    drawPxRect(ctx, gx + 20, gy + 28, 10, 22, '#fffbeb');
  }

  // Glass specular highlight
  drawPxRect(ctx, gx + 8, gy + 8, 4, gh - 16, 'rgba(255,255,255,0.32)');
  drawPxRect(ctx, gx - 2, gy - 2, gw + 4, 4, '#f8fafc');

  // Top Oscillating Rhythm Bar (Center Sweet Zone)
  const barX = 44;
  const barY = 16;
  const barW = 232;
  const barH = 16;
  drawPxRect(ctx, barX - 2, barY - 2, barW + 4, barH + 4, '#090814');
  drawPxRect(ctx, barX, barY, barW, barH, '#191533');

  // 40%..60% cyan/gold center target
  const sweetX = barX + Math.round(barW * 0.4);
  const sweetW = Math.round(barW * 0.2);
  drawPxRect(ctx, sweetX, barY, sweetW, barH, '#0e7490');
  drawPxRect(ctx, sweetX, barY, sweetW, 3, '#35e8ff');

  const cursorX = barX + Math.round(drink.cursor * barW);
  drawPxRect(ctx, cursorX - 3, barY - 3, 6, barH + 6, '#fde047');

  // Hovering Scoop / Pouring Pot / Milk Can synced above glass
  const propX = 110 + Math.round(drink.cursor * 80);
  if (drink.stage === 'SCOOP_ICE') {
    drawPxRect(ctx, propX, 38, 16, 12, '#cbd5e1');
    drawPxRect(ctx, propX + 3, 40, 8, 6, '#bae6fd');
  } else if (drink.stage === 'POUR_BASE') {
    drawPxRect(ctx, propX, 36, 18, 14, liquidColor);
    drawPxRect(ctx, propX + 6, 50, 4, 18, liquidLight);
  } else {
    drawPxRect(ctx, propX, 36, 14, 14, '#f8fafc');
    drawPxRect(ctx, propX + 1, 41, 12, 4, '#38bdf8');
    drawPxRect(ctx, propX + 5, 50, 4, 16, '#fffbeb');
  }
}
