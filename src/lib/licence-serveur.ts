import { createHmac, timingSafeEqual } from "node:crypto";
import { modeleDeReference, type ModelePremium } from "@/lib/licence";
import { DEVISE, PRIX_MODELE, XAF_PAR_USD_MIN } from "@/lib/prix";

const signature = (reference: string, secret: string) => createHmac("sha256", secret).update(`licence:${reference}`).digest().subarray(0, 16);

/** Code de licence : « reference.signature » (signature HMAC-SHA256 tronquée, clé PREMIUM_SECRET). */
export const signerLicence = (reference: string, secret: string) => `${reference}.${signature(reference, secret).toString("base64url")}`;

/** Renvoie le modèle d'un code de licence valide, sinon null. */
export function lireLicence(code: string, secret: string): { reference: string; modele: ModelePremium } | null {
  const c = code.trim();
  const i = c.lastIndexOf(".");
  if (i < 0) return null;
  const reference = c.slice(0, i);
  const modele = modeleDeReference(reference);
  if (!modele) return null;
  const recu = Buffer.from(c.slice(i + 1), "base64url");
  const attendu = signature(reference, secret);
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null;
  return { reference, modele };
}

type Verification = { ok: true; modele: ModelePremium } | { ok: false; statut: number; erreur: string };

/** Vérifie chez Notch Pay qu'une référence d'achat de modèle est réglée au bon montant. */
export async function verifierPaiement(reference: string, cle: string): Promise<Verification> {
  const modele = modeleDeReference(reference);
  if (!modele) return { ok: false, statut: 400, erreur: "Référence de paiement inconnue." };
  const rep = await fetch(`https://api.notchpay.co/payments/${encodeURIComponent(reference)}`, {
    headers: { Authorization: cle, Accept: "application/json" },
    cache: "no-store",
  }).catch(() => null);
  const donnees = rep ? ((await rep.json().catch(() => null)) as { transaction?: { status?: string; amount?: number; currency?: string } } | null) : null;
  const t = donnees?.transaction;
  if (!rep?.ok || !t) return { ok: false, statut: 502, erreur: "Impossible de vérifier le paiement pour le moment." };
  if (t.status !== "complete") return { ok: false, statut: 402, erreur: "Le paiement n'est pas confirmé." };
  // Notch Pay peut renvoyer le montant dans la devise demandée (USD) ou converti en FCFA (Mobile Money).
  const montant = Number(t.amount);
  const regle = (t.currency === DEVISE && montant >= PRIX_MODELE - 0.001) || (t.currency === "XAF" && montant >= PRIX_MODELE * XAF_PAR_USD_MIN);
  if (!regle) return { ok: false, statut: 402, erreur: "Montant du paiement incorrect." };
  return { ok: true, modele };
}
