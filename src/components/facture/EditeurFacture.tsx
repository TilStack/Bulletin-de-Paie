"use client";

import type { ReactNode } from "react";
import { useLangue } from "@/components/Langue";
import { TVA_CAMEROUN, nouvelleLigne, plusJours, type EtatFactures, type Facture, type Partie } from "@/lib/facture/etat";

type Maj = (f: (e: EtatFactures) => EtatFactures) => void;

const champ =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--b-primaire)] focus:ring-2 focus:ring-[var(--b-teinte)]";

const DEVISES = ["FCFA", "€", "$", "£", "CHF", "CAD", "F CFA (XOF)", "MAD", "DZD", "TND", "NGN", "GHS", "KES", "GNF", "CDF"];

function Bloc({ titre, children, ouvert = true }: { titre: string; children: ReactNode; ouvert?: boolean }) {
  return (
    <details open={ouvert} className="group rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <summary className="cursor-pointer select-none rounded-2xl px-4 py-3.5 text-[15px] font-semibold text-neutral-900 marker:text-[var(--b-primaire)] group-open:border-b group-open:border-neutral-100 sm:px-5">
        {titre}
      </summary>
      <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5">{children}</div>
    </details>
  );
}

function Texte({ label, valeur, onChange, type = "text", aide, liste }: { label: string; valeur: string; onChange: (v: string) => void; type?: string; aide?: string; liste?: string }) {
  return (
    <label className="block text-xs text-neutral-600">
      {label}
      <input type={type} list={liste} className={`${champ} mt-1`} value={valeur} placeholder={aide} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Zone({ label, valeur, onChange, aide }: { label: string; valeur: string; onChange: (v: string) => void; aide?: string }) {
  return (
    <label className="block text-xs text-neutral-600">
      {label}
      <textarea rows={2} className={`${champ} mt-1 resize-y`} value={valeur} placeholder={aide} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Nombre({ label, valeur, onChange, pas = 1, petit = false }: { label: string; valeur: number; onChange: (v: number) => void; pas?: number; petit?: boolean }) {
  return (
    <label className={`block text-neutral-600 ${petit ? "text-[11px]" : "text-xs"}`}>
      {label}
      <input
        type="number"
        min={0}
        step={pas}
        inputMode="decimal"
        className={`${champ} mt-1 text-right`}
        value={Number.isFinite(valeur) ? valeur : 0}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      />
    </label>
  );
}

/** Taux en pourcentage dans le champ, en fraction dans l'état. */
function Taux({ label, valeur, onChange }: { label: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-[11px] text-neutral-600">
      {label}
      <input
        type="number"
        min={0}
        max={100}
        step={0.01}
        inputMode="decimal"
        className={`${champ} mt-1 text-right`}
        value={Math.round(valeur * 10000) / 100}
        onChange={(e) => onChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100)}
      />
    </label>
  );
}

function ChampsPartie({ p, cm, onChange }: { p: Partie; cm: boolean; onChange: (p: Partie) => void }) {
  const { t } = useLangue();
  const f = t.facture;
  const maj = (k: keyof Partie) => (v: string) => onChange({ ...p, [k]: v });
  return (
    <>
      <Texte label={f.nom} valeur={p.nom} onChange={maj("nom")} />
      <Texte label={f.adresse} valeur={p.adresse} onChange={maj("adresse")} />
      <div className="grid grid-cols-2 gap-3">
        <Texte label={f.telephone} valeur={p.telephone} onChange={maj("telephone")} type="tel" />
        <Texte label={f.email} valeur={p.email} onChange={maj("email")} type="email" />
        <Texte label={cm ? f.idFiscalCm : f.idFiscalAutre} valeur={p.idFiscal} onChange={maj("idFiscal")} />
        <Texte label={cm ? f.registreCm : f.registreAutre} valeur={p.registre} onChange={maj("registre")} />
      </div>
    </>
  );
}

export function EditeurFacture({ etat, facture, maj }: { etat: EtatFactures; facture: Facture; maj: Maj }) {
  const { t } = useLangue();
  const f = t.facture;
  const cm = etat.pays === "CM";
  const majFacture = (g: (x: Facture) => Facture) => maj((e) => ({ ...e, factures: e.factures.map((x) => (x.id === facture.id ? g(x) : x)) }));
  const champF = <K extends keyof Facture>(k: K) => (v: Facture[K]) => majFacture((x) => ({ ...x, [k]: v }));
  const majLigne = (id: string, k: string, v: string | number) =>
    majFacture((x) => ({ ...x, lignes: x.lignes.map((l) => (l.id === id ? { ...l, [k]: v } : l)) }));

  const changerPays = (pays: "CM" | "autre") =>
    maj((e) => (pays === "CM" ? { ...e, pays, devise: "FCFA", tvaDefaut: TVA_CAMEROUN } : { ...e, pays, devise: e.devise === "FCFA" ? "€" : e.devise }));

  return (
    <div className="space-y-4">
      <Bloc titre={f.factureTitre}>
        <div className="grid grid-cols-2 gap-3">
          <Texte label={f.numero} valeur={facture.numero} onChange={champF("numero")} />
          <Texte label={f.date} valeur={facture.date} type="date" onChange={(v) => majFacture((x) => ({ ...x, date: v, echeance: x.echeance && x.date ? plusJours(v, Math.round((Date.parse(x.echeance) - Date.parse(x.date)) / 864e5)) : x.echeance }))} />
          <Texte label={f.echeance} valeur={facture.echeance} type="date" onChange={champF("echeance")} />
          <Texte label={f.objet} valeur={facture.objet} onChange={champF("objet")} />
        </div>
        <p className="text-[11px] leading-snug text-neutral-400">{f.numerotationAide}</p>
      </Bloc>

      <Bloc titre={f.clientTitre}>
        <ChampsPartie p={facture.client} cm={cm} onChange={champF("client")} />
      </Bloc>

      <Bloc titre={f.lignesTitre}>
        <ul className="space-y-3">
          {facture.lignes.map((l, i) => (
            <li key={l.id} className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
              <div className="flex items-start gap-2">
                <span className="mt-2 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--b-teinte)] text-[10px] font-semibold text-[var(--b-texte-primaire)]">{i + 1}</span>
                <label className="block flex-1 text-xs text-neutral-600">
                  <span className="sr-only">{f.designation}</span>
                  <textarea rows={1} placeholder={f.designation} className={`${champ} resize-y`} value={l.designation} onChange={(e) => majLigne(l.id, "designation", e.target.value)} />
                </label>
                <button
                  type="button"
                  className="mt-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-neutral-400 hover:bg-white hover:text-red-600 disabled:opacity-30"
                  disabled={facture.lignes.length === 1}
                  aria-label={f.retirerLigne}
                  title={f.retirerLigne}
                  onClick={() => majFacture((x) => ({ ...x, lignes: x.lignes.filter((y) => y.id !== l.id) }))}
                >
                  ✕
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
                <Nombre petit label={f.quantite} valeur={l.quantite} pas={0.5} onChange={(v) => majLigne(l.id, "quantite", v)} />
                <label className="block text-[11px] text-neutral-600">
                  {f.unite}
                  <input className={`${champ} mt-1`} value={l.unite} onChange={(e) => majLigne(l.id, "unite", e.target.value)} />
                </label>
                <Nombre petit label={f.prixUnitaire} valeur={l.prixUnitaire} pas={cm ? 1 : 0.01} onChange={(v) => majLigne(l.id, "prixUnitaire", v)} />
                <Taux label={f.remise} valeur={l.remise} onChange={(v) => majLigne(l.id, "remise", v)} />
                <Taux label={f.tva} valeur={l.tva} onChange={(v) => majLigne(l.id, "tva", v)} />
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="w-full rounded-xl border border-dashed border-[var(--b-ligne)] py-2 text-sm font-medium text-[var(--b-texte-primaire)] hover:bg-[var(--b-teinte)]" onClick={() => majFacture((x) => ({ ...x, lignes: [...x.lignes, nouvelleLigne(etat.tvaDefaut)] }))}>
          {f.ajouterLigne}
        </button>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Nombre label={f.acompte} valeur={facture.acompte} pas={cm ? 1 : 0.01} onChange={champF("acompte")} />
        </div>
        <Zone label={f.notes} valeur={facture.notes} onChange={champF("notes")} />
      </Bloc>

      <Bloc titre={f.emetteurTitre} ouvert={false}>
        <ChampsPartie p={etat.emetteur} cm={cm} onChange={(p) => maj((e) => ({ ...e, emetteur: { ...e.emetteur, ...p } }))} />
        <Zone label={f.paiement} aide={f.paiementAide} valeur={etat.emetteur.paiement} onChange={(v) => maj((e) => ({ ...e, emetteur: { ...e.emetteur, paiement: v } }))} />
      </Bloc>

      <Bloc titre={f.paysTitre} ouvert={false}>
        <label className="block text-xs text-neutral-600">
          {f.pays}
          <select className={`${champ} mt-1`} value={etat.pays} onChange={(e) => changerPays(e.target.value === "CM" ? "CM" : "autre")}>
            <option value="CM">{f.paysCm}</option>
            <option value="autre">{f.paysAutre}</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {!cm && <Texte label={f.devise} valeur={etat.devise} liste="devises-facture" onChange={(v) => maj((e) => ({ ...e, devise: v }))} />}
          <Taux label={f.tvaDefaut} valeur={etat.tvaDefaut} onChange={(v) => maj((e) => ({ ...e, tvaDefaut: v }))} />
          <Texte label={f.prefixe} valeur={etat.prefixe} onChange={(v) => maj((e) => ({ ...e, prefixe: v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "FAC" }))} />
        </div>
        <datalist id="devises-facture">
          {DEVISES.map((d) => <option key={d} value={d} />)}
        </datalist>
        <p className="text-[11px] leading-snug text-neutral-400">{f.tvaAide}</p>
      </Bloc>

      <Bloc titre={f.conditionsTitre} ouvert={false}>
        <Zone label={f.conditions} valeur={etat.conditions} onChange={(v) => maj((e) => ({ ...e, conditions: v }))} />
        <Zone label={f.mentions} aide={f.mentionsAide} valeur={etat.mentions} onChange={(v) => maj((e) => ({ ...e, mentions: v }))} />
      </Bloc>
    </div>
  );
}
