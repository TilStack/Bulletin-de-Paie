/** Prix d'un modèle premium en dollars US, payé une fois (modifiable au déploiement). */
export const PRIX_MODELE = Math.max(0.5, Number(process.env.NEXT_PUBLIC_PRIX_MODELE) || 5);
export const DEVISE = "USD";

/** Si Notch Pay renvoie le montant converti en FCFA, on exige au moins ce taux (prudent, sous le cours réel). */
export const XAF_PAR_USD_MIN = 500;

/** Affichage : « $5 », « $2.50 ». */
export const prix = (montant: number) => `$${Number.isInteger(montant) ? montant : montant.toFixed(2)}`;

/** Paiement ouvert ? Tant que NEXT_PUBLIC_PAIEMENT_ACTIF ne vaut pas « 1 », le premium affiche « Bientôt disponible ». */
export const PAIEMENT_ACTIF = process.env.NEXT_PUBLIC_PAIEMENT_ACTIF === "1";
