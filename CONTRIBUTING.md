# Contribuer

Merci de votre intérêt ! Toute contribution est la bienvenue : correction de taux, nouvelle rubrique, amélioration de l'interface.

## Mettre à jour les taux (nouvelle loi de finances)

1. Copiez `src/lib/paie/baremes/2026.ts` vers l'année concernée et modifiez les valeurs.
2. Déclarez-le dans `src/lib/paie/baremes/index.ts`.
3. Ajoutez au moins un cas chiffré dans `src/lib/paie/calcul.test.ts`.
4. Citez le texte officiel (loi de finances, décret, circulaire CNPS) dans la PR et dans `docs/`.

## Règles

- Le moteur `src/lib/paie` reste en TypeScript pur, sans dépendance à React ni à Next.js.
- `npm test`, `npm run lint` et `npm run build` doivent passer.
- Aucune donnée de salarié ne doit quitter le navigateur.
