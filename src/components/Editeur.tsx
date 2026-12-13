"use client";

import type { ReactNode } from "react";
import type { Cumuls } from "@/lib/paie";
import {
  nouvelId,
  type EtatApp,
  type InfosEmployeur,
  type RubriqueEditee,
  type Salarie,
} from "@/lib/etat";

type Maj = (f: (e: EtatApp) => EtatApp) => void;

const champ =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--b-primaire)] focus:ring-2 focus:ring-[var(--b-teinte)]";

function Bloc({ titre, children, ouvert = true }: { titre: string; children: ReactNode; ouvert?: boolean }) {
  return (
    <details open={ouvert} className="group rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <summary className="cursor-pointer select-none rounded-2xl px-5 py-3.5 text-[15px] font-semibold text-neutral-900 marker:text-[var(--b-primaire)] group-open:border-b group-open:border-neutral-100">
        {titre}
      </summary>
      <div className="space-y-3 px-5 pb-5 pt-4">{children}</div>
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

const modeles: Omit<RubriqueEditee, "id">[] = [
  { libelle: "Prime", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Heures supplémentaires", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Avantage en nature (logement)", montant: 0, soumisCnps: true, soumisImpot: true },
  { libelle: "Indemnité de transport", montant: 0, soumisCnps: false, soumisImpot: false },
];

export function Editeur({ etat, maj }: { etat: EtatApp; maj: Maj }) {
  const s = etat.salaries.find((x) => x.id === etat.selection) ?? etat.salaries[0];

  const majEmployeur = (p: Partial<InfosEmployeur>) => maj((e) => ({ ...e, employeur: { ...e.employeur, ...p } }));
  const majSalarie = (f: (s: Salarie) => Salarie) =>
    maj((e) => ({ ...e, salaries: e.salaries.map((x) => (x.id === s.id ? f(x) : x)) }));
  const majRubrique = (id: string, p: Partial<RubriqueEditee>) =>
    majSalarie((x) => ({ ...x, rubriques: x.rubriques.map((r) => (r.id === id ? { ...r, ...p } : r)) }));
  const majCumul = (k: keyof Cumuls, v: number) =>
    majSalarie((x) => ({ ...x, cumulsPrecedents: { ...x.cumulsPrecedents, [k]: v } }));

  return (
    <div className="space-y-4">
      <Bloc titre="Période">
        <div className="grid grid-cols-2 gap-3">
          <Texte label="Mois payé" type="month" valeur={etat.periode.mois} onChange={(v) => maj((e) => ({ ...e, periode: { ...e.periode, mois: v } }))} />
          <Texte label="Date de paiement" type="date" valeur={etat.periode.datePaiement} onChange={(v) => maj((e) => ({ ...e, periode: { ...e.periode, datePaiement: v } }))} />
        </div>
      </Bloc>

      <Bloc titre="Employeur" ouvert={false}>
        <Texte label="Raison sociale" valeur={etat.employeur.raisonSociale} onChange={(v) => majEmployeur({ raisonSociale: v })} />
        <Texte label="Adresse" valeur={etat.employeur.adresse} onChange={(v) => majEmployeur({ adresse: v })} />
        <div className="grid grid-cols-2 gap-3">
          <Texte label="NIU" valeur={etat.employeur.niu} onChange={(v) => majEmployeur({ niu: v })} />
          <Texte label="N° employeur CNPS" valeur={etat.employeur.numeroCnps} onChange={(v) => majEmployeur({ numeroCnps: v })} />
          <Texte label="Activité / convention" valeur={etat.employeur.activite} onChange={(v) => majEmployeur({ activite: v })} />
          <Texte label="Effectif" valeur={etat.employeur.effectif} onChange={(v) => majEmployeur({ effectif: v })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs text-neutral-600">
            Taux accidents du travail
            <select className={`${champ} mt-1`} value={etat.employeur.tauxAccidentsTravail} onChange={(e) => majEmployeur({ tauxAccidentsTravail: Number(e.target.value) })}>
              <option value={0.0175}>1,75 % (risque faible)</option>
              <option value={0.025}>2,5 % (risque moyen)</option>
              <option value={0.05}>5 % (risque élevé)</option>
            </select>
          </label>
          <label className="block text-xs text-neutral-600">
            Régime
            <select
              className={`${champ} mt-1`}
              value={etat.employeur.regimePrestationsFamiliales}
              onChange={(e) => {
                const v = e.target.value as InfosEmployeur["regimePrestationsFamiliales"];
                majEmployeur({ regimePrestationsFamiliales: v, secteurSmig: v === "agricole" ? "agricole" : "general" });
              }}
            >
              <option value="general">Général</option>
              <option value="agricole">Agricole</option>
              <option value="enseignementPrive">Enseignement privé</option>
            </select>
          </label>
        </div>
      </Bloc>

      <Bloc titre={`Salarié : ${s.nom}`}>
        <Texte label="Nom et prénoms" valeur={s.nom} onChange={(v) => majSalarie((x) => ({ ...x, nom: v }))} />
        <div className="grid grid-cols-2 gap-3">
          <Texte label="Matricule" valeur={s.matricule} onChange={(v) => majSalarie((x) => ({ ...x, matricule: v }))} />
          <Texte label="N° CNPS" valeur={s.numeroCnps} onChange={(v) => majSalarie((x) => ({ ...x, numeroCnps: v }))} />
          <Texte label="Emploi" valeur={s.emploi} onChange={(v) => majSalarie((x) => ({ ...x, emploi: v }))} />
          <Texte label="Catégorie / échelon" valeur={s.categorie} onChange={(v) => majSalarie((x) => ({ ...x, categorie: v }))} />
          <Texte label="Date d'embauche" type="date" valeur={s.dateEmbauche} onChange={(v) => majSalarie((x) => ({ ...x, dateEmbauche: v }))} />
          <Texte label="Situation de famille" valeur={s.situationFamille} onChange={(v) => majSalarie((x) => ({ ...x, situationFamille: v }))} />
        </div>
        <Texte label="Mode de paiement" valeur={s.modePaiement} onChange={(v) => majSalarie((x) => ({ ...x, modePaiement: v }))} />
      </Bloc>

      <Bloc titre="Éléments de rémunération">
        {s.rubriques.map((r) => (
          <div key={r.id} className="rounded-xl border border-neutral-100 bg-neutral-50 p-2.5">
            <div className="flex gap-2">
              <input className={champ} value={r.libelle} onChange={(e) => majRubrique(r.id, { libelle: e.target.value })} aria-label="Libellé" />
              <input
                type="number"
                min={0}
                className={`${champ} w-32 text-right`}
                value={r.montant}
                onChange={(e) => majRubrique(r.id, { montant: Math.max(0, Number(e.target.value) || 0) })}
                aria-label="Montant"
              />
              <button
                type="button"
                className="rounded-md px-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
                onClick={() => majSalarie((x) => ({ ...x, rubriques: x.rubriques.filter((y) => y.id !== r.id) }))}
                aria-label="Supprimer"
              >
                ✕
              </button>
            </div>
            <div className="mt-1.5 flex gap-4 text-xs text-neutral-600">
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={r.soumisCnps} onChange={(e) => majRubrique(r.id, { soumisCnps: e.target.checked })} /> Soumis CNPS</label>
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={r.soumisImpot} onChange={(e) => majRubrique(r.id, { soumisImpot: e.target.checked })} /> Soumis impôt</label>
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[var(--b-primaire)]" checked={!!r.salaireBase} onChange={(e) => majRubrique(r.id, { salaireBase: e.target.checked })} /> Salaire de base</label>
            </div>
          </div>
        ))}
        <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Ajouter une rubrique</p>
        <div className="flex flex-wrap gap-2">
          {modeles.map((m) => (
            <button
              key={m.libelle}
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-800 hover:border-[var(--b-primaire)] hover:bg-[var(--b-teinte)]"
              onClick={() => majSalarie((x) => ({ ...x, rubriques: [...x.rubriques, { ...m, id: nouvelId() }] }))}
              title={m.soumisImpot ? "Soumis CNPS et impôt" : "Non soumis"}
            >
              {m.libelle}
              <span className={`h-1.5 w-1.5 rounded-full ${m.soumisImpot ? "bg-emerald-500" : "bg-neutral-300"}`} />
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre="Retenues diverses (avances, acomptes)" ouvert={s.retenuesDiverses.length > 0}>
        {s.retenuesDiverses.map((d) => (
          <div key={d.id} className="flex gap-2">
            <input
              className={champ}
              value={d.libelle}
              onChange={(e) => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.map((y) => (y.id === d.id ? { ...y, libelle: e.target.value } : y)) }))}
              aria-label="Libellé"
            />
            <input
              type="number"
              min={0}
              className={`${champ} w-32 text-right`}
              value={d.montant}
              onChange={(e) => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.map((y) => (y.id === d.id ? { ...y, montant: Math.max(0, Number(e.target.value) || 0) } : y)) }))}
              aria-label="Montant"
            />
            <button
              type="button"
              className="rounded-md px-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
              onClick={() => majSalarie((x) => ({ ...x, retenuesDiverses: x.retenuesDiverses.filter((y) => y.id !== d.id) }))}
              aria-label="Supprimer"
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
          + Retenue
        </button>
      </Bloc>

      <Bloc titre="Cumuls antérieurs de l'année (facultatif)" ouvert={false}>
        <p className="text-xs text-neutral-500">Totaux de janvier au mois précédent. Ils s&apos;ajoutent à ce mois dans les cumuls du bulletin.</p>
        <div className="grid grid-cols-2 gap-3">
          <Nombre label="Brut" valeur={s.cumulsPrecedents.brut} onChange={(v) => majCumul("brut", v)} />
          <Nombre label="Imposable" valeur={s.cumulsPrecedents.imposable} onChange={(v) => majCumul("imposable", v)} />
          <Nombre label="IRPP" valeur={s.cumulsPrecedents.irpp} onChange={(v) => majCumul("irpp", v)} />
          <Nombre label="CNPS salarié" valeur={s.cumulsPrecedents.cnpsSalarie} onChange={(v) => majCumul("cnpsSalarie", v)} />
          <Nombre label="Net" valeur={s.cumulsPrecedents.net} onChange={(v) => majCumul("net", v)} />
        </div>
      </Bloc>
    </div>
  );
}
