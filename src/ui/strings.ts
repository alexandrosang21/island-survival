/**
 * Όλα τα user-facing strings ζουν εδώ (CLAUDE.md: ελληνικά UI, έτοιμο για i18n).
 */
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
    ['Esc', 'Παύση'],
    ['F3', 'Debug φυσικής (dev)'],
  ] as const,
  day: 'Μέρα',
} as const;
