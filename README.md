# Bulletin de Paie

Application web open source pour générer des bulletins de paie, pour tous les pays, les modifier librement et les imprimer en PDF. Deux modes : **Cameroun** (calcul automatique CNPS, IRPP, CAC, CFC, RAV, TDL) et **Autre pays** (devise au choix, cotisations et impôts saisis avec leurs taux salarié/employeur et un plafond facultatif). Fait avec ♥ au Cameroun. Tout tourne dans le navigateur : aucune donnée ne quitte votre poste.

En ligne : **https://bp.tilstack.me**

> Projet en cours : moteur de calcul testé et interface fonctionnelle (saisie, aperçu retouchable, palettes de couleurs, impression PDF, plusieurs salariés).

## Fonctionnalités

- 8 modèles de bulletin : Classique, Épuré, Compact et Administratif (gratuits) ; Moderne, Prestige, Élégance et Graphique (premium, avec logo).
- 8 palettes de couleurs et couleurs sur mesure.
- Téléchargement PDF direct (un bulletin ou tous), ou impression.
- Interface en français (`/`) et en anglais (`/en`), thème clair ou sombre. Le bulletin lui-même reste en français et toujours sur fond blanc (écran, PDF, impression).
- Mode simulation pour estimer un net : filigrane « Simulation · sans valeur » et aucun identifiant officiel. Il ne produit pas de document utilisable comme bulletin de paie.

Les modèles premium sont visibles en aperçu. Chacun s'achète une fois (5 $ par défaut), par Mobile Money (MTN, Orange) ou carte via [Notch Pay](https://notchpay.co), puis s'utilise sans limite. Sans base de données : après vérification du paiement, le serveur signe un code de licence (court, du type `PRE-7K3F-9QXM-2B8D`) gardé dans le navigateur et ressaisissable sur un autre appareil. La référence de paiement du reçu Notch Pay suffit aussi : elle est revérifiée auprès de Notch Pay.

Variables d'environnement (Vercel → Settings → Environment Variables) :

| Variable | Rôle |
| --- | --- |
| `NOTCHPAY_PUBLIC_KEY` | Clé publique Notch Pay (`pk_test_…` pour tester, `pk_live_…` en production) |
| `PREMIUM_SECRET` | Longue chaîne aléatoire qui signe les codes de licence (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_PRIX_MODELE` | Prix d'un modèle premium en dollars US, payé une fois (5 par défaut) |
| `NEXT_PUBLIC_PAIEMENT_ACTIF` | `1` pour ouvrir le paiement. Sinon, les modèles premium affichent « Bientôt disponible » (aperçu seul). |
| `NEXT_PUBLIC_PREMIUM_LIBRE` | `1` pour débloquer tous les modèles premium sur une instance auto-hébergée |

Sans `NOTCHPAY_PUBLIC_KEY` ni `PREMIUM_SECRET`, le bouton de paiement affiche « paiement pas encore configuré ».

## Démarrer

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # tests du moteur de calcul
```

## Organisation

- `src/app/[lang]/page.tsx` : page d'accueil ; `src/app/[lang]/creer/page.tsx` : éditeur. `src/proxy.ts` sert le français sans préfixe et l'anglais sous `/en`.
- `src/lib/i18n/` : textes de l'interface (`fr.ts`, `en.ts`).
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
