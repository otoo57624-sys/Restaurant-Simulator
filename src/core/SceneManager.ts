export type GameSceneId = 'TITLE' | 'DINER_SCENE';

export interface SceneTransitionState {
  readonly currentScene: GameSceneId;
  readonly previousScene: GameSceneId | null;
  readonly transitioning: boolean;
  readonly transitionProgress: number; // 0..1
}

export type SceneListener = (state: SceneTransitionState) => void;

/**
 * Coordinates clean, deterministic transitions between TITLE and DINER_SCENE
 * with an optional fade curtain progress value for canvas/UI rendering.
 */
export class SceneManager {
  private currentScene: GameSceneId;
  private previousScene: GameSceneId | null = null;
  private targetScene: GameSceneId | null = null;
  private transitionProgress = 0;
  private readonly listeners = new Set<SceneListener>();

  constructor(initialScene: GameSceneId = 'TITLE') {
    this.currentScene = initialScene;
  }

  public getState(): SceneTransitionState {
    return {
      currentScene: this.currentScene,
      previousScene: this.previousScene,
      transitioning: this.targetScene !== null,
      transitionProgress: this.transitionProgress,
    };
  }

  public transitionTo(nextScene: GameSceneId, immediate = false): void {
    if (nextScene === this.currentScene && this.targetScene === null) {
      return;
    }

    if (immediate) {
      this.previousScene = this.currentScene;
      this.currentScene = nextScene;
      this.targetScene = null;
      this.transitionProgress = 0;
      this.emit();
      return;
    }

    this.targetScene = nextScene;
    this.transitionProgress = 0;
    this.emit();
  }

  public update(dtSeconds: number): void {
    if (this.targetScene === null) {
      return;
    }

    this.transitionProgress = Math.min(1, this.transitionProgress + dtSeconds * 4.5);
    if (this.transitionProgress >= 1) {
      this.previousScene = this.currentScene;
      this.currentScene = this.targetScene;
      this.targetScene = null;
      this.transitionProgress = 0;
    }
    this.emit();
  }

  public subscribe(listener: SceneListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => listener(snapshot));
  }
}
