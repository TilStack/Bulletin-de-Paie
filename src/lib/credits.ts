/**
 * Crédits premium gardés dans le navigateur : un crédit = un bulletin premium imprimé ou exporté.
 * Chaque achat vérifié par le serveur ajoute un jeton signé (référence + quantité).
 */
export const CLE_CREDITS = "bulletin-de-paie:credits";

export interface Achat {
  reference: string;
  jeton: string;
  quantite: number;
  utilises: number;
}

export function lireAchats(stockage: Pick<Storage, "getItem"> = localStorage): Achat[] {
  try {
    const v = JSON.parse(stockage.getItem(CLE_CREDITS) ?? "[]");
    return Array.isArray(v) ? v.filter((a) => a && typeof a.reference === "string" && Number.isInteger(a.quantite) && Number.isInteger(a.utilises)) : [];
  } catch {
    return [];
  }
}

export const creditsRestants = (achats: Achat[]) => achats.reduce((t, a) => t + Math.max(0, a.quantite - a.utilises), 0);

/** Ajoute un achat ; un même paiement n'est compté qu'une fois. */
export function ajouterAchat(achats: Achat[], achat: Omit<Achat, "utilises">): Achat[] {
  if (achats.some((a) => a.reference === achat.reference)) return achats;
  return [...achats, { ...achat, utilises: 0 }];
}

/** Consomme n crédits, en commençant par les achats les plus anciens. Renvoie null s'il en manque. */
export function consommer(achats: Achat[], n: number): Achat[] | null {
  if (creditsRestants(achats) < n) return null;
  let reste = n;
  return achats.map((a) => {
    const pris = Math.min(reste, a.quantite - a.utilises);
    reste -= Math.max(0, pris);
    return pris > 0 ? { ...a, utilises: a.utilises + pris } : a;
  });
}
