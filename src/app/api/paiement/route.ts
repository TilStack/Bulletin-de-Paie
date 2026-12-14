import { NextResponse } from "next/server";
import { QUANTITE_MAX, nouvelleReference } from "@/lib/jeton";
import { DEVISE, PRIX_PREMIUM } from "@/lib/prix";

/**
 * Crée un paiement Notch Pay (Mobile Money MTN / Orange, carte) et renvoie l'URL de la page de paiement.
 * Variables d'environnement : NOTCHPAY_PUBLIC_KEY (obligatoire).
 */
export async function POST(req: Request) {
  const cle = process.env.NOTCHPAY_PUBLIC_KEY;
  if (!cle || !process.env.PREMIUM_SECRET) {
    return NextResponse.json({ erreur: "Le paiement n'est pas encore configuré sur ce site." }, { status: 503 });
  }

  const corps = (await req.json().catch(() => ({}))) as { quantite?: unknown; telephone?: unknown; email?: unknown };
  const quantite = Number(corps.quantite);
  if (!Number.isInteger(quantite) || quantite < 1 || quantite > QUANTITE_MAX) {
    return NextResponse.json({ erreur: `Nombre de bulletins invalide (1 à ${QUANTITE_MAX}).` }, { status: 400 });
  }
  const telephone = typeof corps.telephone === "string" ? corps.telephone.replace(/[^\d+]/g, "") : "";
  const email = typeof corps.email === "string" ? corps.email.trim() : "";
  if (!/^\+?\d{8,15}$/.test(telephone) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ erreur: "Indique un numéro de téléphone ou un e-mail valide." }, { status: 400 });
  }

  const reference = nouvelleReference(quantite);
  const origine = new URL(req.url).origin;
  const rep = await fetch("https://api.notchpay.co/payments", {
    method: "POST",
    headers: { Authorization: cle, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      amount: Math.round(PRIX_PREMIUM * quantite * 100) / 100,
      currency: DEVISE,
      reference,
      description: `${quantite} bulletin${quantite > 1 ? "s" : ""} de paie premium`,
      callback: `${origine}/creer`,
      ...(telephone ? { phone: telephone } : {}),
      ...(email ? { email } : {}),
    }),
  }).catch(() => null);

  const donnees = rep ? ((await rep.json().catch(() => null)) as { authorization_url?: string; message?: string } | null) : null;
  if (!rep?.ok || !donnees?.authorization_url) {
    return NextResponse.json({ erreur: donnees?.message ?? "Le service de paiement ne répond pas. Réessaie dans un instant." }, { status: 502 });
  }
  return NextResponse.json({ url: donnees.authorization_url, reference });
}
