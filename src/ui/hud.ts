/**
 * HUD overlay: crosshair, stats bars, 8-slot hotbar, interaction prompt,
 * in-game clock, dev stats (FPS/backend), and the pause menu shown whenever
 * pointer lock is released.
 */
import type { GameState } from '../core/GameState';
import { HOTBAR_SLOTS } from '../core/GameState';
import { getHotbarStacks } from '../survival/crafting';
import type { InteractionTarget } from '../player/interaction';
import type { PlacementHudInfo } from '../building/placement';
import { BUILD_DEFS, buildDefFor } from '../building/pieces';
import { canAfford, countItem, RECIPES } from '../survival/crafting';
import { ITEM_DEFS } from '../survival/items';
import { AUTOSAVE_SLOT, listSaves } from '../save/persistence';
import { STRINGS } from './strings';

const STAT_KEYS = ['health', 'hunger', 'thirst', 'energy'] as const;

export class Hud {
  onResume: (() => void) | null = null;
  /** Set by main after each render: live renderer stats for the dev line. */
  perf: { calls: number; triangles: number } | null = null;
  onOpenSettings: (() => void) | null = null;
  onMainMenu: (() => void) | null = null;
  onSaveSlot: ((slot: number) => void) | null = null;
  onLoadSlot: ((slot: number) => void) | null = null;
  onDeleteSlot: ((slot: number) => void) | null = null;
  onNewGame: (() => void) | null = null;

  private devStats: HTMLElement;
  private clock: HTMLElement;
  private pauseMenu: HTMLElement;
  private prompt: HTMLElement;
  private toast: HTMLElement;
  private statFills = new Map<string, HTMLElement>();
  private hotbarSlots: HTMLElement[] = [];
  private frames = 0;
  private fpsTimer = 0;
  private toastTimer = 0;
  private backend: string;

