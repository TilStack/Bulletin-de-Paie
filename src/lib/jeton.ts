import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Jeton de crédits premium : « reference.quantite.signature ».
 * La signature HMAC-SHA256 (clé PREMIUM_SECRET) prouve que le serveur a vérifié le paiement.
 */
export function signerJeton(reference: string, quantite: number, secret: string): string {
  const charge = `${reference}.${quantite}`;
  return `${charge}.${createHmac("sha256", secret).update(charge).digest("base64url")}`;
}

export function lireJeton(jeton: string, secret: string): { reference: string; quantite: number } | null {
  const i = jeton.lastIndexOf(".");
  if (i < 0) return null;
  const charge = jeton.slice(0, i);
  const attendu = createHmac("sha256", secret).update(charge).digest();
  const recu = Buffer.from(jeton.slice(i + 1), "base64url");
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null;
  const j = charge.lastIndexOf(".");
  const quantite = Number(charge.slice(j + 1));
  if (j < 0 || !Number.isInteger(quantite) || quantite < 1) return null;
  return { reference: charge.slice(0, j), quantite };
}

/** Référence de paiement qui porte le nombre de bulletins achetés : bp-<qte>-<horodatage>-<alea>. */
export const nouvelleReference = (quantite: number) => `bp-${quantite}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function quantiteDeReference(reference: string): number | null {
  const m = /^bp-(\d{1,2})-[a-z0-9]+-[a-z0-9]+$/.exec(reference);
  if (!m) return null;
  const q = Number(m[1]);
  return q >= 1 && q <= QUANTITE_MAX ? q : null;
}

export const QUANTITE_MAX = 50;
