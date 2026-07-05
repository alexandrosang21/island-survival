/**
 * HUD overlay: crosshair, in-game clock, dev stats (FPS/backend), and the
 * pause menu shown whenever pointer lock is released.
 * Phase 2 adds the stats bars + hotbar here.
 */
import { STRINGS } from './strings';

export class Hud {
  onResume: (() => void) | null = null;

  private devStats: HTMLElement;
  private clock: HTMLElement;
  private pauseMenu: HTMLElement;
  private frames = 0;
  private fpsTimer = 0;
  private fps = 0;

  constructor(root: HTMLElement, backend: string) {
    const hud = document.createElement('div');
    hud.id = 'hud';
    hud.innerHTML = `
      <div id="crosshair"></div>
      <div id="dev-stats"></div>
      <div id="clock"></div>
      <div id="pause-menu">
        <h1>${STRINGS.paused}</h1>
        <button id="resume-btn">${STRINGS.resume}</button>
        <div>
          <div id="controls-list">
            ${STRINGS.controls.map(([key, label]) => `<kbd>${key}</kbd><span>${label}</span>`).join('')}
          </div>
        </div>
      </div>`;
    root.appendChild(hud);

    this.devStats = hud.querySelector('#dev-stats')!;
    this.clock = hud.querySelector('#clock')!;
    this.pauseMenu = hud.querySelector('#pause-menu')!;
    this.devStats.textContent = `— fps · ${backend}`;
    this.backend = backend;

    hud.querySelector('#resume-btn')!.addEventListener('click', () => this.onResume?.());
  }

  private backend: string;

  setPaused(paused: boolean): void {
    this.pauseMenu.classList.toggle('hidden', !paused);
  }

  update(renderDt: number, clockText: string, day: number): void {
    this.frames++;
    this.fpsTimer += renderDt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frames / this.fpsTimer);
      this.frames = 0;
      this.fpsTimer = 0;
      this.devStats.textContent = `${this.fps} fps · ${this.backend}`;
    }
    this.clock.textContent = `${STRINGS.day} ${day} — ${clockText}`;
  }
}
