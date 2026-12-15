import { baremes, calculerBulletin, calculerGenerique, type BaremePaie, type ResultatCalcul } from "@/lib/paie";
import { paysDe, type EtatApp, type Salarie } from "@/lib/etat";

/** Barème de l'année du mois payé, ou le plus récent disponible. */
export function baremeDuMois(mois: string): { bareme: BaremePaie; exact: boolean } {
  const annee = Number(mois.slice(0, 4));
  if (baremes[annee]) return { bareme: baremes[annee], exact: true };
  const derniere = Math.max(...Object.keys(baremes).map(Number));
  return { bareme: baremes[derniere], exact: false };
}

export function calculerPour(etat: EtatApp, s: Salarie): ResultatCalcul {
  if (paysDe(etat) === "autre") {
    return calculerGenerique({ rubriques: s.rubriques, retenuesDiverses: s.retenuesDiverses, cotisations: etat.cotisations ?? [], cumulsPrecedents: s.cumulsPrecedents });
  }
  const { bareme, exact } = baremeDuMois(etat.periode.mois);
  const r = calculerBulletin({
    bareme,
    employeur: etat.employeur,
    rubriques: s.rubriques,
    retenuesDiverses: s.retenuesDiverses,
    cumulsPrecedents: s.cumulsPrecedents,
  });
  if (!exact) r.avertissements.unshift(`Pas de barème pour ce mois : barème ${bareme.annee} appliqué.`);
  return r;
}
