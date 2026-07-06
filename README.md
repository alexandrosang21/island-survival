# Island Survival

3D browser survival game (Three.js + Rapier + Supabase).

## Πώς ξεκινάς
1. `npm install`
2. `npm run dev` → άνοιξε το link (localhost:5173) και κάνε κλικ για να παίξεις.

**Χειρισμός**: WASD κίνηση, ποντίκι κοίταγμα, Shift τρέξιμο, Space άλμα, E/κλικ μάζεμα-χτύπημα, Tab Σακίδιο (inventory/crafting), 1-8 χρήση item, Esc παύση, F3 physics debug.

**Κατάσταση**: Φάση 2 πλήρης (survival loop: stats, harvesting, **Σακίδιο** crafting, φωτιά, βράσιμο νερού, ύπνος) + Φάση 3 σε εξέλιξη: **building** — B ανοίγει το μενού χτισίματος, θεμέλια/τοίχοι (και με πόρτα/παράθυρο)/σκεπές με socket snapping, ghost preview και κόστος σε υλικά. Επόμενο: λειτουργικά κτίσματα (πόρτα που ανοίγει, αποθήκη, κρεβάτι) + καταστροφή, μετά Φάση 4 (saves). Λεπτομέρειες στο PLAN.md.

Το CLAUDE.md διαβάζεται αυτόματα από το Claude Code σε κάθε session — έχει όλο το context του project.

- **PLAN.md** → roadmap ανά φάση με tasks
- **LORE.md** → ιστορία, εχθροί, progression
