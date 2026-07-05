/**
 * Keyboard + pointer-lock mouse input. Systems poll key state per tick;
 * mouse deltas accumulate and are consumed once per render frame.
 */
export class Input {
  private keys = new Set<string>();
  private mouseDX = 0;
  private mouseDY = 0;
  private clicked = false;
  pointerLocked = false;
  onLockChange: ((locked: boolean) => void) | null = null;

  constructor(private lockTarget: HTMLElement) {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'F3') e.preventDefault();
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    document.addEventListener('mousedown', (e) => {
      if (this.pointerLocked && e.button === 0) this.clicked = true;
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.pointerLocked) return;
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.lockTarget;
      if (!this.pointerLocked) this.keys.clear();
      this.onLockChange?.(this.pointerLocked);
    });
  }

  requestPointerLock(): void {
    this.lockTarget.requestPointerLock();
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }

  /** Returns accumulated mouse movement since last call and resets it. */
  consumeMouseDelta(): { dx: number; dy: number } {
    const d = { dx: this.mouseDX, dy: this.mouseDY };
    this.mouseDX = 0;
    this.mouseDY = 0;
    return d;
  }

  /** One-shot left-click check (only registered while pointer-locked). */
  consumeClick(): boolean {
    const c = this.clicked;
    this.clicked = false;
    return c;
  }

  /** One-shot key press check with automatic clearing (for toggles). */
  consumeKey(code: string): boolean {
    if (this.keys.has(code)) {
      this.keys.delete(code);
      return true;
    }
    return false;
  }
}
