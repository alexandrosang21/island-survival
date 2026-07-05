/**
 * Interaction system (fixed timestep): raycast from the eyes into the world.
 * E or left-click harvests the targeted tree/rock/bush (multi-hit for trees
 * and rocks), or drinks from the lake when standing at its shore.
 * Number keys 1-8 consume the matching hotbar slot (berries etc).
 */
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import type { ActionBus } from '../core/actions';
import type { System } from '../core/loop';
import type { Input } from '../core/input';
import type { Terrain } from '../world/terrain';
import type { Vegetation, WorldObjectKind } from '../world/vegetation';
import type { PlayerController } from './controller';
import { HARVEST_RULES, ITEM_DEFS, type ItemId } from '../survival/items';
import { hasItem } from '../survival/crafting';

const REACH = 3.6;
const HIT_COOLDOWN = 0.45;
const DRINK_THIRST = 30;

export type InteractionTarget =
  | {
      kind: 'harvest';
      objectKind: WorldObjectKind;
      objectId: string;
      hits: number;
      hp: number;
      /** Set when a required tool (e.g. axe for trees) is not in the inventory. */
      missingItem?: ItemId;
    }
  | { kind: 'drink' }
  | null;

export class InteractionSystem implements System {
  /** What the crosshair is pointing at — read by the HUD for the prompt. */
  target: InteractionTarget = null;

  private cooldown = 0;
  private eye = new THREE.Vector3();
  private dir = new THREE.Vector3();

  constructor(
    private rapier: typeof RAPIER,
    private physicsWorld: RAPIER.World,
    private vegetation: Vegetation,
    private terrain: Terrain,
    private player: PlayerController,
    private input: Input,
    private bus: ActionBus,
  ) {}

  update(dt: number): void {
    // Inert while the cursor is free (Σακίδιο / pause) — no targeting, no
    // hotbar consumption, and stale key presses are dropped.
    if (!this.input.pointerLocked) {
      this.target = null;
      this.input.consumeClick();
      this.input.consumeKey('KeyE');
      return;
    }

    this.cooldown = Math.max(0, this.cooldown - dt);
    this.target = this.findTarget();

    // Consume both every tick so neither stays queued while the other fires.
    const clickPressed = this.input.consumeClick();
    const keyPressed = this.input.consumeKey('KeyE');
    const pressed = clickPressed || keyPressed;
    if (pressed && this.cooldown === 0 && this.target) {
      if (this.target.kind === 'harvest') {
        if (!this.target.missingItem) {
          this.harvest(this.target.objectId, this.target.objectKind);
          this.cooldown = HIT_COOLDOWN;
        }
      } else {
        this.drink();
        this.cooldown = HIT_COOLDOWN;
      }
    }

    this.consumeHotbarKeys();
  }

  private findTarget(): InteractionTarget {
    this.player.getEyePosition(1, this.eye);
    this.dir.set(
      -Math.sin(this.player.yaw) * Math.cos(this.player.pitch),
      Math.sin(this.player.pitch),
      -Math.cos(this.player.yaw) * Math.cos(this.player.pitch),
    );

    const ray = new this.rapier.Ray(this.eye, this.dir);
    const hit = this.physicsWorld.castRay(
      ray, REACH, true, undefined, undefined, undefined, this.player.body,
    );
    if (hit) {
      const obj = this.vegetation.objectByColliderHandle(hit.collider.handle);
      if (obj && !obj.removed) {
        const rule = HARVEST_RULES[obj.kind];
        const missing =
          rule.requiresItem && !hasItem(this.bus.state, rule.requiresItem)
            ? rule.requiresItem
            : undefined;
        return {
          kind: 'harvest',
          objectKind: obj.kind,
          objectId: obj.id,
          hits: this.bus.state.world.objectDamage[obj.id] ?? 0,
          hp: rule.hp,
          missingItem: missing,
        };
      }
    }

    // No object in reach — drinkable fresh water nearby? (Sea is salt water.)
    const [px, , pz] = this.bus.state.player.pos;
    const lakeDist = Math.hypot(px - this.terrain.lakeCenter.x, pz - this.terrain.lakeCenter.y);
    if (lakeDist < this.terrain.lakeRadius + 2.5 && this.player.pitch < -0.25) {
      return { kind: 'drink' };
    }
    return null;
  }

  private harvest(objectId: string, kind: WorldObjectKind): void {
    this.bus.dispatch({ type: 'DAMAGE_WORLD_OBJECT', objectId, damage: 1 });
    const rule = HARVEST_RULES[kind];
    if ((this.bus.state.world.objectDamage[objectId] ?? 0) >= rule.hp) {
      for (const drop of rule.loot) {
        this.bus.dispatch({ type: 'ADD_ITEM', itemId: drop.itemId, count: drop.count });
      }
      this.bus.dispatch({ type: 'REMOVE_WORLD_OBJECT', objectId });
    }
  }

  private drink(): void {
    // Drinking with bare hands — the sickness risk arrives with Phase 2's
    // cooking/boiling (PLAN.md).
    this.bus.dispatch({ type: 'MODIFY_STATS', thirst: DRINK_THIRST });
  }

  private consumeHotbarKeys(): void {
    for (let i = 0; i < 8; i++) {
      if (!this.input.consumeKey(`Digit${i + 1}`)) continue;
      const slot = this.bus.state.inventory[i];
      if (!slot) continue;
      const consumable = ITEM_DEFS[slot.itemId].consumable;
      if (!consumable) continue;
      this.bus.dispatch({ type: 'MODIFY_STATS', ...consumable });
      this.bus.dispatch({ type: 'REMOVE_ITEM', itemId: slot.itemId, count: 1 });
    }
  }
}
