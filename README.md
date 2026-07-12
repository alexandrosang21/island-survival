# Island Survival

A 3D survival game that runs entirely in the browser, built with Three.js, Rapier physics and TypeScript on Vite.

**Play it: [forest.angelov.gr](https://forest.angelov.gr)**

You wash up on an island. Gather and craft, build a shelter, hunt wildlife, and survive the things that come out at night.

## Features

- **Survival loop.** Hunger, thirst and energy stats, resource harvesting, backpack inventory with crafting, campfires, cooking, and sleeping through the night.
- **Building.** Foundations, walls and roofs with snap placement, working doors, storage chests with their own inventory, bed respawn points, and demolition.
- **Wildlife and combat.** Huntable animals, wolf packs, and a craftable bow with arrows.
- **The Hollow Ones.** Nocturnal enemies that stalk you in the dark but fear your campfire.
- **Raid nights.** Every fifth night enemies assault your base. Each structure type has its own HP, and you repair damage to keep the walls standing.
- **Honest simulation.** Enemies can't hit you through walls (line of sight checks), and harvested bushes regrow over time.
- **Saves.** Auto-save every 2 minutes to localStorage across 3 slots. Cloud saves are planned.

## Controls

| Key | Action |
| --- | --- |
| WASD / Mouse | Move / look |
| Shift / Space | Sprint / jump |
| E / Click | Gather, hit, interact |
| Tab | Backpack (inventory and crafting) |
| B | Build mode |
| X | Demolish |
| 1-8 | Use hotbar item |
| Esc | Pause |
| F3 | Physics debug view |

## Running locally

```bash
pnpm install
pnpm dev     # open localhost:5173 and click to play
```

Deployed with Docker on [Coolify](https://coolify.io), auto-deploying from `main`.

## Project docs

- **PLAN.md** for the phased roadmap and task breakdown
- **LORE.md** for story, enemies and progression design
- **CLAUDE.md** for project context
