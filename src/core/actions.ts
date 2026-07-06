/**
 * Every world mutation flows through an Action applied by the reducer below.
 * Rendering/physics systems subscribe and react — they never mutate GameState
 * directly. This is the seam where a future co-op server plugs in (PLAN.md
 * Phase 8): the same actions get serialized over the network unchanged.
 */
import type { GameState, PlacedObjectType } from './GameState';
import { INVENTORY_SLOTS, NIGHT_START } from './GameState';
import { ITEM_DEFS, type ItemId } from '../survival/items';
import { RECIPES, canAfford, countItem } from '../survival/crafting';
import { buildDefFor, type BuildType } from '../building/pieces';

export type Action =
  | { type: 'REMOVE_WORLD_OBJECT'; objectId: string }
  | { type: 'DAMAGE_WORLD_OBJECT'; objectId: string; damage: number }
  | { type: 'SET_PLAYER_TRANSFORM'; pos: [number, number, number]; yaw: number; pitch: number }
  | { type: 'ADVANCE_TIME'; dt: number }
  | { type: 'ADD_ITEM'; itemId: ItemId; count: number }
  | { type: 'REMOVE_ITEM'; itemId: ItemId; count: number }
  | { type: 'MODIFY_STATS'; health?: number; hunger?: number; thirst?: number; energy?: number }
  | { type: 'STATS_TICK'; dt: number; sprinting: boolean }
  | { type: 'CRAFT'; recipeId: string }
  | { type: 'PLACE_OBJECT'; objectType: PlacedObjectType; pos: [number, number, number]; rotY: number }
  | { type: 'BUILD'; buildType: BuildType; pos: [number, number, number]; rotY: number }
  | { type: 'SLEEP' }
  | { type: 'RESPAWN' };

/** Real seconds per full in-game day (PLAN.md: 20 minutes). */
export const DAY_LENGTH_SECONDS = 20 * 60;

// Stat decay per real second (thirst faster than hunger — PLAN.md Phase 2).
const THIRST_RATE = 100 / (1.6 * DAY_LENGTH_SECONDS); // empty in ~1.6 game days
const HUNGER_RATE = 100 / (2.6 * DAY_LENGTH_SECONDS);
const ENERGY_SPRINT_DRAIN = 100 / 170; // ~3 min of continuous sprinting
const ENERGY_REGEN = 100 / 420;
const STARVATION_DAMAGE = 1.3; // health/s per depleted stat
const HEALTH_REGEN = 0.6; // health/s when well fed & hydrated

function clamp01to100(v: number): number {
  return Math.min(100, Math.max(0, v));
}

