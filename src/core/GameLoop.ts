export type TickCallback = (fixedDt: number) => void;
export type RenderCallback = (alpha: number, totalElapsedSeconds: number) => void;

export interface GameLoopOptions {
  readonly fixedStepSeconds?: number;
  readonly maxFrameDeltaSeconds?: number;
  readonly onTick: TickCallback;
  readonly onRender: RenderCallback;
}

/**
 * Fixed-timestep 60 Hz simulation loop decoupled from requestAnimationFrame rendering.
 * Supports clean pause/resume and simulation speed multipliers.
 */
export class GameLoop {
  private readonly fixedStep: number;
  private readonly maxFrameDelta: number;
  private readonly onTick: TickCallback;
  private readonly onRender: RenderCallback;

  private rafId: number | null = null;
  private lastTimestampMs = 0;
  private accumulatorSeconds = 0;
  private elapsedSeconds = 0;
  private paused = false;
  private speedMultiplier = 1;
  private running = false;

  constructor(options: GameLoopOptions) {
    this.fixedStep = options.fixedStepSeconds ?? 1 / 60;
    this.maxFrameDelta = options.maxFrameDeltaSeconds ?? 0.1;
    this.onTick = options.onTick;
    this.onRender = options.onRender;
  }

  public start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTimestampMs = performance.now();
    this.rafId = requestAnimationFrame(this.frame);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused) {
      this.lastTimestampMs = performance.now();
    }
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = Math.max(0.25, Math.min(16, multiplier));
  }

  public getSpeedMultiplier(): number {
    return this.speedMultiplier;
  }

  private readonly frame = (timestampMs: number): void => {
    if (!this.running) {
      return;
    }

    const rawDeltaSeconds = (timestampMs - this.lastTimestampMs) / 1000;
    this.lastTimestampMs = timestampMs;

    const clampedDelta = Math.min(Math.max(0, rawDeltaSeconds), this.maxFrameDelta);

    if (!this.paused) {
      const scaledDelta = clampedDelta * this.speedMultiplier;
      this.accumulatorSeconds += scaledDelta;
      this.elapsedSeconds += clampedDelta;

      let safetySteps = 0;
      const maxStepsPerFrame = 24;
      while (this.accumulatorSeconds >= this.fixedStep && safetySteps < maxStepsPerFrame) {
        this.onTick(this.fixedStep);
        this.accumulatorSeconds -= this.fixedStep;
        safetySteps += 1;
      }

      if (safetySteps >= maxStepsPerFrame) {
        this.accumulatorSeconds = 0;
      }
    }

    const interpolationAlpha = this.accumulatorSeconds / this.fixedStep;
    this.onRender(interpolationAlpha, this.elapsedSeconds);

    this.rafId = requestAnimationFrame(this.frame);
  };
}
