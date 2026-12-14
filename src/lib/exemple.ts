import { bareme2026, calculerBulletin } from "@/lib/paie";
import { cumulsVides, type InfosEmployeur, type Periode, type Salarie } from "@/lib/etat";

/** Données d'exemple fixes (pas d'aléa ni de date courante) pour les vitrines de la page d'accueil. */
export const employeurExemple: InfosEmployeur = {
  raisonSociale: "Ma Société SARL",
  adresse: "Bonapriso, Douala",
  niu: "M0123456789XY",
  numeroCnps: "123-4567890-A",
  activite: "Services informatiques",
  effectif: "12",
  tauxAccidentsTravail: 0.0175,
  regimePrestationsFamiliales: "general",
  secteurSmig: "general",
};

export const periodeExemple: Periode = { mois: "2026-12", datePaiement: "2026-12-30" };

export const salarieExemple: Salarie = {
  id: "exemple",
  nom: "Jean Mbarga",
  matricule: "0001",
  numeroCnps: "987-6543210-B",
  emploi: "Comptable",
  categorie: "8A",
  dateEmbauche: "2022-03-01",
  situationFamille: "Marié, 2 enfants",
  modePaiement: "Virement",
  rubriques: [
    { id: "r1", libelle: "Salaire de base", montant: 350_000, soumisCnps: true, soumisImpot: true, salaireBase: true },
    { id: "r2", libelle: "Prime de rendement", montant: 50_000, soumisCnps: true, soumisImpot: true },
    { id: "r3", libelle: "Indemnité de transport", montant: 20_000, soumisCnps: false, soumisImpot: false },
  ],
  retenuesDiverses: [],
  cumulsPrecedents: cumulsVides(),
};

export const resultatExemple = calculerBulletin({
  bareme: bareme2026,
  employeur: employeurExemple,
  rubriques: salarieExemple.rubriques,
});
