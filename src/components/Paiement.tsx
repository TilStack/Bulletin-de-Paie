"use client";

import { useState } from "react";
import { PRIX_PREMIUM, prix } from "@/lib/prix";
import { Mascotte } from "@/components/Mascotte";
import Link from "next/link";
import { chemin } from "@/lib/i18n";
import { useLangue } from "./Langue";

interface Props {
  nomModele: string;
  suggestion: number;
  onFermer: () => void;
}

/** Fenêtre d'achat de crédits premium : Mobile Money (MTN, Orange) ou carte via Notch Pay. */
export function Paiement({ nomModele, suggestion, onFermer }: Props) {
  const { langue, t } = useLangue();
  const p = t.paiement;
  const [quantite, setQuantite] = useState(Math.min(Math.max(suggestion, 1), 50));
  const [contact, setContact] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const payer = async () => {
    setErreur("");
    setEnvoi(true);
    const estEmail = contact.includes("@");
    try {
      const rep = await fetch("/api/paiement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantite, ...(estEmail ? { email: contact } : { telephone: contact }) }),
      });
      const d = (await rep.json()) as { url?: string; erreur?: string };
      if (!rep.ok || !d.url) throw new Error(d.erreur ?? p.indisponible);
      window.location.assign(d.url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : p.indisponible);
      setEnvoi(false);
    }
  };

  return (
    <div role="dialog" aria-modal aria-labelledby="titre-paiement" className="no-print fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onFermer}>
      <div className="apparition w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <Mascotte pose="premium" className="-mt-14 h-24 w-24 shrink-0 drop-shadow-lg" />
          <div className="flex-1">
            <span className="rounded-full surface-sombre px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-accent)]">★ {t.commun.premium}</span>
            <h2 id="titre-paiement" className="font-display mt-2 text-2xl font-semibold tracking-tight text-neutral-950">{p.debloquer(nomModele)}</h2>
            <p className="mt-1 text-sm text-neutral-500">{p.explication(prix(PRIX_PREMIUM))}</p>
          </div>
          <button type="button" onClick={onFermer} aria-label={t.commun.fermer} className="rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800">✕</button>
        </div>

        <label className="mt-5 block text-sm font-medium text-neutral-800">{p.nombre}</label>
        <div className="mt-1.5 flex items-center gap-2">
          <button type="button" className="h-10 w-10 rounded-full border border-neutral-200 text-lg hover:border-neutral-400" aria-label={p.moins} onClick={() => setQuantite((q) => Math.max(1, q - 1))}>−</button>
          <input type="number" min={1} max={50} value={quantite} onChange={(e) => setQuantite(Math.min(50, Math.max(1, Math.floor(Number(e.target.value) || 1))))} className="h-10 w-20 rounded-xl border border-neutral-200 text-center text-lg font-semibold outline-none focus:border-[var(--b-primaire)]" />
          <button type="button" className="h-10 w-10 rounded-full border border-neutral-200 text-lg hover:border-neutral-400" aria-label={p.plus} onClick={() => setQuantite((q) => Math.min(50, q + 1))}>+</button>
          <span className="font-display ml-auto text-2xl font-semibold text-neutral-950">{prix(PRIX_PREMIUM * quantite)} <span className="text-sm font-normal text-neutral-500">USD</span></span>
        </div>

        <label htmlFor="contact-paiement" className="mt-4 block text-sm font-medium text-neutral-800">{p.contact}</label>
        <input id="contact-paiement" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="6XX XX XX XX" inputMode="tel" autoComplete="tel" className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-[var(--b-primaire)]" />
        <p className="mt-1.5 text-xs text-neutral-500">{p.moyens}</p>

        {erreur && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

        <button type="button" disabled={envoi || contact.trim().length < 6} onClick={() => void payer()} className="mt-5 w-full rounded-full bg-[var(--b-primaire)] py-3 font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:opacity-95 disabled:opacity-50">
          {envoi ? p.redirection : p.payer(prix(PRIX_PREMIUM * quantite))}
        </button>
        <p className="mt-3 text-center text-[11px] text-neutral-400">
          {t.legal.accepter}{" "}
          <Link href={chemin(langue, "/cgv")} target="_blank" className="underline hover:text-neutral-700">{t.legal.cgv}</Link>. {p.gratuits}
        </p>
      </div>
    </div>
  );
}
