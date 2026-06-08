@echo off
REM Commit changes in the worktree
cd /d C:\wamp64\www\hôteease.worktrees\agents-ia-homepage-filter-fix

echo === Stage all changes ===
git add -A

echo === Commit changes ===
git commit -m "correctif(filtre-ia): améliorer la précision de recherche avec logique OR, ajouter support minPrice et suggestions intelligentes

- Modifié la recherche backend pour combiner les termes avec OR au lieu d'AND pour des résultats plus inclusifs
- Ajouté le paramètre minPrice aux paramètres de recherche IA dans Home.tsx  
- Implémenté la gestion intelligente des résultats vides avec suggestions de secours progressives
- Affiche des messages conviviaux expliquant pourquoi aucun résultat n'a été trouvé
- Propose des alternatives pertinentes en relâchant les filtres les plus restrictifs

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

echo === Move to main repository ===
cd /d C:\wamp64\www\hôteease

echo === Merge changes ===
git merge agents-ia-homepage-filter-fix

echo === Verify merge ===
git log --oneline -3

echo === Done! ===
pause
