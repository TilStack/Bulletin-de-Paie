import type {
  BaremePaie,
  Cumuls,
  EntreeCalcul,
  LigneBulletin,
  Palier,
  ResultatCalcul,
  Tranche,
} from "./types";

const arrondir = (n: number): number => Math.round(n);

function verifierMontant(libelle: string, montant: number): void {
  if (!Number.isFinite(montant) || montant < 0) {
    throw new RangeError(`Montant invalide pour « ${libelle} » : ${montant}`);
  }
}

/** Forfait du premier palier dont la borne haute (inclusive) couvre la valeur. */
export function forfaitPalier(paliers: Palier[], valeur: number): number {
  for (const p of paliers) {
    if (p.jusqua === null || valeur <= p.jusqua) return p.montant;
  }
  throw new RangeError("Grille de paliers sans dernier palier ouvert");
}

/** Impôt progressif par tranches sur un revenu annuel. */
export function impotProgressif(tranches: Tranche[], revenu: number): number {
  let impot = 0;
  let borneBasse = 0;
  for (const t of tranches) {
    if (revenu <= borneBasse) break;
    const haut = t.jusqua === null ? revenu : Math.min(revenu, t.jusqua);
    impot += (haut - borneBasse) * t.taux;
    if (t.jusqua === null) break;
    borneBasse = t.jusqua;
  }
  return impot;
}

/** Revenu net imposable annuel (RNI), arrondi au millier inférieur, jamais négatif. */
export function revenuNetImposableAnnuel(
  bareme: BaremePaie,
  brutImposableMensuel: number,
  pvidMensuelle: number,
): number {
  const { abattementFraisPro, abattementForfaitaireAnnuel, arrondiBase } = bareme.irpp;
  const rni =
    (1 - abattementFraisPro) * brutImposableMensuel * 12 -
    pvidMensuelle * 12 -
    abattementForfaitaireAnnuel;
  if (rni <= 0) return 0;
  return Math.floor(rni / arrondiBase) * arrondiBase;
}

export function calculerBulletin(entree: EntreeCalcul): ResultatCalcul {
  const { rubriques, retenuesDiverses = [], employeur, bareme } = entree;
  const avertissements: string[] = [];

  let brutTotal = 0;
  let brutCotisable = 0;
  let brutImposable = 0;
  let salaireBase = 0;
  for (const r of rubriques) {
    verifierMontant(r.libelle, r.montant);
    brutTotal += r.montant;
    if (r.soumisCnps) brutCotisable += r.montant;
    if (r.soumisImpot) brutImposable += r.montant;
    if (r.salaireBase) salaireBase += r.montant;
  }

  const secteur = employeur.secteurSmig ?? "general";
  if (salaireBase > 0 && salaireBase < bareme.smig[secteur]) {
    avertissements.push(
      `Salaire de base (${salaireBase}) inférieur au SMIG ${bareme.annee} (${bareme.smig[secteur]}) pour un temps plein.`,
    );
  }

  // Cotisations salariales et impôts
  const baseCnpsPlafonnee = Math.min(brutCotisable, bareme.cnps.plafondMensuel);
  const pvid = arrondir(baseCnpsPlafonnee * bareme.cnps.pvidSalarie);

  const sousSeuil = brutImposable < bareme.irpp.seuilMensuel;
  const rni = sousSeuil ? 0 : revenuNetImposableAnnuel(bareme, brutImposable, pvid);
  const irpp = arrondir(impotProgressif(bareme.irpp.tranches, rni) / 12);
  const cac = arrondir(irpp * bareme.cac);
  const cfc = arrondir(brutImposable * bareme.cfc.salarie);
  const rav = forfaitPalier(bareme.rav, brutImposable);
  const tdl = arrondir(forfaitPalier(bareme.tdlAnnuelle, salaireBase) / 12);

  const retenues: LigneBulletin[] = [
    { code: "PVID", libelle: "CNPS pension vieillesse (PVID)", base: baseCnpsPlafonnee, taux: bareme.cnps.pvidSalarie, montant: pvid },
    { code: "IRPP", libelle: "IRPP", base: rni, montant: irpp },
    { code: "CAC", libelle: "Centimes additionnels communaux (CAC)", base: irpp, taux: bareme.cac, montant: cac },
    { code: "CFC", libelle: "Crédit foncier (CFC)", base: brutImposable, taux: bareme.cfc.salarie, montant: cfc },
    { code: "RAV", libelle: "Redevance audiovisuelle (RAV)", base: brutImposable, montant: rav },
    { code: "TDL", libelle: "Taxe de développement local (TDL)", base: salaireBase, montant: tdl },
  ];
  for (const d of retenuesDiverses) {
    verifierMontant(d.libelle, d.montant);
    retenues.push({ code: "DIVERS", libelle: d.libelle, base: d.montant, montant: arrondir(d.montant) });
  }
  const totalRetenues = retenues.reduce((s, l) => s + l.montant, 0);
  const netAPayer = brutTotal - totalRetenues;
  if (netAPayer < 0) avertissements.push("Le net à payer est négatif.");

  // Charges patronales (information)
  const tauxPf = bareme.cnps.prestationsFamiliales[employeur.regimePrestationsFamiliales];
  const chargesPatronales: LigneBulletin[] = [
    { code: "PVID_EMP", libelle: "CNPS pension vieillesse (PVID)", base: baseCnpsPlafonnee, taux: bareme.cnps.pvidEmployeur, montant: arrondir(baseCnpsPlafonnee * bareme.cnps.pvidEmployeur) },
    { code: "PF", libelle: "CNPS prestations familiales", base: baseCnpsPlafonnee, taux: tauxPf, montant: arrondir(baseCnpsPlafonnee * tauxPf) },
    { code: "AT", libelle: "CNPS accidents du travail", base: brutCotisable, taux: employeur.tauxAccidentsTravail, montant: arrondir(brutCotisable * employeur.tauxAccidentsTravail) },
    { code: "CFC_EMP", libelle: "Crédit foncier (CFC)", base: brutImposable, taux: bareme.cfc.employeur, montant: arrondir(brutImposable * bareme.cfc.employeur) },
    { code: "FNE", libelle: "Fonds national de l'emploi (FNE)", base: brutImposable, taux: bareme.fne.employeur, montant: arrondir(brutImposable * bareme.fne.employeur) },
  ];
  const totalChargesPatronales = chargesPatronales.reduce((s, l) => s + l.montant, 0);

  const prec: Cumuls = entree.cumulsPrecedents ?? { brut: 0, imposable: 0, irpp: 0, cnpsSalarie: 0, net: 0 };
  const cumuls: Cumuls = {
    brut: prec.brut + brutTotal,
    imposable: prec.imposable + brutImposable,
    irpp: prec.irpp + irpp,
    cnpsSalarie: prec.cnpsSalarie + pvid,
    net: prec.net + netAPayer,
  };

  return {
    brutTotal,
    brutCotisable,
    brutImposable,
    salaireBase,
    revenuNetImposableAnnuel: rni,
    retenues,
    totalRetenues,
    netAPayer,
    chargesPatronales,
    totalChargesPatronales,
    coutEmployeur: brutTotal + totalChargesPatronales,
    cumuls,
    avertissements,
  };
}
