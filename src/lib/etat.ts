import type {
  CotisationLibre,
  Cumuls,
  RegimePrestationsFamiliales,
  RetenueDiverse,
  Rubrique,
  SecteurSmig,
} from "@/lib/paie";
import { themeParDefaut, type Theme } from "@/lib/theme";

export interface InfosEmployeur {
  raisonSociale: string;
  adresse: string;
  niu: string;
  numeroCnps: string;
  activite: string;
  effectif: string;
  tauxAccidentsTravail: number;
  regimePrestationsFamiliales: RegimePrestationsFamiliales;
  secteurSmig: SecteurSmig;
}

export type RubriqueEditee = Rubrique & { id: string };
export type RetenueEditee = RetenueDiverse & { id: string };
export type CotisationEditee = CotisationLibre & { id: string };

/** « CM » : calcul camerounais automatique. « autre » : cotisations saisies par l'utilisateur. */
export type Pays = "CM" | "autre";

export interface Salarie {
  id: string;
  nom: string;
  matricule: string;
  numeroCnps: string;
  emploi: string;
  categorie: string;
  dateEmbauche: string;
  situationFamille: string;
  modePaiement: string;
  rubriques: RubriqueEditee[];
  retenuesDiverses: RetenueEditee[];
  cumulsPrecedents: Cumuls;
}

export interface Periode {
  /** Format AAAA-MM */
  mois: string;
  datePaiement: string;
}

export interface EtatApp {
  version: 1;
  employeur: InfosEmployeur;
  periode: Periode;
  salaries: Salarie[];
  selection: string;
  /** Palette du bulletin et de l'app. Absente des anciennes sauvegardes. */
  theme?: Theme;
  /** Identifiant du modèle de bulletin (voir components/modeles). */
  modele?: string;
  /** Mode simulation : filigrane « sans valeur » et pas d'identifiants officiels. */
  simulation?: boolean;
  /** Logo de l'employeur en data URL, affiché par les modèles premium. */
  logo?: string;
  /** Pays de calcul ; absent des anciennes sauvegardes (= Cameroun). */
  pays?: Pays;
  /** Devise affichée en mode « autre pays » (FCFA au Cameroun). */
  devise?: string;
  /** Cotisations et impôts saisis en mode « autre pays ». */
  cotisations?: CotisationEditee[];
}

export const paysDe = (e: Pick<EtatApp, "pays">): Pays => (e.pays === "autre" ? "autre" : "CM");
export const deviseDe = (e: Pick<EtatApp, "pays" | "devise">): string => (paysDe(e) === "CM" ? "FCFA" : e.devise?.trim() || "€");

/** Point de départ en mode « autre pays » : deux lignes à adapter (taux à 0 tant qu'ils ne sont pas saisis). */
export const cotisationsDepart = (): CotisationEditee[] => [
  { id: nouvelId(), libelle: "Sécurité sociale", assiette: "cotisable", tauxSalarie: 0, tauxEmployeur: 0 },
  { id: nouvelId(), libelle: "Impôt sur le revenu", assiette: "imposable", tauxSalarie: 0, tauxEmployeur: 0 },
];

export const CLE_STOCKAGE = "bulletin-de-paie:v1";

export function nouvelId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const cumulsVides = (): Cumuls => ({ brut: 0, imposable: 0, irpp: 0, cnpsSalarie: 0, net: 0 });

export function nouveauSalarie(nom = "Nouveau salarié"): Salarie {
  return {
    id: nouvelId(),
    nom,
    matricule: "",
    numeroCnps: "",
    emploi: "",
    categorie: "",
    dateEmbauche: "",
    situationFamille: "Célibataire",
    modePaiement: "Virement",
    rubriques: [
      { id: nouvelId(), libelle: "Salaire de base", montant: 150_000, soumisCnps: true, soumisImpot: true, salaireBase: true },
    ],
    retenuesDiverses: [],
    cumulsPrecedents: cumulsVides(),
  };
}

function moisCourant(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function etatInitial(): EtatApp {
  const s = nouveauSalarie("Exemple Jean Mbarga");
  s.matricule = "0001";
  s.emploi = "Comptable";
  s.categorie = "8A";
  s.rubriques = [
    { id: nouvelId(), libelle: "Salaire de base", montant: 350_000, soumisCnps: true, soumisImpot: true, salaireBase: true },
    { id: nouvelId(), libelle: "Prime de rendement", montant: 50_000, soumisCnps: true, soumisImpot: true },
    { id: nouvelId(), libelle: "Indemnité de transport", montant: 20_000, soumisCnps: false, soumisImpot: false },
  ];
  return {
    version: 1,
    employeur: {
      raisonSociale: "Ma Société SARL",
      adresse: "Douala, Cameroun",
      niu: "",
      numeroCnps: "",
      activite: "",
      effectif: "",
      tauxAccidentsTravail: 0.0175,
      regimePrestationsFamiliales: "general",
      secteurSmig: "general",
    },
    periode: { mois: moisCourant(), datePaiement: "" },
    salaries: [s],
    selection: s.id,
    theme: themeParDefaut,
    modele: "classique",
    simulation: false,
  };
}

/** Valide grossièrement un état importé (fichier JSON ou localStorage). */
export function estEtatValide(x: unknown): x is EtatApp {
  if (!x || typeof x !== "object") return false;
  const e = x as Partial<EtatApp>;
  return (
    e.version === 1 &&
    !!e.employeur &&
    !!e.periode &&
    Array.isArray(e.salaries) &&
    e.salaries.length > 0 &&
    e.salaries.every((s) => Array.isArray(s.rubriques) && Array.isArray(s.retenuesDiverses)) &&
    (e.cotisations === undefined ||
      (Array.isArray(e.cotisations) &&
        e.cotisations.every((c) => !!c && typeof c.libelle === "string" && Number.isFinite(c.tauxSalarie) && Number.isFinite(c.tauxEmployeur) && c.tauxSalarie >= 0 && c.tauxEmployeur >= 0)))
  );
}
