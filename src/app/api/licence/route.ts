import { NextResponse } from "next/server";
import { lireLicence, signerLicence, verifierPaiement } from "@/lib/licence-serveur";

/**
 * Restaure une licence sur un nouvel appareil. Accepte le code de licence, ou à défaut
 * la référence du paiement (bp-…) visible sur le reçu Notch Pay, revérifiée auprès de Notch Pay.
 */
export async function POST(req: Request) {
  const secret = process.env.PREMIUM_SECRET;
  if (!secret) return NextResponse.json({ erreur: "Les licences ne sont pas encore configurées sur ce site." }, { status: 503 });

  const { code } = (await req.json().catch(() => ({}))) as { code?: unknown };
  const saisi = typeof code === "string" ? code.trim() : "";
  if (!saisi || saisi.length > 120) return NextResponse.json({ erreur: "Code de licence invalide." }, { status: 400 });

  if (saisi.includes(".")) {
    const l = lireLicence(saisi, secret);
    return l ? NextResponse.json({ modele: l.modele, code: saisi }) : NextResponse.json({ erreur: "Code de licence invalide." }, { status: 400 });
  }
  const cle = process.env.NOTCHPAY_PUBLIC_KEY;
  if (!cle) return NextResponse.json({ erreur: "Le paiement n'est pas encore configuré sur ce site." }, { status: 503 });
  const v = await verifierPaiement(saisi, cle);
  if (!v.ok) return NextResponse.json({ erreur: v.statut === 400 ? "Code de licence invalide." : v.erreur }, { status: v.statut });
  return NextResponse.json({ modele: v.modele, code: signerLicence(saisi, secret) });
}
