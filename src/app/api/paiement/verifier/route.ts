import { NextResponse } from "next/server";
import { quantiteDeReference, signerJeton } from "@/lib/jeton";
import { DEVISE, PRIX_PREMIUM, XAF_PAR_USD_MIN } from "@/lib/prix";

/** Vérifie auprès de Notch Pay qu'un paiement est réglé, puis renvoie un jeton de crédits signé. */
export async function POST(req: Request) {
  const cle = process.env.NOTCHPAY_PUBLIC_KEY;
  const secret = process.env.PREMIUM_SECRET;
  if (!cle || !secret) return NextResponse.json({ erreur: "Le paiement n'est pas encore configuré sur ce site." }, { status: 503 });

  const { reference } = (await req.json().catch(() => ({}))) as { reference?: unknown };
  const quantite = typeof reference === "string" ? quantiteDeReference(reference) : null;
  if (typeof reference !== "string" || quantite === null) return NextResponse.json({ erreur: "Référence de paiement inconnue." }, { status: 400 });

  const rep = await fetch(`https://api.notchpay.co/payments/${encodeURIComponent(reference)}`, {
    headers: { Authorization: cle, Accept: "application/json" },
    cache: "no-store",
  }).catch(() => null);
  const donnees = rep ? ((await rep.json().catch(() => null)) as { transaction?: { status?: string; amount?: number; currency?: string; reference?: string } } | null) : null;
  const t = donnees?.transaction;
  if (!rep?.ok || !t) return NextResponse.json({ erreur: "Impossible de vérifier le paiement pour le moment." }, { status: 502 });

  if (t.status !== "complete") {
    return NextResponse.json({ statut: t.status ?? "inconnu", erreur: "Le paiement n'est pas confirmé." }, { status: 402 });
  }
  // Notch Pay peut renvoyer le montant dans la devise demandée (USD) ou converti en FCFA (Mobile Money).
  const du = PRIX_PREMIUM * quantite;
  const montant = Number(t.amount);
  const regle = (t.currency === DEVISE && montant >= du - 0.001) || (t.currency === "XAF" && montant >= du * XAF_PAR_USD_MIN);
  if (!regle) {
    return NextResponse.json({ erreur: "Montant du paiement incorrect." }, { status: 402 });
  }
  return NextResponse.json({ jeton: signerJeton(reference, quantite, secret), quantite });
}
