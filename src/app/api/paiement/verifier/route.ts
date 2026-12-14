import { NextResponse } from "next/server";
import { signerLicence, verifierPaiement } from "@/lib/licence-serveur";

/** Vérifie auprès de Notch Pay qu'un achat de modèle est réglé, puis renvoie le code de licence signé. */
export async function POST(req: Request) {
  const cle = process.env.NOTCHPAY_PUBLIC_KEY;
  const secret = process.env.PREMIUM_SECRET;
  if (!cle || !secret) return NextResponse.json({ erreur: "Le paiement n'est pas encore configuré sur ce site." }, { status: 503 });

  const { reference } = (await req.json().catch(() => ({}))) as { reference?: unknown };
  if (typeof reference !== "string") return NextResponse.json({ erreur: "Référence de paiement inconnue." }, { status: 400 });
  const v = await verifierPaiement(reference, cle);
  if (!v.ok) return NextResponse.json({ erreur: v.erreur }, { status: v.statut });
  return NextResponse.json({ modele: v.modele, code: signerLicence(reference, secret) });
}