  constructor(root: HTMLElement, backend: string) {
    this.backend = backend;
    const hud = document.createElement('div');
    hud.id = 'hud';
    hud.innerHTML = `
      <div id="crosshair"></div>
      <div id="dev-stats"></div>
      <div id="clock"></div>
      <div id="prompt"></div>
      <div id="toast"></div>
      <div id="sleep-fade"></div>
      <div id="damage-vignette"></div>
      <div id="pickup-feed"></div>
      <div id="stats-bars">
        ${STAT_KEYS.map(
          (key) => `
          <div class="stat-row">
            <span class="stat-label">${STRINGS.stats[key]}</span>
            <div class="stat-bar"><div class="stat-fill stat-${key}" data-stat="${key}"></div></div>
          </div>`,
        ).join('')}
      </div>
      <div id="hotbar">
        ${Array.from({ length: HOTBAR_SLOTS }, (_, i) => `
          <div class="hotbar-slot"><span class="slot-key">${i + 1}</span><span class="slot-name"></span><span class="slot-count"></span></div>`).join('')}
      </div>
      <div id="build-menu" class="hidden">
        <h2>${STRINGS.build.title}</h2>
        <div id="build-rows">
          ${BUILD_DEFS.map(
            (d, i) => `
            <div class="build-row" data-type="${d.type}">
              <kbd>${i + 1}</kbd>
              <span class="b-name">${STRINGS.build.pieces[d.type]}</span>
              <span class="b-cost">${d.cost.map((c) => `${c.count}× ${STRINGS.items[c.itemId]}`).join(', ')}</span>
            </div>`,
          ).join('')}
        </div>
        <div class="menu-hint">${STRINGS.build.menuHint}</div>
      </div>
      <div id="help-menu" class="hidden">
        <h2>${STRINGS.help.title}</h2>
        <h3>${STRINGS.help.recipes}</h3>
        <div class="help-grid">
          ${RECIPES.map(
            (r) => `
            <span>${STRINGS.items[r.result.itemId]}</span>
            <span>${r.ingredients.map((i) => `${i.count}× ${STRINGS.items[i.itemId]}`).join(' + ')}</span>`,
          ).join('')}
        </div>
        <h3>${STRINGS.help.building}</h3>
        <div class="help-grid">
          ${BUILD_DEFS.map(
            (d) => `
            <span>${STRINGS.build.pieces[d.type]}</span>
            <span>${d.cost.map((c) => `${c.count}× ${STRINGS.items[c.itemId]}`).join(' + ')}</span>`,
          ).join('')}
        </div>
        <h3>${STRINGS.help.sources}</h3>
        <div class="help-lines">
          ${STRINGS.help.sourceLines.map((l) => `<div>${l}</div>`).join('')}
        </div>
        <div class="menu-hint">${STRINGS.help.closeHint}</div>
      </div>
      <div id="pause-menu">
        <h1>${STRINGS.paused}</h1>
        <button id="resume-btn">${STRINGS.resume}</button>
        <div class="pause-row">
          <button id="pause-settings-btn">${STRINGS.menu.settings}</button>
          <button id="pause-mainmenu-btn">${STRINGS.menu.mainMenu}</button>
        </div>
        <div>
          <div id="controls-list">
            ${STRINGS.controls.map(([key, label]) => `<kbd>${key}</kbd><span>${label}</span>`).join('')}
          </div>
        </div>
        <div id="saves">
          <h3>${STRINGS.saves.title}</h3>
          <div id="save-rows"></div>
          <button id="new-game-btn">${STRINGS.saves.newGame}</button>
        </div>
      </div>`;
    root.appendChild(hud);

    this.devStats = hud.querySelector('#dev-stats')!;
    this.clock = hud.querySelector('#clock')!;
    this.pauseMenu = hud.querySelector('#pause-menu')!;
    this.prompt = hud.querySelector('#prompt')!;
    this.toast = hud.querySelector('#toast')!;
    for (const el of hud.querySelectorAll<HTMLElement>('.stat-fill')) {
      this.statFills.set(el.dataset.stat!, el);
    }
    this.hotbarSlots = [...hud.querySelectorAll<HTMLElement>('.hotbar-slot')];
    this.devStats.textContent = `— fps · ${backend}`;

    hud.querySelector('#resume-btn')!.addEventListener('click', () => this.onResume?.());
    hud.querySelector('#pause-settings-btn')!.addEventListener('click', () => this.onOpenSettings?.());
    hud.querySelector('#pause-mainmenu-btn')!.addEventListener('click', () => this.onMainMenu?.());
    hud.querySelector('#new-game-btn')!.addEventListener('click', () => this.onNewGame?.());
    hud.querySelector('#save-rows')!.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('button[data-act]');
      if (!btn) return;
      const slot = Number(btn.closest<HTMLElement>('.save-row')!.dataset.slot);
      if (btn.dataset.act === 'save') this.onSaveSlot?.(slot);
      else if (btn.dataset.act === 'load') this.onLoadSlot?.(slot);
      else if (btn.dataset.act === 'del') this.onDeleteSlot?.(slot);
    });
  }

  setPaused(paused: boolean): void {
    this.pauseMenu.classList.toggle('hidden', !paused);
    if (paused) this.refreshSaves();
  }

  refreshSaves(): void {
    const rows = document.getElementById('save-rows')!;
    rows.innerHTML = listSaves()
      .map((meta, i) => {
        const slot = i + 1;
        const auto = slot === AUTOSAVE_SLOT ? ` ${STRINGS.saves.autoLabel}` : '';
        const label = meta
          ? `${STRINGS.saves.day} ${meta.day} — ${meta.savedAt ? new Date(meta.savedAt).toLocaleString('el-GR') : ''}`
          : STRINGS.saves.empty;
        return `
          <div class="save-row" data-slot="${slot}">
            <span class="save-label">${STRINGS.saves.slot} ${slot}${auto}: ${label}</span>
            <span class="save-actions">
              <button data-act="save">${STRINGS.saves.save}</button>
              <button data-act="load" ${meta ? '' : 'disabled'}>${STRINGS.saves.load}</button>
              <button data-act="del" ${meta ? '' : 'disabled'}>${STRINGS.saves.del}</button>
            </span>
          </div>`;
      })
      .join('');
  }

  /** Transient center-screen message (death, warnings). */
  showToast(text: string): void {
    this.toast.textContent = text;
    this.toastTimer = 4;
  }

  /** H toggles the recipes/materials help overlay. */
  toggleHelp(): void {
    document.getElementById('help-menu')!.classList.toggle('hidden');
  }

  private lastPickup: { itemId: string; count: number; el: HTMLElement; at: number } | null = null;

  /** "+2 Πέτρα" feed above the hotbar — rapid same-item gains merge into one line. */
  pushPickup(itemId: string, label: string, count: number): void {
    const feed = document.getElementById('pickup-feed')!;
    const now = performance.now();
    if (this.lastPickup && this.lastPickup.itemId === itemId && now - this.lastPickup.at < 1800 && this.lastPickup.el.isConnected) {
      this.lastPickup.count += count;
      this.lastPickup.at = now;
      this.lastPickup.el.textContent = `+${this.lastPickup.count} ${label}`;
      this.lastPickup.el.classList.remove('pickup-entry');
      void this.lastPickup.el.offsetWidth; // restart the fade animation
      this.lastPickup.el.classList.add('pickup-entry');
      return;
    }
    const el = document.createElement('div');
    el.className = 'pickup-entry';
    el.textContent = `+${count} ${label}`;
    feed.appendChild(el);
    this.lastPickup = { itemId, count, el, at: now };
    while (feed.children.length > 5) feed.firstChild!.remove();
    setTimeout(() => el.remove(), 2600);
  }

  /** Red edge flash when the player takes a hit. */
  damageFlash(): void {
    const el = document.getElementById('damage-vignette')!;
    el.classList.remove('active');
    // restart the CSS animation
    void el.offsetWidth;
    el.classList.add('active');
  }

  /** Quick black fade for sleeping through the night. */
  sleepFade(): void {
    const el = document.getElementById('sleep-fade')!;
    el.classList.add('active');
    setTimeout(() => el.classList.remove('active'), 900);
  }

  update(
    renderDt: number,
    clockText: string,
    state: GameState,
    target: InteractionTarget,
    canSleep = false,
    placement: PlacementHudInfo | null = null,
  ): void {
    this.frames++;
    this.fpsTimer += renderDt;
    if (this.fpsTimer >= 0.5) {
      const fps = Math.round(this.frames / this.fpsTimer);
      const ms = ((this.fpsTimer / this.frames) * 1000).toFixed(1);
      this.frames = 0;
      this.fpsTimer = 0;
      let line = `${fps} fps · ${ms}ms · ${this.backend}`;
      if (this.perf) {
        line += ` · ${this.perf.calls} calls · ${Math.round(this.perf.triangles / 1000)}k tris`;
      }
      this.devStats.textContent = line;
    }
    this.clock.textContent = `${STRINGS.day} ${state.day} — ${clockText} · ${STRINGS.quests.level} ${state.progress.level}`;

    for (const key of STAT_KEYS) {
      const el = this.statFills.get(key)!;
      const value = state.survival[key];
      el.style.width = `${value}%`;
      el.classList.toggle('stat-low', value < 20);
    }

    const hotbar = getHotbarStacks(state);
    for (let i = 0; i < this.hotbarSlots.length; i++) {
      const slotEl = this.hotbarSlots[i];
      const slot = hotbar[i];
      slotEl.classList.toggle('filled', !!slot);
      slotEl.classList.toggle('consumable', !!slot && !!ITEM_DEFS[slot.itemId].consumable);
      slotEl.classList.toggle('equipped', !!slot && slot.itemId === state.player.equippedWeapon);
      slotEl.querySelector('.slot-name')!.textContent = slot ? STRINGS.items[slot.itemId] : '';
      slotEl.querySelector('.slot-count')!.textContent = slot ? `×${slot.count}` : '';
    }

    this.prompt.textContent = this.promptText(target, canSleep, placement, state);
    this.updateBuildMenu(placement?.kind === 'menu', state);

    if (this.toastTimer > 0) {
      this.toastTimer -= renderDt;
      this.toast.style.opacity = String(Math.min(1, this.toastTimer / 1.5));
    }
  }

  private updateBuildMenu(open: boolean, state: GameState): void {
    const menu = document.getElementById('build-menu')!;
    menu.classList.toggle('hidden', !open);
    if (!open) return;
    for (const row of menu.querySelectorAll<HTMLElement>('.build-row')) {
      const def = BUILD_DEFS.find((d) => d.type === row.dataset.type)!;
      row.classList.toggle('unaffordable', !canAfford(state, def.cost));
    }
  }

  private promptText(
    target: InteractionTarget,
    canSleep: boolean,
    placement: PlacementHudInfo | null,
    state?: GameState,
  ): string {
    if (placement?.kind === 'menu') return '';
    if (placement?.kind === 'ghost') {
      if (placement.buildType === 'campfire') return STRINGS.prompts.place;
      const def = buildDefFor(placement.buildType);
      const cost = def.cost.map((c) => `${c.count}× ${STRINGS.items[c.itemId]}`).join(', ');
      let text = `${STRINGS.build.pieces[placement.buildType]} · ${STRINGS.build.cost} ${cost} · ${STRINGS.build.ghostControls}`;
      if (!placement.affordable) text += ` — ${STRINGS.build.missingMaterials}`;
      else if (!placement.valid && placement.buildType !== 'foundation') {
        text += ` — ${STRINGS.build.needsSocket}`;
      }
      return text;
    }
    if (!target) {
      if (canSleep) return STRINGS.prompts.sleep;
      if (state?.player.equippedWeapon === 'bow_wood') {
        return `${STRINGS.prompts.arrows} ×${countItem(state, 'arrow')} · ${STRINGS.prompts.shoot}`;
      }
      return '';
    }
    switch (target.kind) {
      case 'drink':
        return `E — ${STRINGS.prompts.drink}`;
      case 'fill':
        return `E — ${STRINGS.prompts.fill}`;
      case 'campfire':
        if (target.canBoil) return `E — ${STRINGS.prompts.boil} · ${STRINGS.prompts.demolish}`;
        if (target.canCook) return `E — ${STRINGS.prompts.cook} · ${STRINGS.prompts.demolish}`;
        return canSleep ? STRINGS.prompts.sleep : `${STRINGS.prompts.campfire} · ${STRINGS.prompts.demolish}`;
      case 'animal':
        return `E/κλικ — ${STRINGS.prompts.attack} ${STRINGS.animals[target.animal]}`;
      case 'hollow':
        return `E/κλικ — ${STRINGS.prompts.attack} ${STRINGS.hollow}`;
      case 'door':
        return `E — ${target.open ? STRINGS.prompts.doorClose : STRINGS.prompts.doorOpen} · ${STRINGS.prompts.demolish}`;
      case 'chest':
        return `E — ${STRINGS.prompts.chest} · ${STRINGS.prompts.demolish}`;
      case 'bed':
        return `E — ${STRINGS.prompts.bed} · ${STRINGS.prompts.demolish}`;
      case 'piece':
        if (target.damaged) return `E — ${STRINGS.prompts.repair} · ${STRINGS.prompts.demolish}`;
        return STRINGS.prompts.demolish;
      case 'harvest': {
        if (target.missingItem) return `${STRINGS.prompts.hold} ${STRINGS.items[target.missingItem]}`;
        const progress = target.hp > 1 ? ` (${target.hits}/${target.hp})` : '';
        return `E — ${STRINGS.prompts[target.objectKind]}${progress}`;
      }
    }
  }
}
