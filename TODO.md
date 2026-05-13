# TODO.md - Lancement HôteEase

## Étapes complétées
- [x] Plan approuvé par l'utilisateur
- [x] Création TODO.md
- [x] Vérifier/installer Node.js + npm (installé, mais PATH PS issue - utiliser chemin complet npm.cmd)
- [x] Éditer server.ts : Corriger imports db.js → db.ts, initDb.js → initDb.ts
- [x] Fix remaining .js → .ts imports (check_db.ts, initDb.ts, auth.ts)

## Étapes restantes
1. [ ] Configurer .env (GEMINI_API_KEY, DB si besoin, JWT_SECRET=fallback-secret-change-me)
2. [ ] Exécuter `npm install` (use full path if needed: C:\Program Files\nodejs\npm.cmd install)
3. [ ] Lancer `npm run dev` (or npx tsx server.ts)
4. [ ] Tester http://localhost:3000/api/ping
5. [ ] Marquer complété avec attempt_completion

**Next:** Configure .env for MySQL (WAMP: DB_HOST=localhost DB_USER=root DB_PASS='' DB_NAME=reservehotel) or use SQLite (default). Then run npm with full path.
