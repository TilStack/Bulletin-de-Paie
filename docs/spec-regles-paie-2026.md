# Règles de paie camerounaises 2026

Référence du moteur `src/lib/paie`. Les valeurs vivent dans `src/lib/paie/baremes/2026.ts`.

## Assiettes

Chaque rubrique du brut porte deux drapeaux, `soumisCnps` et `soumisImpot`, et peut compter dans le salaire de base.

- **Brut cotisable** : assiette CNPS.
- **Brut imposable** : assiette IRPP, CFC, RAV et FNE.
- **Salaire de base** : assiette TDL et contrôle du SMIG (60 000 FCFA, 45 000 FCFA en agricole).

## Retenues salariales

| Retenue | Calcul |
| --- | --- |
| PVID (CNPS) | 4,2 % × min(brut cotisable, 750 000) |
| IRPP | barème progressif annuel sur le RNI, divisé par 12 ; 0 si brut imposable < 62 000 |
| CAC | 10 % de l'IRPP mensuel |
| CFC | 1 % du brut imposable |
| RAV | forfait mensuel selon le brut imposable (0 à 13 000) |
| TDL | forfait annuel selon le salaire de base (0 à 30 000), divisé par 12 |

RNI = 0,7 × brut imposable × 12 − PVID × 12 − 500 000, arrondi au millier inférieur et jamais négatif.

| RNI annuel | Taux |
| --- | --- |
| 0 à 2 000 000 | 10 % |
| 2 000 001 à 3 000 000 | 15 % |
| 3 000 001 à 5 000 000 | 25 % |
| Au-delà | 35 % |

## Charges patronales (information)

| Charge | Taux | Assiette |
| --- | --- | --- |
| PVID | 4,2 % | brut cotisable plafonné à 750 000 |
| Prestations familiales | 7 % (5,65 % agricole, 3,7 % enseignement privé) | brut cotisable plafonné |
| Accidents du travail | 1,75 %, 2,5 % ou 5 % | brut cotisable, sans plafond |
| CFC | 1,5 % | brut imposable |
| FNE | 1 % | brut imposable |

## Cas de référence (testés dans `calcul.test.ts`)

| Brut | PVID | IRPP | CAC | CFC | RAV | TDL | Net |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 150 000 | 6 300 | 5 700 | 570 | 1 500 | 1 950 | 1 000 | 132 980 |
| 400 000 | 16 800 | 24 892 | 2 489 | 4 000 | 4 550 | 2 250 | 345 019 |
| 850 000 | 31 500 | 107 642 | 10 764 | 8 500 | 11 050 | 2 500 | 678 044 |

## À confirmer sur les textes officiels

- Revalorisation éventuelle du SMIG en 2026.
- Absence de changement du barème IRPP dans la loi de finances 2026.
- Liste des indemnités exonérées de CNPS et d'IRPP, et leurs plafonds.
- Base exacte de la RAV et du CFC quand des indemnités exonérées existent.

## Sources

Sources secondaires, consultées en décembre 2026 :

- [Lefisk, bulletin de paie Cameroun 2026](https://lefisk.cm/blog/bulletin-de-paie-cameroun-modele-excel-pdf-word)
- [Fiscafinance, retenues salariales au Cameroun](https://fiscafinance.com/tout-savoir-sur-les-retenues-salariales-appliquees-au-cameroun/)
- [CountryTaxCalc, Cameroon PAYE guide 2026](https://www.countrytaxcalc.com/tax-guides/cameroon-paye-tax-guide-2026/)
- [Les Afriques, impôt au Cameroun 2026](https://lesafriques.com/2026/11/impot-cameroun-2026-ifu-teledeclaration-bareme-irpp/)
