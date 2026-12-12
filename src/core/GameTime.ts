export type ShiftPhase = 'PRE_OPENING' | 'NIGHT_SHIFT' | 'CLOSING_TIME';

export interface AmbientLightingState {
  readonly skyTop: readonly [number, number, number];
  readonly skyBottom: readonly [number, number, number];
  readonly ambientOverlayColor: string;
  readonly ambientDarkness: number;
  readonly sunWarmth: number;
  readonly neonIntensity: number;
  readonly lampGlow: number;
  readonly dawnCoolness: number;
}

export interface ClockSnapshot {
  readonly nightNumber: number;
  readonly minutesSince1600: number;
  readonly formattedTime: string;
  readonly hour24: number;
  readonly minute: number;
  readonly phase: ShiftPhase;
  readonly isOpen: boolean;
}

const TOTAL_SHIFT_MINUTES = 720; // 16:00 -> 04:00 (12 hours)
const NIGHT_SHIFT_START_MINUTES = 120; // 18:00
const CLOSING_START_MINUTES = 660; // 03:00 -> closing transition toward 04:00

// Milestone offsets for interactive day/night cycle testing:
// 0 (16:00 Pre-Opening) -> 120 (18:00 Night Shift) -> 480 (00:00 Midnight) -> 720 (04:00 Closing Dawn)
const LIGHTING_MILESTONES = [0, 120, 480, 720] as const;

function lerp(a: number, b: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return a + (b - a) * clamped;
}

function lerpRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): readonly [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

/**
 * Manages the night counter, 16:00 -> 04:00 in-game clock, smooth time transitions,
 * and dynamic ambient lighting interpolation across late afternoon, neon night, and dawn.
 */
export class GameTime {
  private nightNumber = 1;
  private minutesSince1600 = 0; // 0 = 16:00, 120 = 18:00, 720 = 04:00
  private targetMinutes: number | null = null;
  private pendingNextNight = false;
  private isOpen = false;
  private minutesPerRealSecond = 2.0; // Gentle pace: 1 in-game hour = 30s real time

  constructor(initialNight = 1, initialMinutes = 0, initialOpen = false) {
    this.nightNumber = Math.max(1, initialNight);
    this.minutesSince1600 = Math.max(0, Math.min(TOTAL_SHIFT_MINUTES, initialMinutes));
    this.isOpen = initialOpen;
  }

  public tick(dtSeconds: number, timeMultiplier = 1): void {
    if (this.targetMinutes !== null) {
      const diff = this.targetMinutes - this.minutesSince1600;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), dtSeconds * 340);
      this.minutesSince1600 += step;

      if (Math.abs(this.targetMinutes - this.minutesSince1600) < 0.5) {
        this.minutesSince1600 = this.targetMinutes;
        this.targetMinutes = null;
        if (this.pendingNextNight) {
          this.pendingNextNight = false;
          this.nightNumber += 1;
          this.minutesSince1600 = 0;
          this.isOpen = false;
        }
      }
      return;
    }

    if (this.minutesSince1600 < TOTAL_SHIFT_MINUTES) {
      const prevMinutes = this.minutesSince1600;
      this.minutesSince1600 = Math.min(
        TOTAL_SHIFT_MINUTES,
        this.minutesSince1600 + dtSeconds * this.minutesPerRealSecond * timeMultiplier,
      );
      if (
        prevMinutes < NIGHT_SHIFT_START_MINUTES &&
        this.minutesSince1600 >= NIGHT_SHIFT_START_MINUTES &&
        !this.isOpen
      ) {
        this.isOpen = true;
      }
      if (this.minutesSince1600 >= TOTAL_SHIFT_MINUTES && this.isOpen) {
        this.isOpen = false;
      }
    }
  }

  public toggleOpenSignAndCycleLighting(): { nextOpen: boolean; transitionedToNextNight: boolean } {
    const current = this.minutesSince1600;

    // If at Closing Time (04:00) and closed, start the next night smoothly
    if (current >= TOTAL_SHIFT_MINUTES - 2) {
      this.nightNumber += 1;
      this.minutesSince1600 = 0;
      this.targetMinutes = null;
      this.pendingNextNight = false;
      this.isOpen = false;
      return { nextOpen: false, transitionedToNextNight: true };
    }

    // Toggle open/close sign and smoothly sweep to the next key lighting milestone
    const nextOpen = !this.isOpen;
    this.isOpen = nextOpen;

    let nextMilestone: number = TOTAL_SHIFT_MINUTES;
    for (const m of LIGHTING_MILESTONES) {
      if (m > current + 12) {
        nextMilestone = m;
        break;
      }
    }
    this.targetMinutes = nextMilestone;
    if (nextMilestone >= TOTAL_SHIFT_MINUTES) {
      this.isOpen = false;
    }
    return { nextOpen: this.isOpen, transitionedToNextNight: false };
  }

  public setIsOpen(open: boolean): void {
    this.isOpen = open;
  }

  public setState(nightNumber: number, minutesSince1600: number, isOpen: boolean): void {
    this.nightNumber = Math.max(1, nightNumber);
    this.minutesSince1600 = Math.max(0, Math.min(TOTAL_SHIFT_MINUTES, minutesSince1600));
    this.targetMinutes = null;
    this.pendingNextNight = false;
    this.isOpen = isOpen;
  }

  public getPhase(): ShiftPhase {
    if (this.minutesSince1600 < NIGHT_SHIFT_START_MINUTES) {
      return 'PRE_OPENING';
    }
    if (this.minutesSince1600 >= CLOSING_START_MINUTES) {
      return 'CLOSING_TIME';
    }
    return 'NIGHT_SHIFT';
  }

  public getSnapshot(): ClockSnapshot {
    const totalMinutes24 = (16 * 60 + Math.floor(this.minutesSince1600)) % (24 * 60);
    const hour24 = Math.floor(totalMinutes24 / 60);
    const minute = totalMinutes24 % 60;
    const hh = String(hour24).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');

    return {
      nightNumber: this.nightNumber,
      minutesSince1600: this.minutesSince1600,
      formattedTime: `${hh}:${mm}`,
      hour24,
      minute,
      phase: this.getPhase(),
      isOpen: this.isOpen,
    };
  }

  public getLightingState(): AmbientLightingState {
    const m = this.minutesSince1600;

    // Color keyframes:
    // 0m   (16:00): Warm amber late afternoon
    // 120m (18:00): Sunset dusk -> neon turn-on
    // 210m (19:30): Deep midnight indigo
    // 600m (02:00): Deepest midnight
    // 720m (04:00): Quiet cool pre-dawn lavender-slate
    const afternoonTop: readonly [number, number, number] = [66, 46, 78];
    const afternoonBottom: readonly [number, number, number] = [214, 126, 72];
    const duskTop: readonly [number, number, number] = [32, 22, 58];
    const duskBottom: readonly [number, number, number] = [138, 62, 86];
    const nightTop: readonly [number, number, number] = [8, 9, 26];
    const nightBottom: readonly [number, number, number] = [20, 18, 48];
    const dawnTop: readonly [number, number, number] = [24, 30, 62];
    const dawnBottom: readonly [number, number, number] = [74, 88, 128];

    let skyTop: readonly [number, number, number] = nightTop;
    let skyBottom: readonly [number, number, number] = nightBottom;
    let ambientDarkness = 0.28;
    let sunWarmth = 0;
    let neonIntensity = 1;
    let lampGlow = 1;
    let dawnCoolness = 0;
    let overlayRgb: readonly [number, number, number] = [10, 12, 34];

    if (m <= 120) {
      const t = m / 120;
      skyTop = lerpRgb(afternoonTop, duskTop, t);
      skyBottom = lerpRgb(afternoonBottom, duskBottom, t);
      overlayRgb = lerpRgb([255, 168, 92], [36, 20, 56], t);
      ambientDarkness = lerp(0.14, 0.24, t);
      sunWarmth = lerp(1, 0.35, t);
      neonIntensity = lerp(0.25, 0.85, t);
      lampGlow = lerp(0.25, 0.8, t);
    } else if (m <= 210) {
      const t = (m - 120) / 90;
      skyTop = lerpRgb(duskTop, nightTop, t);
      skyBottom = lerpRgb(duskBottom, nightBottom, t);
      overlayRgb = lerpRgb([36, 20, 56], [10, 12, 34], t);
      ambientDarkness = lerp(0.24, 0.36, t);
      sunWarmth = lerp(0.35, 0, t);
      neonIntensity = lerp(0.85, 1.0, t);
      lampGlow = lerp(0.8, 1.0, t);
    } else if (m <= 600) {
      skyTop = nightTop;
      skyBottom = nightBottom;
      overlayRgb = [10, 12, 34];
      ambientDarkness = 0.36;
      sunWarmth = 0;
      neonIntensity = 1.0;
      lampGlow = 1.0;
    } else {
      const t = (m - 600) / 120;
      skyTop = lerpRgb(nightTop, dawnTop, t);
      skyBottom = lerpRgb(nightBottom, dawnBottom, t);
      overlayRgb = lerpRgb([10, 12, 34], [48, 66, 108], t);
      ambientDarkness = lerp(0.36, 0.22, t);
      neonIntensity = lerp(1.0, 0.45, t);
      lampGlow = lerp(1.0, 0.52, t);
      dawnCoolness = t;
    }

    if (this.isOpen) {
      neonIntensity = Math.min(1.0, neonIntensity + 0.15);
    }

    return {
      skyTop,
      skyBottom,
      ambientOverlayColor: `rgba(${overlayRgb[0]}, ${overlayRgb[1]}, ${overlayRgb[2]}, ${ambientDarkness.toFixed(3)})`,
      ambientDarkness,
      sunWarmth,
      neonIntensity,
      lampGlow,
      dawnCoolness,
    };
  }
}
