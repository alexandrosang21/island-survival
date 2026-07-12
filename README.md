# Island Survival 🏝️

A 3D survival game that runs entirely in the browser — built with **Three.js**, **Rapier** physics, and **TypeScript** on Vite.

**▶ Play it live: [forest.angelov.gr](https://forest.angelov.gr)**

Wash up on an island, gather and craft, build a shelter, hunt wildlife — and survive the things that come out at night.

## Features

- **Survival loop** — hunger/thirst/energy stats, resource harvesting, backpack inventory with crafting, campfires, cooking, and sleeping through the night
- **Building system** — foundations, walls, and roofs with snap placement, working doors, storage chests with their own inventory, bed respawn points, and demolition
- **Wildlife & combat** — huntable animals, wolf packs, and a craftable bow with arrows
- **The Hollow Ones** — nocturnal enemies that stalk you in the dark but fear your campfire
- **Raid nights** — every fifth night enemies assault your base; each structure type has its own HP, and you repair damage to keep the walls standing
- **Honest simulation** — enemies can't hit you through walls (line-of-sight checks), and harvested bushes regrow over time
- **Saves** — auto-save every 2 minutes to localStorage across 3 slots (cloud saves planned)

## Controls

| Key | Action |
| --- | --- |
| WASD / Mouse | Move / look |
| Shift / Space | Sprint / jump |
| E / Click | Gather, hit, interact |
| Tab | Backpack (inventory & crafting) |
| B | Build mode |
| X | Demolish |
| 1–8 | Use hotbar item |
| Esc | Pause |
| F3 | Physics debug view |

## Running locally

```bash
pnpm install
pnpm dev     # open localhost:5173 and click to play
```

Deployed with Docker on [Coolify](https://coolify.io) — auto-deploys from `main`.

## Project docs

- **PLAN.md** — phased roadmap and task breakdown
- **LORE.md** — story, enemies, and progression design
- **CLAUDE.md** — project context, auto-loaded by Claude Code each session
