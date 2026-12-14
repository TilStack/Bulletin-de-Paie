# Bulletin de Paie

Application web open source pour générer des bulletins de paie conformes au droit camerounais (CNPS, IRPP, CAC, CFC, RAV, TDL), les modifier librement et les imprimer en PDF. Tout tourne dans le navigateur : aucune donnée ne quitte votre poste.

> Projet en cours : moteur de calcul testé et interface fonctionnelle (saisie, aperçu retouchable, palettes de couleurs, impression PDF, plusieurs salariés).

## Fonctionnalités

- 4 modèles de bulletin : Classique et Épuré (gratuits), Moderne et Prestige (premium, avec logo).
- 8 palettes de couleurs et couleurs sur mesure.
- Téléchargement PDF direct (un bulletin ou tous), ou impression.
- Mode simulation pour estimer un net : filigrane « Simulation · sans valeur » et aucun identifiant officiel. Il ne produit pas de document utilisable comme bulletin de paie.

Les modèles premium sont visibles en aperçu ; leur export est bloqué tant que l'offre payante n'est pas branchée. Une instance auto-hébergée peut les débloquer avec `NEXT_PUBLIC_PREMIUM_LIBRE=1`.

## Démarrer

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # tests du moteur de calcul
```

## Organisation

- `src/app/page.tsx` : page d'accueil ; `src/app/creer/page.tsx` : éditeur.
- `src/lib/paie/` : moteur de calcul en TypeScript pur, sans dépendance au framework.
  - `baremes/2026.ts` : taux, plafonds et grilles de l'année. Une nouvelle loi de finances = un nouveau fichier.
  - `calcul.ts` : `calculerBulletin()` renvoie brut, retenues, charges patronales, net et cumuls.
- `docs/spec-regles-paie-2026.md` : règles appliquées, cas de référence et sources.

## Utiliser le moteur

```ts
import { bareme2026, calculerBulletin } from "@/lib/paie";

const r = calculerBulletin({
  bareme: bareme2026,
  employeur: { tauxAccidentsTravail: 0.0175, regimePrestationsFamiliales: "general" },
  rubriques: [
    { libelle: "Salaire de base", montant: 400_000, soumisCnps: true, soumisImpot: true, salaireBase: true },
  ],
});
r.netAPayer; // 345 019
```

## Licence

MIT, voir [LICENSE](LICENSE). Contributions : voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Avertissement

Les taux proviennent de sources secondaires et restent à confirmer sur les textes officiels (voir la spec). Vérifiez vos bulletins avant tout usage réel.
