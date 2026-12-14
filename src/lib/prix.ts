/** Prix d'un bulletin premium en dollars US (modifiable au déploiement). */
export const PRIX_PREMIUM = Math.max(0.5, Number(process.env.NEXT_PUBLIC_PRIX_PREMIUM) || 2);
export const DEVISE = "USD";

/** Si Notch Pay renvoie le montant converti en FCFA, on exige au moins ce taux (prudent, sous le cours réel). */
export const XAF_PAR_USD_MIN = 500;

/** Affichage : « $1 », « $2.50 ». */
export const prix = (montant: number) => `$${Number.isInteger(montant) ? montant : montant.toFixed(2)}`;
