"use client";

import type { ReactNode } from "react";
import type { Cumuls } from "@/lib/paie";
import {
  cotisationsDepart,
  deviseDe,
  nouvelId,
  paysDe,
  type CotisationEditee,
  type EtatApp,
  type InfosEmployeur,
  type RubriqueEditee,
  type Salarie,
} from "@/lib/etat";
import { useLangue } from "./Langue";

type Maj = (f: (e: EtatApp) => EtatApp) => void;

const champ =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--b-primaire)] focus:ring-2 focus:ring-[var(--b-teinte)]";

function Bloc({ titre, children, ouvert = true }: { titre: string; children: ReactNode; ouvert?: boolean }) {
  return (
    <details open={ouvert} className="group rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <summary className="cursor-pointer select-none rounded-2xl px-4 py-3.5 text-[15px] sm:px-5 font-semibold text-neutral-900 marker:text-[var(--b-primaire)] group-open:border-b group-open:border-neutral-100">
        {titre}
      </summary>
      <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5">{children}</div>
    </details>
  );
}

function Texte({ label, valeur, onChange, type = "text" }: { label: string; valeur: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block text-xs text-neutral-600">
      {label}
      <input type={type} className={`${champ} mt-1`} value={valeur} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Nombre({ label, valeur, onChange }: { label: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-xs text-neutral-600">
      {label}
      <input
        type="number"
        min={0}
        step={1}
        className={`${champ} mt-1 text-right`}
        value={Number.isFinite(valeur) ? valeur : 0}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      />
    </label>
  );
}

const DEVISES = ["€", "$", "£", "FCFA", "F CFA (XOF)", "CHF", "CAD", "MAD", "DZD", "TND", "NGN", "GHS", "KES", "XAF", "GNF", "CDF"];

/** Taux en pourcentage dans le champ, en fraction dans l'état. */
function Taux({ label, valeur, onChange }: { label: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-[11px] text-neutral-500">
      {label}
      <input
        type="number"
        min={0}
        max={100}
        step={0.01}
        className={`${champ} mt-0.5 text-right`}
        value={Math.round(valeur * 10000) / 100}
        onChange={(e) => onChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100)}
      />
    </label>
  );
}

/** Rubriques rapides. Le libellé ajouté reste en français, comme le bulletin. */
const modeles: Omit<RubriqueEditee, "id">[] = [
  { libelle: "Prime", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Heures supplémentaires", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Avantage en nature (logement)", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Indemnité de transport", montant: 0, soumisCnps: false, soumisImpot: false },
];

export function Editeur({ etat, maj }: { etat: EtatApp; maj: Maj }) {
  const { t } = useLangue();
  const f = t.formulaire;
  const s = etat.salaries.find((x) => x.id === etat.selection) ?? etat.salaries[0];

  const majEmployeur = (p: Partial<InfosEmployeur>) => maj((e) => ({ ...e, employeur: { ...e.employeur, ...p } }));
  const majSalarie = (f: (s: Salarie) => Salarie) =>
    maj((e) => ({ ...e, salaries: e.salaries.map((x) => (x.id === s.id ? f(x) : x)) }));
  const majRubrique = (id: string, p: Partial<RubriqueEditee>) =>
    majSalarie((x) => ({ ...x, rubriques: x.rubriques.map((r) => (r.id === id ? { ...r, ...p } : r)) }));
  const majCumul = (k: keyof Cumuls, v: number) =>
    majSalarie((x) => ({ ...x, cumulsPrecedents: { ...x.cumulsPrecedents, [k]: v } }));
  const cm = paysDe(etat) === "CM";
  const cotisations = etat.cotisations ?? [];
  const majCotisation = (id: string, p: Partial<CotisationEditee>) =>
    maj((e) => ({ ...e, cotisations: (e.cotisations ?? []).map((c) => (c.id === id ? { ...c, ...p } : c)) }));

  return (
    <div className="space-y-4">
      <Bloc titre={f.periode}>
        <div className="grid gap-3 min-[400px]:grid-cols-2">
          <Texte label={f.moisPaye} type="month" valeur={etat.periode.mois} onChange={(v) => maj((e) => ({ ...e, periode: { ...e.periode, mois: v } }))} />
          <Texte label={f.datePaiement} type="date" valeur={etat.periode.datePaiement} onChange={(v) => maj((e) => ({ ...e, periode: { ...e.periode, datePaiement: v } }))} />
        </div>
      </Bloc>

      <Bloc titre={f.paysTitre}>
        <label className="block text-xs text-neutral-600">
          {f.pays}
          <select
            className={`${champ} mt-1`}
            value={paysDe(etat)}
            onChange={(e) => {
              const pays = e.target.value === "autre" ? "autre" : "CM";
              maj((x) => ({ ...x, pays, cotisations: pays === "autre" && !x.cotisations?.length ? cotisationsDepart() : x.cotisations }));
            }}
          >
            <option value="CM">{f.paysCm}</option>
            <option value="autre">{f.paysAutre}</option>
          </select>
        </label>
        {!cm && (
          <>
            <p className="text-xs text-neutral-500">{f.paysAide}</p>
            <label className="block text-xs text-neutral-600">
              {f.devise}
              <input list="devises" className={`${champ} mt-1`} value={etat.devise ?? ""} placeholder={deviseDe(etat)} onChange={(e) => maj((x) => ({ ...x, devise: e.target.value.slice(0, 16) }))} />
              <datalist id="devises">{DEVISES.map((d) => <option key={d} value={d} />)}</datalist>
            </label>
            <p className="pt-1 text-[11px] font-medium uppercase tracking-wider text-neutral-400">{f.cotisations}</p>
            <p className="text-xs text-neutral-500">{f.cotisationsAide}</p>
            {cotisations.map((c) => (
              <div key={c.id} className="space-y-2 rounded-xl border border-neutral-100 bg-neutral-50 p-2.5">
                <div className="flex gap-2">
                  <input className={`${champ} min-w-0 flex-1`} value={c.libelle} onChange={(e) => majCotisation(c.id, { libelle: e.target.value })} aria-label={f.libelle} />
                  <button
                    type="button"
                    className="rounded-md px-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
                    onClick={() => maj((e) => ({ ...e, cotisations: (e.cotisations ?? []).filter((y) => y.id !== c.id) }))}
                    aria-label={f.supprimer}
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-[11px] text-neutral-500">
                    {f.assiette}
                    <select className={`${champ} mt-0.5`} value={c.assiette} onChange={(e) => majCotisation(c.id, { assiette: e.target.value === "imposable" ? "imposable" : "cotisable" })}>
                      <option value="cotisable">{f.assietteCotisable}</option>
                      <option value="imposable">{f.assietteImposable}</option>
                    </select>
                  </label>
                  <Taux label={f.tauxSalarie} valeur={c.tauxSalarie} onChange={(v) => majCotisation(c.id, { tauxSalarie: v })} />
                  <Taux label={f.tauxEmployeur} valeur={c.tauxEmployeur} onChange={(v) => majCotisation(c.id, { tauxEmployeur: v })} />
                  <label className="block text-[11px] text-neutral-500">
                    {f.plafond}
                    <input type="number" min={0} className={`${champ} mt-0.5 text-right`} value={c.plafond || ""} onChange={(e) => majCotisation(c.id, { plafond: Math.max(0, Number(e.target.value) || 0) })} />
                  </label>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-800 hover:border-[var(--b-primaire)] hover:bg-[var(--b-teinte)]"
              onClick={() => maj((e) => ({ ...e, cotisations: [...(e.cotisations ?? []), { id: nouvelId(), libelle: f.nouvelleCotisation, assiette: "cotisable", tauxSalarie: 0, tauxEmployeur: 0 }] }))}
            >
              {f.ajouterCotisation}
            </button>
          </>
        )}
      </Bloc>

      <Bloc titre={f.employeur} ouvert={false}>
        <Texte label={f.raisonSociale} valeur={etat.employeur.raisonSociale} onChange={(v) => majEmployeur({ raisonSociale: v })} />
        <Texte label={f.adresse} valeur={etat.employeur.adresse} onChange={(v) => majEmployeur({ adresse: v })} />
        <div className="grid gap-3 min-[400px]:grid-cols-2">
          <Texte label={cm ? f.niu : f.idFiscal} valeur={etat.employeur.niu} onChange={(v) => majEmployeur({ niu: v })} />
          <Texte label={cm ? f.numeroCnpsEmployeur : f.idSocialEmployeur} valeur={etat.employeur.numeroCnps} onChange={(v) => majEmployeur({ numeroCnps: v })} />
          <Texte label={f.activite} valeur={etat.employeur.activite} onChange={(v) => majEmployeur({ activite: v })} />
          <Texte label={f.effectif} valeur={etat.employeur.effectif} onChange={(v) => majEmployeur({ effectif: v })} />
        </div>
        {cm && <div className="grid gap-3 min-[400px]:grid-cols-2">
          <label className="block text-xs text-neutral-600">
            {f.tauxAt}
            <select className={`${champ} mt-1`} value={etat.employeur.tauxAccidentsTravail} onChange={(e) => majEmployeur({ tauxAccidentsTravail: Number(e.target.value) })}>
              <option value={0.0175}>{f.risques[0]}</option>
              <option value={0.025}>{f.risques[1]}</option>
              <option value={0.05}>{f.risques[2]}</option>
            </select>
          </label>
          <label className="block text-xs text-neutral-600">
            {f.regime}
            <select
              className={`${champ} mt-1`}
              value={etat.employeur.regimePrestationsFamiliales}
              onChange={(e) => {
                const v = e.target.value as InfosEmployeur["regimePrestationsFamiliales"];
                majEmployeur({ regimePrestationsFamiliales: v, secteurSmig: v === "agricole" ? "agricole" : "general" });
              }}
            >
              <option value="general">{f.regimes.general}</option>
              <option value="agricole">{f.regimes.agricole}</option>
              <option value="enseignementPrive">{f.regimes.enseignementPrive}</option>
            </select>
          </label>
        </div>}
      </Bloc>

      <Bloc titre={f.salarie(s.nom)}>
        <Texte label={f.nom} valeur={s.nom} onChange={(v) => majSalarie((x) => ({ ...x, nom: v }))} />
        <div className="grid gap-3 min-[400px]:grid-cols-2">
          <Texte label={f.matricule} valeur={s.matricule} onChange={(v) => majSalarie((x) => ({ ...x, matricule: v }))} />
          <Texte label={cm ? f.numeroCnps : f.idSocial} valeur={s.numeroCnps} onChange={(v) => majSalarie((x) => ({ ...x, numeroCnps: v }))} />
          <Texte label={f.emploi} valeur={s.emploi} onChange={(v) => majSalarie((x) => ({ ...x, emploi: v }))} />
          <Texte label={f.categorie} valeur={s.categorie} onChange={(v) => majSalarie((x) => ({ ...x, categorie: v }))} />
          <Texte label={f.dateEmbauche} type="date" valeur={s.dateEmbauche} onChange={(v) => majSalarie((x) => ({ ...x, dateEmbauche: v }))} />
          <Texte label={f.situationFamille} valeur={s.situationFamille} onChange={(v) => majSalarie((x) => ({ ...x, situationFamille: v }))} />
        </div>
        <Texte label={f.modePaiement} valeur={s.modePaiement} onChange={(v) => majSalarie((x) => ({ ...x, modePaiement: v }))} />
      </Bloc>

      <Bloc titre={f.remuneration}>
        {s.rubriques.map((r) => (
          <div key={r.id} className="rounded-xl border border-neutral-100 bg-neutral-50 p-2.5">
            <div className="flex flex-wrap gap-2 min-[400px]:flex-nowrap">
              <input className={`${champ} min-w-0 basis-full min-[400px]:basis-auto`} value={r.libelle} onChange={(e) => majRubrique(r.id, { libelle: e.target.value })} aria-label={f.libelle} />
              <input
                type="number"
                min={0}
                className={`${champ} min-w-0 flex-1 text-right min-[400px]:w-32 min-[400px]:flex-none`}
                value={r.montant}
                onChange={(e) => majRubrique(r.id, { montant: Math.max(0, Number(e.target.value) || 0) })}
                aria-label={f.montant}
              />
              <button
                type="button"
                className="rounded-md px-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
                onClick={() => majSalarie((x) => ({ ...x, rubriques: x.rubriques.filter((y) => y.id !== r.id) }))}
                aria-label={f.supprimer}
              >
                ✕
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={r.soumisCnps} onChange={(e) => majRubrique(r.id, { soumisCnps: e.target.checked })} /> {cm ? f.soumisCnps : f.soumisCotis}</label>
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={r.soumisImpot} onChange={(e) => majRubrique(r.id, { soumisImpot: e.target.checked })} /> {cm ? f.soumisImpot : f.soumisImposable}</label>
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={!!r.salaireBase} onChange={(e) => majRubrique(r.id, { salaireBase: e.target.checked })} /> {f.salaireBase}</label>
            </div>
          </div>
        ))}
        <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">{f.ajouterRubrique}</p>
        <div className="flex flex-wrap gap-2">
          {modeles.map((m, i) => (
            <button
              key={m.libelle}
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-800 hover:border-[var(--b-primaire)] hover:bg-[var(--b-teinte)]"
              onClick={() => majSalarie((x) => ({ ...x, rubriques: [...x.rubriques, { ...m, id: nouvelId() }] }))}
              title={m.soumisImpot ? f.soumisTout : f.nonSoumis}
            >
              {f.rubriques[i]}
              <span className={`h-1.5 w-1.5 rounded-full ${m.soumisImpot ? "bg-emerald-500" : "bg-neutral-300"}`} />
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre={f.retenues} ouvert={s.retenuesDiverses.length > 0}>
        {s.retenuesDiverses.map((d) => (
          <div key={d.id} className="flex flex-wrap gap-2 min-[400px]:flex-nowrap">
            <input
              className={`${champ} min-w-0 basis-full min-[400px]:basis-auto`}
              value={d.libelle}
              onChange={(e) => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.map((y) => (y.id === d.id ? { ...y, libelle: e.target.value } : y)) }))}
              aria-label={f.libelle}
            />
            <input
              type="number"
              min={0}
              className={`${champ} min-w-0 flex-1 text-right min-[400px]:w-32 min-[400px]:flex-none`}
              value={d.montant}
              onChange={(e) => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.map((y) => (y.id === d.id ? { ...y, montant: Math.max(0, Number(e.target.value) || 0) } : y)) }))}
              aria-label={f.montant}
            />
            <button
              type="button"
              className="rounded-md px-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
              onClick={() => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.filter((y) => y.id !== d.id) }))}
              aria-label={f.supprimer}
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-800 hover:border-[var(--b-primaire)] hover:bg-[var(--b-teinte)]"
          onClick={() => majSalarie((x) => ({ ...x, retenuesDiverses: [...x.retenuesDiverses, { id: nouvelId(), libelle: "Avance sur salaire", montant: 0 }] }))}
        >
          {f.ajouterRetenue}
        </button>
      </Bloc>

      <Bloc titre={f.cumuls} ouvert={false}>
        <p className="text-xs text-neutral-500">{f.cumulsAide}</p>
        <div className="grid gap-3 min-[400px]:grid-cols-2">
          <Nombre label={f.cumulBrut} valeur={s.cumulsPrecedents.brut} onChange={(v) => majCumul("brut", v)} />
          <Nombre label={f.cumulImposable} valeur={s.cumulsPrecedents.imposable} onChange={(v) => majCumul("imposable", v)} />
          <Nombre label={cm ? f.cumulIrpp : f.cumulImpots} valeur={s.cumulsPrecedents.irpp} onChange={(v) => majCumul("irpp", v)} />
          <Nombre label={cm ? f.cumulCnps : f.cumulCotis} valeur={s.cumulsPrecedents.cnpsSalarie} onChange={(v) => majCumul("cnpsSalarie", v)} />
          <Nombre label={f.cumulNet} valeur={s.cumulsPrecedents.net} onChange={(v) => majCumul("net", v)} />
        </div>
      </Bloc>
    </div>
  );
}
