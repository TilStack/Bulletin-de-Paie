/**
 * Adresse publique du site. Sur Vercel, VERCEL_PROJECT_PRODUCTION_URL donne le domaine de production
 * (le domaine personnalisé dès qu'il est actif) ; sinon on retombe sur bp.tilstack.me.
 */
export const DOMAINE = "bp.tilstack.me";
export const URL_SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || DOMAINE}`;

/** Éditeur du site et moyen de contact, repris dans les pages légales. À compléter si besoin. */
export const EDITEUR = "Israel TIENTCHEU (TilStack)";
export const DEPOT = "https://github.com/TilStack/Bulletin-de-Paie";
export const CONTACT = { libelle: "contact@tilstack.me", url: "mailto:contact@tilstack.me" };
export const MISE_A_JOUR_LEGALE = "2026-12-14";
