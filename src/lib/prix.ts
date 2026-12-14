/** Prix d'un bulletin premium en FCFA (modifiable au déploiement). */
export const PRIX_PREMIUM = Math.max(1, Number(process.env.NEXT_PUBLIC_PRIX_PREMIUM) || 500);
