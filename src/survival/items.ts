/**
 * Item definitions (data only — display names live in ui/strings.ts).
 * Phase 2 v1: raw materials + berries. Tools arrive with crafting.
 */
export type ItemId = 'log' | 'stick' | 'stone' | 'berries' | 'fiber' | 'rope' | 'axe_stone';

export interface ItemDef {
  id: ItemId;
  /** Max units per inventory slot. */
  stack: number;
  /** If set, the item can be consumed from the hotbar (number keys). */
  consumable?: { hunger?: number; thirst?: number; energy?: number };
}

export const ITEM_DEFS: Record<ItemId, ItemDef> = {
  log: { id: 'log', stack: 10 },
  stick: { id: 'stick', stack: 20 },
  stone: { id: 'stone', stack: 20 },
  berries: { id: 'berries', stack: 12, consumable: { hunger: 14, thirst: 3 } },
  fiber: { id: 'fiber', stack: 20 },
  rope: { id: 'rope', stack: 10 },
  axe_stone: { id: 'axe_stone', stack: 1 },
};

export interface HarvestRule {
  /** Hits needed before the object breaks and drops loot. */
  hp: number;
  loot: Array<{ itemId: ItemId; count: number }>;
  /** Tool that must be somewhere in the inventory to harvest this. */
  requiresItem?: ItemId;
}

/** What each world-object kind yields when harvested (LORE/PLAN Phase 2). */
export const HARVEST_RULES: Record<'tree' | 'rock' | 'bush', HarvestRule> = {
  tree: {
    hp: 4,
    loot: [{ itemId: 'log', count: 4 }, { itemId: 'stick', count: 2 }],
    requiresItem: 'axe_stone',
  },
  rock: { hp: 3, loot: [{ itemId: 'stone', count: 2 }] },
  bush: {
    hp: 1,
    loot: [{ itemId: 'stick', count: 2 }, { itemId: 'berries', count: 2 }, { itemId: 'fiber', count: 2 }],
  },
};
