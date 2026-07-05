/**
 * Central serializable game state. Everything that must survive a save/load
 * lives here — never Three.js or Rapier objects. Meshes and colliders are
 * recreated from this state (+ the world seed) on load.
 */

export interface PlayerState {
  pos: [number, number, number];
  yaw: number;
  pitch: number;
}

export interface WorldState {
  /** IDs of world objects (trees/rocks/bushes) that no longer exist. */
  removedObjectIds: string[];
}

export interface GameState {
  version: 1;
  seed: number;
  /** Days survived, starting at 1. */
  day: number;
  /** 0..1 — 0 = 06:00 (sunrise), 0.25 = noon, 0.5 = 18:00, 0.75 = midnight. */
  timeOfDay: number;
  player: PlayerState;
  world: WorldState;
}

export function createInitialState(seed: number): GameState {
  return {
    version: 1,
    seed,
    day: 1,
    timeOfDay: 0.08, // early morning
    player: { pos: [0, 5, 0], yaw: 0, pitch: 0 },
    world: { removedObjectIds: [] },
  };
}
