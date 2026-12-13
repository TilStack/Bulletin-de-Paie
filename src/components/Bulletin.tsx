"use client";

import type { ReactNode } from "react";
import type { ResultatCalcul } from "@/lib/paie";
import type { InfosEmployeur, Periode, Salarie } from "@/lib/etat";
import { dateFr, fcfa, libelleMois, pourcent } from "@/lib/format";
import { variablesTheme, type Theme } from "@/lib/theme";

/** Texte retouchable à la main dans l'aperçu, juste avant l'impression. */
function E({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span contentEditable suppressContentEditableWarning spellCheck={false} className={`editable ${className}`}>
      {children}
    </span>
  );
}

function Champ({ label, valeur }: { label: string; valeur: string }) {
  return (
    <div className="flex gap-2 text-[11px] leading-[17px]">
      <span className="w-28 shrink-0 text-[var(--b-doux)]">{label}</span>
      <E className="font-medium">{valeur || " "}</E>
    </div>
  );
}

interface Props {
  employeur: InfosEmployeur;
  periode: Periode;
  salarie: Salarie;
  resultat: ResultatCalcul;
  theme: Theme;
}

export function Bulletin({ employeur, periode, salarie, resultat: r, theme }: Props) {
  return (
    <article style={variablesTheme(theme)} className="bulletin mx-auto w-[210mm] min-h-[297mm] bg-white p-[12mm] text-[12px] text-slate-900 shadow-xl print:shadow-none">
      <header className="flex items-stretch justify-between overflow-hidden rounded-xl">
        <div className="flex-1 bg-[var(--b-primaire)] px-5 py-4 text-[var(--b-sur-primaire)]">
          <E className="block text-lg font-bold tracking-wide">BULLETIN DE PAIE</E>
          <E className="block text-sm opacity-85">Période : {libelleMois(periode.mois)}</E>
        </div>
        <div className="flex w-44 flex-col justify-center bg-[var(--b-accent)] px-4 py-3 text-[var(--b-sur-accent)]">
          <span className="text-[10px] uppercase tracking-wider">Date de paiement</span>
          <E className="font-semibold">{dateFr(periode.datePaiement) || " "}</E>
        </div>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--b-ligne)] p-3">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Employeur</h3>
          <E className="block text-sm font-semibold">{employeur.raisonSociale}</E>
          <Champ label="Adresse" valeur={employeur.adresse} />
          <Champ label="NIU" valeur={employeur.niu} />
          <Champ label="N° CNPS" valeur={employeur.numeroCnps} />
          <Champ label="Activité" valeur={employeur.activite} />
          <Champ label="Effectif" valeur={employeur.effectif} />
        </div>
        <div className="rounded-xl border border-[var(--b-ligne)] p-3">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Salarié</h3>
          <E className="block text-sm font-semibold">{salarie.nom}</E>
          <Champ label="Matricule" valeur={salarie.matricule} />
          <Champ label="N° CNPS" valeur={salarie.numeroCnps} />
          <Champ label="Emploi" valeur={salarie.emploi} />
          <Champ label="Catégorie" valeur={salarie.categorie} />
          <Champ label="Date d'embauche" valeur={dateFr(salarie.dateEmbauche)} />
          <Champ label="Situation" valeur={salarie.situationFamille} />
          <Champ label="Paiement" valeur={salarie.modePaiement} />
        </div>
      </section>

      <table className="table-paie mt-4">
        <thead>
          <tr>
            <th className="w-1/2">Éléments de rémunération</th>
            <th>CNPS</th>
            <th>Impôt</th>
            <th className="text-right">Montant</th>
          </tr>
        </thead>
        <tbody>
          {salarie.rubriques.map((rb) => (
            <tr key={rb.id}>
              <td><E>{rb.libelle}</E></td>
              <td>{rb.soumisCnps ? "Oui" : "Non"}</td>
              <td>{rb.soumisImpot ? "Oui" : "Non"}</td>
              <td className="text-right"><E>{fcfa(rb.montant)}</E></td>
            </tr>
          ))}
          <tr className="ligne-total">
            <td colSpan={3}>Salaire brut</td>
            <td className="text-right"><E>{fcfa(r.brutTotal)}</E></td>
          </tr>
        </tbody>
      </table>

      <table className="table-paie mt-3">
        <thead>
          <tr>
            <th className="w-1/2">Retenues salariales</th>
            <th className="text-right">Base</th>
            <th className="text-right">Taux</th>
            <th className="text-right">Montant</th>
          </tr>
        </thead>
        <tbody>
          {r.retenues.map((l, i) => (
            <tr key={`${l.code}-${i}`}>
              <td><E>{l.libelle}</E></td>
              <td className="text-right"><E>{fcfa(l.base)}</E></td>
              <td className="text-right"><E>{l.taux === undefined ? (l.code === "RAV" || l.code === "TDL" ? "Barème" : "") : pourcent(l.taux)}</E></td>
              <td className="text-right"><E>{fcfa(l.montant)}</E></td>
            </tr>
          ))}
          <tr className="ligne-total">
            <td colSpan={3}>Total des retenues</td>
            <td className="text-right"><E>{fcfa(r.totalRetenues)}</E></td>
          </tr>
        </tbody>
      </table>

      <div className="mt-3 flex items-center justify-between rounded-md bg-[var(--b-accent)] px-4 py-3 text-[var(--b-sur-accent)]">
        <span className="text-sm font-bold uppercase tracking-wider">Net à payer</span>
        <E className="text-2xl font-extrabold">{fcfa(r.netAPayer)} FCFA</E>
      </div>

      <table className="table-paie table-compacte mt-3">
        <thead>
          <tr>
            <th className="w-1/2">Charges patronales (pour information)</th>
            <th className="text-right">Base</th>
            <th className="text-right">Taux</th>
            <th className="text-right">Montant</th>
          </tr>
        </thead>
        <tbody>
          {r.chargesPatronales.map((l) => (
            <tr key={l.code}>
              <td><E>{l.libelle}</E></td>
              <td className="text-right"><E>{fcfa(l.base)}</E></td>
              <td className="text-right"><E>{pourcent(l.taux)}</E></td>
              <td className="text-right"><E>{fcfa(l.montant)}</E></td>
            </tr>
          ))}
          <tr className="ligne-total">
            <td colSpan={3}>Coût total employeur</td>
            <td className="text-right"><E>{fcfa(r.coutEmployeur)}</E></td>
          </tr>
        </tbody>
      </table>

      <table className="table-paie table-compacte mt-3">
        <thead>
          <tr>
            <th>Cumuls annuels</th>
            <th className="text-right">Brut</th>
            <th className="text-right">Imposable</th>
            <th className="text-right">IRPP</th>
            <th className="text-right">CNPS salarié</th>
            <th className="text-right">Net</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>À fin {libelleMois(periode.mois)}</td>
            <td className="text-right"><E>{fcfa(r.cumuls.brut)}</E></td>
            <td className="text-right"><E>{fcfa(r.cumuls.imposable)}</E></td>
            <td className="text-right"><E>{fcfa(r.cumuls.irpp)}</E></td>
            <td className="text-right"><E>{fcfa(r.cumuls.cnpsSalarie)}</E></td>
            <td className="text-right"><E>{fcfa(r.cumuls.net)}</E></td>
          </tr>
        </tbody>
      </table>

      <footer className="mt-5 grid grid-cols-2 gap-8 text-[11px]">
        <div>
          <p className="text-[var(--b-doux)]">Signature de l&apos;employeur</p>
          <div className="mt-8 border-t border-[var(--b-ligne)]" />
        </div>
        <div>
          <p className="text-[var(--b-doux)]">Signature du salarié</p>
          <div className="mt-8 border-t border-[var(--b-ligne)]" />
        </div>
      </footer>
      <p className="mt-3 text-center text-[9px] text-slate-400">
        <E>Conservez ce bulletin sans limitation de durée.</E>
      </p>
    </article>
  );
}
