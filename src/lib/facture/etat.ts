import { nouvelId } from "@/lib/etat";
import { themeParDefaut, type Theme } from "@/lib/theme";
import { prochainNumero, type LigneFacture } from "./calcul";

export type { LigneFacture } from "./calcul";

export interface Partie {
  nom: string;
  adresse: string;
  telephone: string;
  email: string;
  /** NIU au Cameroun, n° de TVA ou n° fiscal ailleurs. */
  idFiscal: string;
  /** RCCM au Cameroun, n° d'immatriculation ailleurs. */
  registre: string;
}

export interface Emetteur extends Partie {
  /** Coordonnées de paiement : banque, IBAN, Mobile Money… */
  paiement: string;
}

export interface Facture {
  id: string;
  numero: string;
  /** Dates ISO (aaaa-mm-jj). */
  date: string;
  echeance: string;
  objet: string;
  client: Partie;
  lignes: LigneFacture[];
  acompte: number;
  notes: string;
}

export type PaysFacture = "CM" | "autre";

export interface EtatFactures {
  version: 1;
  pays: PaysFacture;
  devise: string;
  /** Taux de TVA proposé pour chaque nouvelle ligne. */
  tvaDefaut: number;
  prefixe: string;
  emetteur: Emetteur;
  conditions: string;
  mentions: string;
  factures: Facture[];
  selection: string;
  theme: Theme;
  logo?: string;
}

export const CLE_FACTURES = "bulletin-de-paie:factures:v1";

/** TVA camerounaise : 17,5 % + centimes additionnels communaux (10 % de la TVA) = 19,25 %. */
export const TVA_CAMEROUN = 0.1925;

export const decimalesDe = (e: Pick<EtatFactures, "pays" | "devise">): 0 | 2 =>
  e.pays === "CM" || /CFA|XAF|XOF|GNF|FCFA/i.test(e.devise) ? 0 : 2;

const partieVide = (): Partie => ({ nom: "", adresse: "", telephone: "", email: "", idFiscal: "", registre: "" });

export const aujourdhui = (): string => new Date().toISOString().slice(0, 10);

export function plusJours(iso: string, jours: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

export const nouvelleLigne = (tva: number): LigneFacture => ({ id: nouvelId(), designation: "", quantite: 1, unite: "", prixUnitaire: 0, remise: 0, tva });

export function nouvelleFacture(e: EtatFactures): Facture {
  const date = aujourdhui();
  return {
    id: nouvelId(),
    numero: prochainNumero(e.factures.map((f) => f.numero), e.prefixe, Number(date.slice(0, 4))),
    date,
    echeance: plusJours(date, 30),
    objet: "",
    client: partieVide(),
    lignes: [nouvelleLigne(e.tvaDefaut)],
    acompte: 0,
    notes: "",
  };
}

/** Exemple de départ (données fictives d'entreprise), à remplacer par les siennes. */
export function etatFacturesInitial(langue: "fr" | "en" = "fr"): EtatFactures {
  const fr = langue === "fr";
  const date = aujourdhui();
  const facture: Facture = {
    id: nouvelId(),
    numero: `FAC-${date.slice(0, 4)}-001`,
    date,
    echeance: plusJours(date, 30),
    objet: fr ? "Site vitrine et maintenance" : "Showcase website and maintenance",
    client: {
      nom: "Boulangerie du Littoral SARL",
      adresse: fr ? "Rue Joss, Bonanjo, Douala" : "Joss Street, Bonanjo, Douala",
      telephone: "",
      email: "",
      idFiscal: "M0123456789012A",
      registre: "RC/DLA/2021/B/0000",
    },
    lignes: [
      { id: nouvelId(), designation: fr ? "Conception du site vitrine (5 pages)" : "Showcase website design (5 pages)", quantite: 1, unite: fr ? "forfait" : "flat fee", prixUnitaire: 350_000, remise: 0, tva: TVA_CAMEROUN },
      { id: nouvelId(), designation: fr ? "Maintenance mensuelle" : "Monthly maintenance", quantite: 3, unite: fr ? "mois" : "month", prixUnitaire: 25_000, remise: 0.1, tva: TVA_CAMEROUN },
    ],
    acompte: 0,
    notes: fr ? "Merci pour votre confiance." : "Thank you for your business.",
  };
  return {
    version: 1,
    pays: "CM",
    devise: "FCFA",
    tvaDefaut: TVA_CAMEROUN,
    prefixe: "FAC",
    emetteur: {
      nom: "Mon Entreprise",
      adresse: fr ? "Akwa, Douala, Cameroun" : "Akwa, Douala, Cameroon",
      telephone: "",
      email: "",
      idFiscal: "",
      registre: "",
      paiement: "",
    },
    conditions: fr ? "Paiement à 30 jours par virement ou Mobile Money." : "Payment within 30 days by bank transfer or Mobile Money.",
    mentions: "",
    factures: [facture],
    selection: facture.id,
    theme: themeParDefaut,
  };
}

const estTexte = (x: unknown): x is string => typeof x === "string";
const estNombre = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

function estPartie(x: unknown): x is Partie {
  return estObjet(x) && ["nom", "adresse", "telephone", "email", "idFiscal", "registre"].every((k) => estTexte(x[k]));
}

function estLigne(x: unknown): x is LigneFacture {
  return estObjet(x) && estTexte(x.id) && estTexte(x.designation) && estTexte(x.unite) && ["quantite", "prixUnitaire", "remise", "tva"].every((k) => estNombre(x[k]));
}

function estFacture(x: unknown): x is Facture {
  return (
    estObjet(x) &&
    ["id", "numero", "date", "echeance", "objet", "notes"].every((k) => estTexte(x[k])) &&
    estNombre(x.acompte) &&
    estPartie(x.client) &&
    Array.isArray(x.lignes) &&
    x.lignes.every(estLigne)
  );
}

/** Vérifie une sauvegarde lue dans le navigateur ou importée. */
export function estEtatFacturesValide(x: unknown): x is EtatFactures {
  return (
    estObjet(x) &&
    x.version === 1 &&
    (x.pays === "CM" || x.pays === "autre") &&
    estTexte(x.devise) &&
    estNombre(x.tvaDefaut) &&
    estTexte(x.prefixe) &&
    estPartie(x.emetteur) &&
    estObjet(x.emetteur) && estTexte(x.emetteur.paiement) &&
    estTexte(x.conditions) &&
    estTexte(x.mentions) &&
    Array.isArray(x.factures) &&
    x.factures.length > 0 &&
    x.factures.every(estFacture) &&
    estTexte(x.selection) &&
    estObjet(x.theme) &&
    (x.logo === undefined || estTexte(x.logo))
  );
}
