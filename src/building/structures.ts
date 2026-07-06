/**
 * Placed structures (campfires for now): builds meshes from
 * GameState.world.placedObjects, keeps Rapier colliders + a handle→id map
 * for interaction raycasts, and animates flames/light flicker per frame.
 * Reacts to PLACE_OBJECT via the action bus — never mutates state itself.
 */
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import type { ActionBus } from '../core/actions';
import type { PlacedObject } from '../core/GameState';
import { buildPieceMesh, PIECE_COLLIDERS, type BuildType } from './pieces';

interface CampfireInstance {
  id: string;
  pos: THREE.Vector3;
  flames: THREE.Mesh[];
  light: THREE.PointLight;
  flickerSeed: number;
}

/**
 * Low-poly campfire: stone ring + log teepee + two crossed flame cones.
 * `ghost` builds the untextured preview variant for the placement system.
 */
export function buildCampfireMesh(ghost = false): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8b8578, roughness: 1, flatShading: true });
  const logMat = new THREE.MeshStandardMaterial({ color: 0x5c3f24, roughness: 1, flatShading: true });

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), stoneMat);
    stone.position.set(Math.cos(a) * 0.5, 0.06, Math.sin(a) * 0.5);
    stone.rotation.y = a * 2.3;
    g.add(stone);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.55, 6), logMat);
    log.position.set(Math.cos(a) * 0.13, 0.24, Math.sin(a) * 0.13);
    log.rotation.set(Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6);
    log.castShadow = !ghost;
    g.add(log);
  }

  if (!ghost) {
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xff8c2a,
      emissive: 0xff6a00,
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const innerMat = flameMat.clone();
    innerMat.color.setHex(0xffd45c);
    innerMat.emissive.setHex(0xffb400);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), flameMat);
    flame.position.y = 0.5;
    flame.name = 'flame';
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38, 6), innerMat);
    inner.position.y = 0.45;
    inner.name = 'flame';
    g.add(flame, inner);
  }
  return g;
}

export class Structures {
  readonly group = new THREE.Group();
  private fires: CampfireInstance[] = [];
  private handleToId = new Map<number, string>();
  private time = 0;

  constructor(
    private rapier: typeof RAPIER,
    private physicsWorld: RAPIER.World,
    bus: ActionBus,
  ) {
    for (const obj of bus.state.world.placedObjects) this.add(obj);
    // BUILD applies PLACE_OBJECT inside the reducer, so listen for both.
    bus.subscribe((action, state) => {
      if (action.type === 'PLACE_OBJECT' || action.type === 'BUILD') {
        const newest = state.world.placedObjects[state.world.placedObjects.length - 1];
        if (newest) this.add(newest);
      }
    });
  }

  /** ID of the structure a raycast hit, or undefined. */
  structureIdByColliderHandle(handle: number): string | undefined {
    return this.handleToId.get(handle);
  }

  /** Distance from (x, z) to the nearest campfire — sleep/fire-fear checks. */
  nearestFireDistance(x: number, z: number): number {
    let best = Infinity;
    for (const fire of this.fires) {
      best = Math.min(best, Math.hypot(x - fire.pos.x, z - fire.pos.z));
    }
    return best;
  }

  /** Per render frame: fire flicker (cosmetic randomness is fine here). */
  updateVisual(dt: number): void {
    this.time += dt;
    for (const fire of this.fires) {
      const flicker =
        Math.sin(this.time * 9 + fire.flickerSeed) * 0.5 + Math.sin(this.time * 23 + fire.flickerSeed * 2) * 0.5;
      fire.light.intensity = 7 + flicker * 1.6;
      for (const flame of fire.flames) {
        flame.scale.setScalar(1 + flicker * 0.07);
      }
    }
  }

  private add(obj: PlacedObject): void {
    if (obj.type !== 'campfire') {
      this.addPiece(obj);
      return;
    }
    const mesh = buildCampfireMesh();
    mesh.position.set(obj.pos[0], obj.pos[1], obj.pos[2]);
    mesh.rotation.y = obj.rotY;
    this.group.add(mesh);

    const light = new THREE.PointLight(0xff9a3c, 7, 14);
    light.position.set(0, 0.9, 0);
    mesh.add(light);

    const collider = this.physicsWorld.createCollider(
      this.rapier.ColliderDesc.cylinder(0.2, 0.55).setTranslation(obj.pos[0], obj.pos[1] + 0.2, obj.pos[2]),
    );
    this.handleToId.set(collider.handle, obj.id);

    this.fires.push({
      id: obj.id,
      pos: new THREE.Vector3(...obj.pos),
      flames: mesh.children.filter((c): c is THREE.Mesh => c.name === 'flame'),
      light,
      flickerSeed: this.fires.length * 2.7,
    });
  }

  /** Structural piece: mesh + one or more rotated cuboid colliders. */
  private addPiece(obj: PlacedObject): void {
    const type = obj.type as BuildType;
    const mesh = buildPieceMesh(type);
    mesh.position.set(obj.pos[0], obj.pos[1], obj.pos[2]);
    mesh.rotation.y = obj.rotY;
    this.group.add(mesh);

    const sin = Math.sin(obj.rotY);
    const cos = Math.cos(obj.rotY);
    const rot = { x: 0, y: Math.sin(obj.rotY / 2), z: 0, w: Math.cos(obj.rotY / 2) };
    for (const boxDef of PIECE_COLLIDERS[type]) {
      const [ox, oy, oz] = boxDef.offset;
      const wx = obj.pos[0] + ox * cos + oz * sin;
      const wz = obj.pos[2] - ox * sin + oz * cos;
      const collider = this.physicsWorld.createCollider(
        this.rapier.ColliderDesc.cuboid(...boxDef.half)
          .setTranslation(wx, obj.pos[1] + oy, wz)
          .setRotation(rot),
      );
      this.handleToId.set(collider.handle, obj.id);
    }
  }
}
