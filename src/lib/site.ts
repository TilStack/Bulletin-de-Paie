/**
 * Adresse publique du site. Sur Vercel, VERCEL_PROJECT_PRODUCTION_URL donne le domaine de production
 * (le domaine personnalisé dès qu'il est actif) ; sinon on retombe sur bp.tilstack.me.
 */
export const DOMAINE = "bp.tilstack.me";
export const URL_SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || DOMAINE}`;
