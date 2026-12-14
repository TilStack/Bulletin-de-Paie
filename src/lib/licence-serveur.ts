import { createHmac, timingSafeEqual } from "node:crypto";
import { modeleDeReference, type ModelePremium } from "@/lib/licence";
import { DEVISE, PRIX_MODELE, XAF_PAR_USD_MIN } from "@/lib/prix";

/** Alphabet Crockford (sans I, L, O, U) : lisible, sans confusion entre 0/O et 1/I. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const base32 = (octets: Uint8Array, n: number) => {
  let bits = 0, valeur = 0, sortie = "";
  for (const o of octets) {
    valeur = (valeur << 8) | o;
    bits += 8;
    while (bits >= 5 && sortie.length < n) {
      sortie += ALPHABET[(valeur >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  return sortie;
};
const PREFIXES: Record<ModelePremium, string> = { moderne: "MOD", prestige: "PRE", elegance: "ELE", graphique: "GRA" };
const hmac = (texte: string, secret: string) => createHmac("sha256", secret).update(texte).digest();

/**
 * Code de licence court et lisible : « PRE-7K3F-9QXM-2B8D ».
 * Préfixe du modèle, 4 caractères tirés de la référence de paiement, 8 caractères de signature HMAC (clé PREMIUM_SECRET).
 */
export function signerLicence(reference: string, secret: string): string {
  const modele = modeleDeReference(reference);
  if (!modele) throw new Error("Référence invalide");
  const id = base32(hmac(`id:${reference}`, secret), 4);
  const sig = base32(hmac(`licence:${modele}:${id}`, secret), 8);
  return `${PREFIXES[modele]}-${id}-${sig.slice(0, 4)}-${sig.slice(4)}`;
}

/** Renvoie le modèle d'un code de licence valide (casse, espaces et tirets libres ; O→0, I/L→1), sinon null. */
export function lireLicence(code: string, secret: string): { modele: ModelePremium; code: string } | null {
  const compact = code.toUpperCase().replace(/[\s-]/g, "");
  const brut = compact.slice(0, 3) + compact.slice(3).replace(/O/g, "0").replace(/[IL]/g, "1");
  const m = /^([A-Z]{3})([0-9A-Z]{4})([0-9A-Z]{8})$/.exec(brut);
  if (!m) return null;
  const modele = (Object.keys(PREFIXES) as ModelePremium[]).find((k) => PREFIXES[k] === m[1]);
  if (!modele) return null;
  const attendu = Buffer.from(base32(hmac(`licence:${modele}:${m[2]}`, secret), 8));
  const recu = Buffer.from(m[3]);
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null;
  return { modele, code: `${m[1]}-${m[2]}-${m[3].slice(0, 4)}-${m[3].slice(4)}` };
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
