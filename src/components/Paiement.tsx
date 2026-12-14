"use client";

import { useState } from "react";
import { PRIX_MODELE, prix } from "@/lib/prix";
import { Mascotte } from "@/components/Mascotte";
import Link from "next/link";
import { chemin } from "@/lib/i18n";
import type { Licence, ModelePremium } from "@/lib/licence";
import { useLangue } from "./Langue";

interface Props {
  modele: ModelePremium;
  nomModele: string;
  onFermer: () => void;
  /** Appelé quand un code de licence saisi est reconnu par le serveur. */
  onLicence: (licence: Licence) => void;
}

/** Achat d'un modèle premium (Mobile Money MTN, Orange ou carte via Notch Pay) ou saisie d'un code de licence. */
export function Paiement({ modele, nomModele, onFermer, onLicence }: Props) {
  const { langue, t } = useLangue();
  const p = t.paiement;
  const [contact, setContact] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [code, setCode] = useState("");
  const [verif, setVerif] = useState(false);
  const [erreurCode, setErreurCode] = useState("");

  const payer = async () => {
    setErreur("");
    setEnvoi(true);
    const estEmail = contact.includes("@");
    try {
      const rep = await fetch("/api/paiement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modele, nom: nomModele, ...(estEmail ? { email: contact } : { telephone: contact }) }),
      });
      const d = (await rep.json()) as { url?: string; erreur?: string };
      if (!rep.ok || !d.url) throw new Error(d.erreur ?? p.indisponible);
      window.location.assign(d.url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : p.indisponible);
      setEnvoi(false);
    }
  };

  const restaurer = async () => {
    setErreurCode("");
    setVerif(true);
    try {
      const rep = await fetch("/api/licence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const d = (await rep.json()) as { modele?: ModelePremium; code?: string; erreur?: string };
      if (!rep.ok || !d.modele || !d.code) throw new Error(d.erreur ?? p.codeInvalide);
      onLicence({ modele: d.modele, code: d.code });
    } catch (e) {
      setErreurCode(e instanceof Error ? e.message : p.codeInvalide);
    } finally {
      setVerif(false);
    }
  };

  return (
    <div role="dialog" aria-modal aria-labelledby="titre-paiement" className="no-print fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onClick={onFermer}>
      <div className="apparition my-8 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <Mascotte pose="premium" className="-mt-14 h-24 w-24 shrink-0 drop-shadow-lg" />
          <div className="flex-1">
            <span className="rounded-full surface-sombre px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-accent)]">★ {t.commun.premium}</span>
            <h2 id="titre-paiement" className="font-display mt-2 text-2xl font-semibold tracking-tight text-neutral-950">{p.debloquer(nomModele)}</h2>
            <p className="mt-1 text-sm text-neutral-500">{p.explication(prix(PRIX_MODELE))}</p>
          </div>
          <button type="button" onClick={onFermer} aria-label={t.commun.fermer} className="rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800">✕</button>
        </div>

        <label htmlFor="contact-paiement" className="mt-5 block text-sm font-medium text-neutral-800">{p.contact}</label>
        <input id="contact-paiement" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="6XX XX XX XX" inputMode="tel" autoComplete="tel" className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-[var(--b-primaire)]" />
        <p className="mt-1.5 text-xs text-neutral-500">{p.moyens}</p>

        {erreur && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

        <button type="button" disabled={envoi || contact.trim().length < 6} onClick={() => void payer()} className="mt-5 w-full rounded-full bg-[var(--b-primaire)] py-3 font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:opacity-95 disabled:opacity-50">
          {envoi ? p.redirection : p.payer(prix(PRIX_MODELE))}
        </button>
        <p className="mt-3 text-center text-[11px] text-neutral-400">
          {t.legal.accepter}{" "}
          <Link href={chemin(langue, "/cgv")} target="_blank" className="underline hover:text-neutral-700">{t.legal.cgv}</Link>. {p.gratuits}
        </p>

        <div className="mt-5 border-t border-neutral-100 pt-4">
          <p className="text-sm font-medium text-neutral-800">{p.restaurerTitre}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{p.restaurerAide}</p>
          <div className="mt-2 flex gap-2">
            <input aria-label={p.restaurerChamp} value={code} onChange={(e) => setCode(e.target.value)} placeholder="PRE-XXXX-XXXX-XXXX" spellCheck={false} autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 font-mono text-xs outline-none focus:border-[var(--b-primaire)]" />
            <button type="button" disabled={verif || code.trim().length < 8} onClick={() => void restaurer()} className="rounded-full border border-neutral-300 px-4 text-sm font-medium text-neutral-800 transition hover:border-neutral-500 disabled:opacity-50">
              {verif ? "…" : p.restaurer}
            </button>
          </div>
          {erreurCode && <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{erreurCode}</p>}
        </div>
      </div>
    </div>
  );
}
