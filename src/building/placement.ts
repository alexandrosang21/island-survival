/**
 * Structure placement (v1, campfire only — Phase 3 generalizes this with
 * blueprints & snapping): a ghost preview hovers on the ground in front of
 * the player, green when the spot is valid, red when not. E/click places
 * (consuming the kit item through actions), Q cancels.
 */
import * as THREE from 'three';
import type { ActionBus } from '../core/actions';
import type { Input } from '../core/input';
import type { System } from '../core/loop';
import type { Terrain } from '../world/terrain';
import type { PlayerController } from '../player/controller';
import type { ItemId } from '../survival/items';
import { buildCampfireMesh } from './structures';

const PLACE_DISTANCE = 2.6;
const MAX_SLOPE = 0.4;
const MIN_HEIGHT = 0.5; // above sea/shore line

export class PlacementSystem implements System {
  active = false;

  private ghost: THREE.Group;
  private ghostMats: THREE.MeshStandardMaterial[] = [];
  private valid = false;
  private kitItem: ItemId | null = null;

  constructor(
    private scene: THREE.Scene,
    private terrain: Terrain,
    private player: PlayerController,
    private input: Input,
    private bus: ActionBus,
  ) {
    this.ghost = buildCampfireMesh(true);
    this.ghost.traverse((n) => {
      if (n instanceof THREE.Mesh) {
        const m = (n.material as THREE.MeshStandardMaterial).clone();
        m.transparent = true;
        m.opacity = 0.55;
        m.depthWrite = false;
        n.material = m;
        this.ghostMats.push(m);
      }
    });
  }

  begin(kitItem: ItemId): void {
    if (this.active) return;
    this.active = true;
    this.kitItem = kitItem;
    this.scene.add(this.ghost);
  }

  cancel(): void {
    if (!this.active) return;
    this.active = false;
    this.kitItem = null;
    this.scene.remove(this.ghost);
  }

  update(_dt: number): void {
    if (!this.active) return;
    if (!this.input.pointerLocked) {
      // Pause menu / Σακίδιο took over — abort placement cleanly.
      this.cancel();
      return;
    }

    const [px, , pz] = this.bus.state.player.pos;
    const yaw = this.player.yaw;
    const x = px - Math.sin(yaw) * PLACE_DISTANCE;
    const z = pz - Math.cos(yaw) * PLACE_DISTANCE;
    const y = this.terrain.heightAt(x, z);

    this.valid = y > MIN_HEIGHT && this.terrain.slopeAt(x, z) < MAX_SLOPE;
    this.ghost.position.set(x, y, z);
    this.ghost.rotation.y = yaw;
    for (const m of this.ghostMats) m.color.setHex(this.valid ? 0x3fae5a : 0xc0392b);

    if (this.input.consumeKey('KeyQ')) {
      this.cancel();
      return;
    }
    const confirm = this.input.consumeClick() || this.input.consumeKey('KeyE');
    if (confirm && this.valid && this.kitItem) {
      this.bus.dispatch({ type: 'REMOVE_ITEM', itemId: this.kitItem, count: 1 });
      this.bus.dispatch({ type: 'PLACE_OBJECT', objectType: 'campfire', pos: [x, y, z], rotY: yaw });
      this.cancel();
    }
  }
}
