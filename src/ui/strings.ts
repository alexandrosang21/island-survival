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
    ['1-8', 'Χρήση/τοποθέτηση αντικειμένου hotbar'],
    ['R', 'Ύπνος (νύχτα, κοντά σε φωτιά)'],
    ['B', 'Μενού χτισίματος'],
    ['H', 'Βοήθεια: συνταγές & υλικά'],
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
    campfire_kit: 'Φωτιά',
    container_empty: 'Δοχείο',
    container_water: 'Δοχείο νερού',
    container_boiled: 'Βρασμένο νερό',
  } satisfies Record<ItemId, string>,

  prompts: {
    tree: 'Κόψε το δέντρο',
    rock: 'Σπάσε την πέτρα',
    bush: 'Μάζεψε από τον θάμνο',
    drink: 'Πιες νερό (ρίσκο αρρώστιας)',
    fill: 'Γέμισε το δοχείο',
    boil: 'Βράσε το νερό',
    campfire: 'Φωτιά',
    sleep: 'R — Ύπνος μέχρι το πρωί',
    place: 'E/κλικ — Τοποθέτηση · Q — Άκυρο',
    need: 'Χρειάζεσαι:',
    doorOpen: 'Άνοιξε την πόρτα',
    doorClose: 'Κλείσε την πόρτα',
    chest: 'Άνοιξε την αποθήκη',
    bed: 'Όρισε σημείο επανεμφάνισης',
    demolish: 'X — Γκρέμισμα',
  },

  chest: {
    title: 'Αποθήκη',
    inventory: 'Σακίδιο',
    hint: 'κλικ — μεταφορά στοίβας · E/Esc — κλείσιμο',
    empty: '(άδειο)',
  },

  build: {
    title: 'Χτίσιμο',
    menuHint: '1-7 επιλογή · B/Q κλείσιμο',
    pieces: {
      foundation: 'Θεμέλιο',
      wall: 'Τοίχος',
      wall_door: 'Τοίχος με πόρτα',
      wall_window: 'Τοίχος με παράθυρο',
      roof: 'Σκεπή',
      chest: 'Αποθήκη (κιβώτιο)',
      bed: 'Κρεβάτι',
    },
    ghostControls: 'E/κλικ — Χτίσε · R — Περιστροφή · Q — Άκυρο',
    cost: 'Κόστος:',
    missingMaterials: 'Δεν φτάνουν τα υλικά',
    needsSocket: 'Θέλει θεμέλιο κοντά',
  },

  help: {
    title: 'Βοήθεια',
    recipes: 'Συνταγές (Σακίδιο — Tab)',
    building: 'Χτίσιμο (B)',
    sources: 'Πηγές υλικών',
    sourceLines: [
      'Θάμνος → Κλαδιά, Μούρα, Ίνες (με τα χέρια)',
      'Πέτρα → Πέτρες (με τα χέρια, 3 χτυπήματα)',
      'Δέντρο → Κορμοί, Κλαδιά (θέλει Πέτρινο τσεκούρι, 4 χτυπήματα)',
      'Λίμνη → Πιες με τα χέρια (ρίσκο!) ή γέμισε Δοχείο και βράσ’ το στη φωτιά',
      'Ύπνος: νύχτα δίπλα σε φωτιά με R',
    ],
    closeHint: 'H — κλείσιμο',
  },

  toasts: {
    sick: 'Το νερό σε αρρώστησε...',
    boiled: 'Το νερό έβρασε — καθαρό!',
    morning: 'Ξημέρωσε.',
    spawnSet: 'Σημείο επανεμφάνισης ορίστηκε.',
    chestNotEmpty: 'Άδειασε πρώτα την αποθήκη.',
  },

  backpack: {
    craft: 'Φτιάξε:',
    clickToReturn: 'κλικ: πίσω',
    closeHint: 'Tab — κλείσιμο σακιδίου',
  },

  death: 'Λιποθύμησες... Ξυπνάς στην παραλία.',
} as const;
