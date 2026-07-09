# Island Survival

3D browser survival game (Three.js + Rapier + Supabase).

**Live deploy**: https://forest.angelov.gr (Coolify, Dockerfile build pack, port 80 — auto-deploys από το `main`)

## Πώς ξεκινάς
1. `npm install`
2. `npm run dev` → άνοιξε το link (localhost:5173) και κάνε κλικ για να παίξεις.

**Χειρισμός**: WASD κίνηση, ποντίκι κοίταγμα, Shift τρέξιμο, Space άλμα, E/κλικ μάζεμα-χτύπημα, Tab Σακίδιο (inventory/crafting), 1-8 χρήση item, Esc παύση, F3 physics debug.

**Κατάσταση**: Φάσεις 0-3 ουσιαστικά πλήρεις — survival loop (stats, harvesting, **Σακίδιο** crafting, φωτιά/βράσιμο/ύπνος) και building (B: θεμέλια/τοίχοι/σκεπές με snapping, πόρτα που ανοίγει, αποθήκη με δικό της inventory, κρεβάτι-respawn, γκρέμισμα με X). Saves: localStorage ✅ (auto-save 2', 3 slots) — Supabase εκκρεμεί. **Φάση 5 πλήρης**: wildlife (κυνήγι, λύκοι), οι **Κούφιοι** (νυχτερινό stalking, φόβος φωτιάς), **τόξο+βέλη**, και **raid nights** κάθε 5η μέρα — σπάνε κτίσματα (HP ανά τύπο), εσύ επισκευάζεις με E. Οι εχθροί δεν χτυπούν μέσα από τοίχους (LOS), οι θάμνοι ξαναφυτρώνουν. Επόμενο: Φάση 6 (lore & story). Λεπτομέρειες στο PLAN.md.

Το CLAUDE.md διαβάζεται αυτόματα από το Claude Code σε κάθε session — έχει όλο το context του project.

- **PLAN.md** → roadmap ανά φάση με tasks
- **LORE.md** → ιστορία, εχθροί, progression
