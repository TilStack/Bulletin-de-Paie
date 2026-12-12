import type { BaremePaie } from "../types";

/**
 * Barème camerounais 2026.
 * Sources et points à vérifier : voir docs/spec-regles-paie-2026.md.
 */
export const bareme2026: BaremePaie = {
  annee: 2026,
  smig: { general: 60_000, agricole: 45_000 },
  cnps: {
    plafondMensuel: 750_000,
    pvidSalarie: 0.042,
    pvidEmployeur: 0.042,
    prestationsFamiliales: { general: 0.07, agricole: 0.0565, enseignementPrive: 0.037 },
  },
  irpp: {
    abattementFraisPro: 0.3,
    abattementForfaitaireAnnuel: 500_000,
    seuilMensuel: 62_000,
    arrondiBase: 1_000,
    tranches: [
      { jusqua: 2_000_000, taux: 0.1 },
      { jusqua: 3_000_000, taux: 0.15 },
      { jusqua: 5_000_000, taux: 0.25 },
      { jusqua: null, taux: 0.35 },
    ],
  },
  cac: 0.1,
  cfc: { salarie: 0.01, employeur: 0.015 },
  fne: { employeur: 0.01 },
  rav: [
    { jusqua: 50_000, montant: 0 },
    { jusqua: 100_000, montant: 750 },
    { jusqua: 200_000, montant: 1_950 },
    { jusqua: 300_000, montant: 3_250 },
    { jusqua: 400_000, montant: 4_550 },
    { jusqua: 500_000, montant: 5_850 },
    { jusqua: 600_000, montant: 7_150 },
    { jusqua: 700_000, montant: 8_450 },
    { jusqua: 800_000, montant: 9_750 },
    { jusqua: 900_000, montant: 11_050 },
    { jusqua: 1_000_000, montant: 12_350 },
    { jusqua: null, montant: 13_000 },
  ],
  tdlAnnuelle: [
    { jusqua: 61_999, montant: 0 },
    { jusqua: 75_000, montant: 3_000 },
    { jusqua: 100_000, montant: 6_000 },
    { jusqua: 125_000, montant: 9_000 },
    { jusqua: 150_000, montant: 12_000 },
    { jusqua: 200_000, montant: 15_000 },
    { jusqua: 250_000, montant: 18_000 },
    { jusqua: 300_000, montant: 24_000 },
    { jusqua: 500_000, montant: 27_000 },
    { jusqua: null, montant: 30_000 },
  ],
};
