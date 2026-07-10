/**
 * Quests & XP (PLAN Phase 6.5): objective definitions with progress counters
 * that the reducer fills from ordinary actions — chop/build/craft/kill/survive.
 * Completing a quest awards XP; levels grant small permanent perks (melee
 * damage, sprint stamina). Counters, XP and level all live in GameState, so
 * progress saves and syncs like everything else.
 */

/** What a quest counts. Filled by trackProgress() in the reducer. */
export type CounterId =
  | 'tree' | 'rock' | 'bush'
  | 'build' | 'craft' | 'cook' | 'campfire'
  | 'items'
  | 'kill_any' | 'kill_wolf' | 'kill_hollow'
  | 'day';

export interface QuestDef {
  id: string;
  title: string;
  desc: string;
  counter: CounterId;
  target: number;
  xp: number;
}

export const QUESTS: QuestDef[] = [
  { id: 'lumber1', title: 'Ξυλοκόπος', desc: 'Κόψε 10 δέντρα', counter: 'tree', target: 10, xp: 50 },
  { id: 'lumber2', title: 'Ξυλοκόπος ΙΙ', desc: 'Κόψε 50 δέντρα', counter: 'tree', target: 50, xp: 150 },
  { id: 'lumber3', title: 'Ξυλοκόπος ΙΙΙ', desc: 'Κόψε 100 δέντρα', counter: 'tree', target: 100, xp: 300 },
  { id: 'miner1', title: 'Λατόμος', desc: 'Σπάσε 25 πέτρες', counter: 'rock', target: 25, xp: 80 },
  { id: 'gather1', title: 'Τροφοσυλλέκτης', desc: 'Μάζεψε 30 θάμνους', counter: 'bush', target: 30, xp: 80 },
  { id: 'collect1', title: 'Συλλέκτης', desc: 'Μάζεψε 200 αντικείμενα', counter: 'items', target: 200, xp: 100 },
  { id: 'builder1', title: 'Οικοδόμος', desc: 'Χτίσε 10 κομμάτια', counter: 'build', target: 10, xp: 80 },
  { id: 'crafter1', title: 'Τεχνίτης', desc: 'Φτιάξε 10 αντικείμενα στο Σακίδιο', counter: 'craft', target: 10, xp: 60 },
  { id: 'cook1', title: 'Μάγειρας', desc: 'Ψήσε 5 κρέατα', counter: 'cook', target: 5, xp: 50 },
  { id: 'fire1', title: 'Φύλακας της φωτιάς', desc: 'Άναψε 3 φωτιές', counter: 'campfire', target: 3, xp: 40 },
  { id: 'hunter1', title: 'Κυνηγός', desc: 'Σκότωσε 5 ζώα', counter: 'kill_any', target: 5, xp: 60 },
  { id: 'wolf1', title: 'Λυκοκτόνος', desc: 'Σκότωσε 3 λύκους', counter: 'kill_wolf', target: 3, xp: 80 },
  { id: 'hollow1', title: 'Το πρώτο φως', desc: 'Ρίξε έναν Κούφιο', counter: 'kill_hollow', target: 1, xp: 100 },
  { id: 'survive1', title: 'Επιζών', desc: 'Φτάσε στη Μέρα 3', counter: 'day', target: 3, xp: 60 },
  { id: 'survive2', title: 'Βετεράνος', desc: 'Φτάσε στη Μέρα 7', counter: 'day', target: 7, xp: 150 },
  { id: 'survive3', title: 'Ντόπιος', desc: 'Φτάσε στη Μέρα 15', counter: 'day', target: 15, xp: 300 },
];

export const MAX_LEVEL = 10;

/** XP needed to advance FROM the given level to the next. */
export function xpForNextLevel(level: number): number {
  return 100 + (level - 1) * 75;
}

/** Melee damage multiplier from level perks (+5% per level). */
export function meleeBonus(level: number): number {
  return 1 + 0.05 * (level - 1);
}

/** Sprint energy drain multiplier from level perks (−4% per level). */
export function sprintDrainFactor(level: number): number {
  return Math.max(0.6, 1 - 0.04 * (level - 1));
}
