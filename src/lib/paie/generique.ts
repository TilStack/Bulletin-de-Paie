import type { Cumuls, EntreeGenerique, LigneBulletin, ResultatCalcul } from "./types";

/** Arrondi au centime : les devises à sous-unités (€, $…) gardent leurs décimales. */
const arrondir = (n: number): number => Math.round(n * 100) / 100;

function verifier(libelle: string, n: number): void {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`Valeur invalide pour « ${libelle} » : ${n}`);
}

/**
 * Calcul « autre pays » : aucune règle nationale codée en dur. Chaque cotisation saisie
 * applique ses taux à son assiette (plafonnée si besoin). Les cotisations sur l'assiette
 * imposable sont comptées comme impôts dans les cumuls.
 */
export function calculerGenerique(entree: EntreeGenerique): ResultatCalcul {
  const { rubriques, retenuesDiverses = [], cotisations } = entree;
  let brutTotal = 0;
  let brutCotisable = 0;
  let brutImposable = 0;
  let salaireBase = 0;
  for (const r of rubriques) {
    verifier(r.libelle, r.montant);
    brutTotal += r.montant;
    if (r.soumisCnps) brutCotisable += r.montant;
    if (r.soumisImpot) brutImposable += r.montant;
    if (r.salaireBase) salaireBase += r.montant;
  }

  const retenues: LigneBulletin[] = [];
  const chargesPatronales: LigneBulletin[] = [];
  let impots = 0;
  let cotisationsSalariales = 0;
  for (const c of cotisations) {
    verifier(c.libelle, c.tauxSalarie);
    verifier(c.libelle, c.tauxEmployeur);
    const assiette = c.assiette === "imposable" ? brutImposable : brutCotisable;
    const base = c.plafond && c.plafond > 0 ? Math.min(assiette, c.plafond) : assiette;
    if (c.tauxSalarie > 0) {
      const montant = arrondir(base * c.tauxSalarie);
      retenues.push({ code: "COTIS", libelle: c.libelle, base, taux: c.tauxSalarie, montant });
      if (c.assiette === "imposable") impots += montant;
      else cotisationsSalariales += montant;
    }
    if (c.tauxEmployeur > 0) {
      chargesPatronales.push({ code: "COTIS_EMP", libelle: c.libelle, base, taux: c.tauxEmployeur, montant: arrondir(base * c.tauxEmployeur) });
    }
  }
  for (const d of retenuesDiverses) {
    verifier(d.libelle, d.montant);
    retenues.push({ code: "DIVERS", libelle: d.libelle, base: d.montant, montant: arrondir(d.montant) });
  }

  const totalRetenues = arrondir(retenues.reduce((s, l) => s + l.montant, 0));
  const netAPayer = arrondir(brutTotal - totalRetenues);
  const totalChargesPatronales = arrondir(chargesPatronales.reduce((s, l) => s + l.montant, 0));
  const avertissements: string[] = [];
  if (netAPayer < 0) avertissements.push("Le net à payer est négatif.");

  const prec: Cumuls = entree.cumulsPrecedents ?? { brut: 0, imposable: 0, irpp: 0, cnpsSalarie: 0, net: 0 };
  return {
    brutTotal,
    brutCotisable,
    brutImposable,
    salaireBase,
    revenuNetImposableAnnuel: 0,
    retenues,
    totalRetenues,
    netAPayer,
    chargesPatronales,
    totalChargesPatronales,
    coutEmployeur: arrondir(brutTotal + totalChargesPatronales),
    cumuls: {
      brut: arrondir(prec.brut + brutTotal),
      imposable: arrondir(prec.imposable + brutImposable),
      irpp: arrondir(prec.irpp + impots),
      cnpsSalarie: arrondir(prec.cnpsSalarie + cotisationsSalariales),
      net: arrondir(prec.net + netAPayer),
    },
    avertissements,
  };
}
