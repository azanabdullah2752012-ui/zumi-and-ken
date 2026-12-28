/**
 * Mode-isolated InputRouter (Phase R1):
 * Strictly separates Mode A (Follow Camera) and Mode B (Observation Camera) bindings.
 * Adds toggleable Camera Lock (V) and non-conflicting tap-Q (call nearest) / hold-Q (call both).
 * Switching modes or hiding the tab flushes all transient held keys and drag state.
 */
export type CameraMode = 'follow' | 'observe';
export type FocusTarget = 'zumi' | 'ken' | 'player';

export interface FollowInputSnapshot {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  jump: boolean;
}

export interface ObserveInputSnapshot {
  panX: number;
  panZ: number;
  altDelta: number;
  boost: boolean;
}

export class InputRouter {
  private keys = new Set<string>();
  public mode: CameraMode = 'follow';
  public dragActive = false;

  onKeyDown(key: string): {
    toggleMode?: boolean;
    toggleLock?: boolean;
    pet?: boolean;
    callDown?: boolean;
    focus?: FocusTarget;
    escape?: boolean;
  } {
    const k = key.toLowerCase();
    if (k === 'tab') {
      this.flush();
      return { toggleMode: true };
    }
    if (k === 'escape') {
      this.flush();
      return { escape: true };
    }

    const wasHeld = this.keys.has(k);
    this.keys.add(k);

    if (this.mode === 'follow') {
      if (k === 'v' && !wasHeld) return { toggleLock: true };
      if (k === 'e' && !wasHeld) return { pet: true };
      if (k === 'q' && !wasHeld) return { callDown: true };
      return {};
    }

    // Observation mode: strictly read-only toward gameplay actions
    if (k === '1') return { focus: 'zumi' };
    if (k === '2') return { focus: 'ken' };
    if (k === '3') return { focus: 'player' };
    return {};
  }

  onKeyUp(key: string): { callUp?: boolean } {
    const k = key.toLowerCase();
    const had = this.keys.delete(k);
    if (this.mode === 'follow' && k === 'q' && had) {
      return { callUp: true };
    }
    return {};
  }

  setMode(next: CameraMode): void {
    if (this.mode === next) return;
    this.mode = next;
    this.flush();
  }

  /** Clears all held keys and drag state (called on mode switch & tab hide). */
  flush(): void {
    this.keys.clear();
    this.dragActive = false;
  }

  sampleFollow(): FollowInputSnapshot {
    if (this.mode !== 'follow') {
      return { moveX: 0, moveZ: 0, sprint: false, jump: false };
    }
    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) moveZ -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) moveZ += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) moveX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) moveX += 1;
    return {
      moveX,
      moveZ,
      sprint: this.keys.has('shift'),
      jump: this.keys.has(' '),
    };
  }

  sampleObserve(): ObserveInputSnapshot {
    if (this.mode !== 'observe') {
      return { panX: 0, panZ: 0, altDelta: 0, boost: false };
    }
    let panX = 0;
    let panZ = 0;
    let altDelta = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) panZ -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) panZ += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) panX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) panX += 1;
    if (this.keys.has('r')) altDelta += 1;
    if (this.keys.has('f')) altDelta -= 1;
    return {
      panX,
      panZ,
      altDelta,
      boost: this.keys.has('shift'),
    };
  }
}
