/**
 * Every world mutation flows through an Action applied by the reducer below.
 * Rendering/physics systems subscribe and react — they never mutate GameState
 * directly. This is the seam where a future co-op server plugs in (PLAN.md
 * Phase 8): the same actions get serialized over the network unchanged.
 */
import type { GameState } from './GameState';

export type Action =
  | { type: 'REMOVE_WORLD_OBJECT'; objectId: string }
  | { type: 'SET_PLAYER_TRANSFORM'; pos: [number, number, number]; yaw: number; pitch: number }
  | { type: 'ADVANCE_TIME'; dt: number };

/** Real seconds per full in-game day (PLAN.md: 20 minutes). */
export const DAY_LENGTH_SECONDS = 20 * 60;

export function applyAction(state: GameState, action: Action): void {
  switch (action.type) {
    case 'REMOVE_WORLD_OBJECT':
      if (!state.world.removedObjectIds.includes(action.objectId)) {
        state.world.removedObjectIds.push(action.objectId);
      }
      break;
    case 'SET_PLAYER_TRANSFORM':
      state.player.pos = action.pos;
      state.player.yaw = action.yaw;
      state.player.pitch = action.pitch;
      break;
    case 'ADVANCE_TIME': {
      state.timeOfDay += action.dt / DAY_LENGTH_SECONDS;
      while (state.timeOfDay >= 1) {
        state.timeOfDay -= 1;
        state.day += 1;
      }
      break;
    }
  }
}

export type ActionListener = (action: Action, state: GameState) => void;

export class ActionBus {
  private listeners: ActionListener[] = [];

  constructor(readonly state: GameState) {}

  dispatch(action: Action): void {
    applyAction(this.state, action);
    for (const listener of this.listeners) listener(action, this.state);
  }

  subscribe(listener: ActionListener): void {
    this.listeners.push(listener);
  }
}