export function applyAction(state: GameState, action: Action): void {
  switch (action.type) {
    case 'REMOVE_WORLD_OBJECT':
      if (!state.world.removedObjectIds.includes(action.objectId)) {
        state.world.removedObjectIds.push(action.objectId);
      }
      delete state.world.objectDamage[action.objectId];
      break;

    case 'DAMAGE_WORLD_OBJECT':
      state.world.objectDamage[action.objectId] =
        (state.world.objectDamage[action.objectId] ?? 0) + action.damage;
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

    case 'ADD_ITEM': {
      const def = ITEM_DEFS[action.itemId];
      let remaining = action.count;
      // Fill existing stacks first, then open new slots (inventory is capped;
      // overflow is discarded for now — the Σακίδιο will surface this).
      for (const slot of state.inventory) {
        if (remaining <= 0) break;
        if (slot.itemId !== action.itemId || slot.count >= def.stack) continue;
        const take = Math.min(def.stack - slot.count, remaining);
        slot.count += take;
        remaining -= take;
      }
      while (remaining > 0 && state.inventory.length < INVENTORY_SLOTS) {
        const take = Math.min(def.stack, remaining);
        state.inventory.push({ itemId: action.itemId, count: take });
        remaining -= take;
      }
      break;
    }

    case 'REMOVE_ITEM': {
      let remaining = action.count;
      for (let i = state.inventory.length - 1; i >= 0 && remaining > 0; i--) {
        const slot = state.inventory[i];
        if (slot.itemId !== action.itemId) continue;
        const take = Math.min(slot.count, remaining);
        slot.count -= take;
        remaining -= take;
        if (slot.count === 0) state.inventory.splice(i, 1);
      }
      break;
    }

    case 'MODIFY_STATS': {
      const s = state.survival;
      s.health = clamp01to100(s.health + (action.health ?? 0));
      s.hunger = clamp01to100(s.hunger + (action.hunger ?? 0));
      s.thirst = clamp01to100(s.thirst + (action.thirst ?? 0));
      s.energy = clamp01to100(s.energy + (action.energy ?? 0));
      break;
    }

    case 'STATS_TICK': {
      const s = state.survival;
      const dt = action.dt;
      s.hunger = clamp01to100(s.hunger - HUNGER_RATE * dt);
      s.thirst = clamp01to100(s.thirst - THIRST_RATE * dt);
      s.energy = clamp01to100(
        s.energy + (action.sprinting ? -ENERGY_SPRINT_DRAIN : ENERGY_REGEN) * dt,
      );
      let healthDelta = 0;
      if (s.hunger <= 0) healthDelta -= STARVATION_DAMAGE * dt;
      if (s.thirst <= 0) healthDelta -= STARVATION_DAMAGE * dt;
      if (healthDelta === 0 && s.hunger > 60 && s.thirst > 60 && s.health < 100) {
        healthDelta = HEALTH_REGEN * dt;
      }
      s.health = clamp01to100(s.health + healthDelta);
      break;
    }

    case 'CRAFT': {
      const recipe = RECIPES.find((r) => r.id === action.recipeId);
      if (!recipe) break;
      // Validate first — a stale/duplicated action must not half-apply.
      for (const ing of recipe.ingredients) {
        if (countItem(state, ing.itemId) < ing.count) return;
      }
      for (const ing of recipe.ingredients) {
        applyAction(state, { type: 'REMOVE_ITEM', itemId: ing.itemId, count: ing.count });
      }
      applyAction(state, { type: 'ADD_ITEM', itemId: recipe.result.itemId, count: recipe.result.count });
      break;
    }

    case 'PLACE_OBJECT': {
      const id = `${action.objectType}_p${state.world.nextPlacedId++}`;
      state.world.placedObjects.push({ id, type: action.objectType, pos: action.pos, rotY: action.rotY });
      break;
    }

    case 'BUILD': {
      // Validate cost first — a stale action must not half-apply.
      const def = buildDefFor(action.buildType);
      if (!canAfford(state, def.cost)) return;
      for (const c of def.cost) {
        applyAction(state, { type: 'REMOVE_ITEM', itemId: c.itemId, count: c.count });
      }
      applyAction(state, {
        type: 'PLACE_OBJECT', objectType: action.buildType, pos: action.pos, rotY: action.rotY,
      });
      break;
    }

    case 'SLEEP': {
      // Only valid at night; sleeping always crosses midnight → next morning.
      if (state.timeOfDay < NIGHT_START) break;
      state.day += 1;
      state.timeOfDay = 0.021; // ~06:30
      const s = state.survival;
      s.energy = 100;
      s.hunger = Math.max(5, s.hunger - 8);
      s.thirst = Math.max(5, s.thirst - 10);
      break;
    }

    case 'RESPAWN': {
      // Death penalty: wake up on the beach, half of every stack gone.
      state.player.pos = [...state.spawn];
      state.survival = { health: 60, hunger: 55, thirst: 55, energy: 70 };
      state.inventory = state.inventory
        .map((slot) => ({ ...slot, count: Math.floor(slot.count / 2) }))
        .filter((slot) => slot.count > 0);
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
