/** Montants en FCFA. Les taux sont des fractions décimales (0.042 = 4,2 %). */

/** Palier d'une grille forfaitaire. `jusqua` est inclusif ; `null` = sans limite haute. */
export interface Palier {
  jusqua: number | null;
  montant: number;
}

/** Tranche d'un barème progressif. `jusqua` est inclusif ; `null` = sans limite haute. */
export interface Tranche {
  jusqua: number | null;
  taux: number;
}

export type RegimePrestationsFamiliales = "general" | "agricole" | "enseignementPrive";
export type SecteurSmig = "general" | "agricole";

/** Tous les paramètres légaux d'une année. Une loi de finances = un nouveau fichier de barème. */
export interface BaremePaie {
  annee: number;
  smig: Record<SecteurSmig, number>;
  cnps: {
    plafondMensuel: number;
    pvidSalarie: number;
    pvidEmployeur: number;
    prestationsFamiliales: Record<RegimePrestationsFamiliales, number>;
  };
  irpp: {
    abattementFraisPro: number;
    abattementForfaitaireAnnuel: number;
    /** Aucun IRPP si le brut imposable mensuel est strictement inférieur à ce seuil. */
    seuilMensuel: number;
    /** Le revenu net imposable annuel est arrondi au multiple inférieur de cette valeur. */
    arrondiBase: number;
    tranches: Tranche[];
  };
  cac: number;
  cfc: { salarie: number; employeur: number };
  fne: { employeur: number };
  /** Redevance audiovisuelle mensuelle, selon le brut imposable mensuel. */
  rav: Palier[];
  /** Taxe de développement local annuelle, selon le salaire de base mensuel. Retenue par douzième. */
  tdlAnnuelle: Palier[];
}

export interface Rubrique {
  libelle: string;
  montant: number;
  soumisCnps: boolean;
  soumisImpot: boolean;
  /** Compte dans le salaire de base (assiette de la TDL). */
  salaireBase?: boolean;
}

export interface RetenueDiverse {
  libelle: string;
  montant: number;
}

export interface ParametresEmployeur {
  /** Taux accidents du travail : 0.0175, 0.025 ou 0.05 selon le risque. */
  tauxAccidentsTravail: number;
  regimePrestationsFamiliales: RegimePrestationsFamiliales;
  secteurSmig?: SecteurSmig;
}

export interface Cumuls {
  brut: number;
  imposable: number;
  irpp: number;
  cnpsSalarie: number;
  net: number;
}

export interface EntreeCalcul {
  rubriques: Rubrique[];
  retenuesDiverses?: RetenueDiverse[];
  employeur: ParametresEmployeur;
  bareme: BaremePaie;
  /** Cumuls de l'année avant ce mois, pour afficher les cumuls à date. */
  cumulsPrecedents?: Cumuls;
}

export type CodeLigne =
  | "PVID"
  | "IRPP"
  | "CAC"
  | "CFC"
  | "RAV"
  | "TDL"
  | "DIVERS"
  | "PVID_EMP"
  | "PF"
  | "AT"
  | "CFC_EMP"
  | "FNE"
  | "COTIS"
  | "COTIS_EMP";

export interface LigneBulletin {
  code: CodeLigne;
  libelle: string;
  base: number;
  /** Absent pour les forfaits (RAV, TDL) et les retenues diverses. */
  taux?: number;
  montant: number;
}

export interface ResultatCalcul {
  brutTotal: number;
  brutCotisable: number;
  brutImposable: number;
  salaireBase: number;
  revenuNetImposableAnnuel: number;
  retenues: LigneBulletin[];
  totalRetenues: number;
  netAPayer: number;
  chargesPatronales: LigneBulletin[];
  totalChargesPatronales: number;
  coutEmployeur: number;
  cumuls: Cumuls;
  avertissements: string[];
}

/**
 * Cotisation saisie par l'utilisateur (mode « autre pays ») : un taux salarial et/ou patronal
 * appliqué à l'assiette choisie, avec un plafond facultatif.
 */
export interface CotisationLibre {
  libelle: string;
  /** « cotisable » = rubriques cochées « cotisable » ; « imposable » = rubriques cochées « imposable » (impôt sur le revenu). */
  assiette: "cotisable" | "imposable";
  /** Taux en fraction (0.05 = 5 %). */
  tauxSalarie: number;
  tauxEmployeur: number;
  /** Plafond mensuel de l'assiette, 0 ou absent = pas de plafond. */
  plafond?: number;
}

export interface EntreeGenerique {
  rubriques: Rubrique[];
  retenuesDiverses?: RetenueDiverse[];
  cotisations: CotisationLibre[];
  cumulsPrecedents?: Cumuls;
}
