/**
 * Licences de modèles premium, sans base de données.
 * Un achat débloque un modèle pour toujours. Le serveur, après avoir vérifié le paiement chez Notch Pay,
 * signe la référence du paiement : le code de licence « reference.signature » se ressaisit sur n'importe quel appareil.
 */
export const MODELES_PREMIUM = ["moderne", "prestige", "elegance", "graphique"] as const;
export type ModelePremium = (typeof MODELES_PREMIUM)[number];
export const estModelePremium = (v: unknown): v is ModelePremium => MODELES_PREMIUM.includes(v as ModelePremium);

/** Référence de paiement qui porte le modèle acheté : bp-<modele>-<horodatage>-<alea>. */
export const nouvelleReference = (modele: ModelePremium) =>
  `bp-${modele}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function modeleDeReference(reference: string): ModelePremium | null {
  const m = /^bp-([a-z]+)-[a-z0-9]+-[a-z0-9]+$/.exec(reference);
  return m && estModelePremium(m[1]) ? m[1] : null;
}

/** Ce qui est gardé dans le navigateur : un code par modèle débloqué. */
export const CLE_LICENCES = "bulletin-de-paie:licences";
export interface Licence {
  modele: ModelePremium;
  code: string;
}

export function lireLicences(stockage: Pick<Storage, "getItem"> = localStorage): Licence[] {
  try {
    const v: unknown = JSON.parse(stockage.getItem(CLE_LICENCES) ?? "[]");
    return Array.isArray(v) ? v.filter((l): l is Licence => !!l && estModelePremium(l.modele) && typeof l.code === "string") : [];
  } catch {
    return [];
  }
}

/** Ajoute une licence ; un modèle déjà débloqué n'est pas dupliqué. */
export const ajouterLicence = (licences: Licence[], l: Licence): Licence[] =>
  licences.some((x) => x.modele === l.modele) ? licences : [...licences, l];

export const licencePour = (licences: Licence[], modele: unknown) => licences.find((l) => l.modele === modele);
