/**
 * Όλα τα user-facing strings ζουν εδώ (CLAUDE.md: ελληνικά UI, έτοιμο για i18n).
 */
import type { ItemId } from '../survival/items';

export const STRINGS = {
  loading: 'Φόρτωση...',
  loadingPhysics: 'Φόρτωση φυσικής...',
  loadingWorld: 'Δημιουργία νησιού...',
  clickToPlay: 'Κάνε κλικ για να παίξεις',
  paused: 'Παύση',
  resume: 'Συνέχεια',
  controlsTitle: 'Χειρισμός',
  controls: [
    ['WASD', 'Κίνηση'],
    ['Ποντίκι', 'Κοίταγμα'],
    ['Shift', 'Τρέξιμο'],
    ['Space', 'Άλμα'],
    ['E / κλικ', 'Μάζεμα / χτύπημα'],
    ['Tab', 'Σακίδιο (inventory/crafting)'],
    ['1-8', 'Χρήση αντικειμένου hotbar'],
    ['Esc', 'Παύση'],
    ['F3', 'Debug φυσικής (dev)'],
  ] as const,
  day: 'Μέρα',

  stats: {
    health: 'Υγεία',
    hunger: 'Πείνα',
    thirst: 'Δίψα',
    energy: 'Ενέργεια',
  },

  items: {
    log: 'Κορμός',
    stick: 'Κλαδί',
    stone: 'Πέτρα',
    berries: 'Μούρα',
    fiber: 'Ίνες',
    rope: 'Σχοινί',
    axe_stone: 'Πέτρινο τσεκούρι',
  } satisfies Record<ItemId, string>,

  prompts: {
    tree: 'Κόψε το δέντρο',
    rock: 'Σπάσε την πέτρα',
    bush: 'Μάζεψε από τον θάμνο',
    drink: 'Πιες νερό',
    need: 'Χρειάζεσαι:',
  },

  backpack: {
    craft: 'Φτιάξε:',
    clickToReturn: 'κλικ: πίσω',
    closeHint: 'Tab — κλείσιμο σακιδίου',
  },

  death: 'Λιποθύμησες... Ξυπνάς στην παραλία.',
} as const;
