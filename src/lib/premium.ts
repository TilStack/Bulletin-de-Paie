/**
 * Déverrouillage des modèles premium.
 * Le mode de paiement n'est pas encore choisi : en attendant, les modèles premium
 * sont visibles en aperçu mais leur impression et leur export sont bloqués,
 * sauf si l'instance est déployée avec NEXT_PUBLIC_PREMIUM_LIBRE=1.
 */
export const premiumDebloque = (): boolean => process.env.NEXT_PUBLIC_PREMIUM_LIBRE === "1";
