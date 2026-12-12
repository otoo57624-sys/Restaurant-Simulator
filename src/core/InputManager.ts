export interface MovementVector {
  readonly x: number;
  readonly y: number;
}

export type InputActionType = 'interact' | 'quickAction' | 'settings';

export interface InputSnapshot {
  readonly move: MovementVector;
  readonly interactPressed: boolean;
  readonly quickActionPressed: boolean;
  readonly settingsPressed: boolean;
  readonly usingTouch: boolean;
}

/**
 * Unified PC (WASD / Arrow Keys, E / Enter, Space, Esc) and
 * Touch/iPad/Mobile (virtual joystick + tactile buttons) input abstraction.
 */
export class InputManager {
  private readonly keysDown = new Set<string>();
  private interactQueued = false;
  private quickActionQueued = false;
  private settingsQueued = false;

  private virtualVector: MovementVector = { x: 0, y: 0 };
  private lastInputSource: 'keyboard' | 'touch' = 'keyboard';
  private attached = false;

  public attach(): void {
    if (this.attached || typeof window === 'undefined') {
      return;
    }
    this.attached = true;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public detach(): void {
    if (!this.attached || typeof window === 'undefined') {
      return;
    }
    this.attached = false;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.keysDown.clear();
  }

  public setVirtualJoystick(x: number, y: number): void {
    const magnitude = Math.hypot(x, y);
    if (magnitude > 1) {
      this.virtualVector = { x: x / magnitude, y: y / magnitude };
    } else {
      this.virtualVector = { x, y };
    }
    if (magnitude > 0.05) {
      this.lastInputSource = 'touch';
    }
  }

  public triggerVirtualAction(action: InputActionType): void {
    this.lastInputSource = 'touch';
    if (action === 'interact') {
      this.interactQueued = true;
    } else if (action === 'quickAction') {
      this.quickActionQueued = true;
    } else {
      this.settingsQueued = true;
    }
  }

  public clearMovement(): void {
    this.keysDown.clear();
    this.virtualVector = { x: 0, y: 0 };
  }

  public consumeSnapshot(): InputSnapshot {
    let kx = 0;
    let ky = 0;

    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) {
      kx -= 1;
    }
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) {
      kx += 1;
    }
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) {
      ky -= 1;
    }
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) {
      ky += 1;
    }

    if (kx !== 0 && ky !== 0) {
      const inv = 1 / Math.SQRT2;
      kx *= inv;
      ky *= inv;
    }

    const vx = Math.abs(this.virtualVector.x) > 0.08 ? this.virtualVector.x : 0;
    const vy = Math.abs(this.virtualVector.y) > 0.08 ? this.virtualVector.y : 0;

    const move: MovementVector =
      kx !== 0 || ky !== 0 ? { x: kx, y: ky } : { x: vx, y: vy };

    const snapshot: InputSnapshot = {
      move,
      interactPressed: this.interactQueued,
      quickActionPressed: this.quickActionQueued,
      settingsPressed: this.settingsQueued,
      usingTouch: this.lastInputSource === 'touch',
    };

    this.interactQueued = false;
    this.quickActionQueued = false;
    this.settingsQueued = false;

    return snapshot;
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      if (event.code !== 'Escape') {
        return;
      }
    }

    const { code } = event;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      event.preventDefault();
    }

    if (!event.repeat) {
      if (code === 'KeyE' || code === 'Enter') {
        this.interactQueued = true;
      } else if (code === 'Space') {
        this.quickActionQueued = true;
      } else if (code === 'Escape') {
        this.settingsQueued = true;
      }
    }

    this.lastInputSource = 'keyboard';
    this.keysDown.add(code);
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.keysDown.delete(event.code);
  };

  private readonly handleBlur = (): void => {
    this.keysDown.clear();
    this.virtualVector = { x: 0, y: 0 };
  };
}
