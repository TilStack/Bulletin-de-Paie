"use client";

import type { CSSProperties, ReactNode } from "react";
import type { ResultatCalcul } from "@/lib/paie";
import type { InfosEmployeur, Periode, Salarie } from "@/lib/etat";
import { dateFr, fcfa, libelleMois, pourcent } from "@/lib/format";
import { variablesTheme, type Theme } from "@/lib/theme";
import { useBulletin } from "./contexte";

export interface ModeleProps {
  employeur: InfosEmployeur;
  periode: Periode;
  salarie: Salarie;
  resultat: ResultatCalcul;
  theme: Theme;
  /** Logo de l'employeur en data URL (modèles qui l'affichent). */
  logo?: string;
  /** Mode simulation : filigrane, pas d'identifiants officiels, mention « sans valeur ». */
  simulation: boolean;
}

/** Texte retouchable à la main dans l'aperçu, juste avant l'impression. */
export function E({ children, className = "", fige = false }: { children: ReactNode; className?: string; fige?: boolean }) {
  if (fige) return <span className={className}>{children}</span>;
  return (
    <span contentEditable suppressContentEditableWarning spellCheck={false} className={`editable ${className}`}>
      {children}
    </span>
  );
}

export function Champ({ label, valeur, className = "" }: { label: string; valeur: string; className?: string }) {
  return (
    <div className={`flex gap-2 text-[11px] leading-[17px] ${className}`}>
      <span className="w-28 shrink-0 text-[var(--b-doux)]">{label}</span>
      <E className="font-medium">{valeur || " "}</E>
    </div>
  );
}

export const titreDocument = (simulation: boolean) => (simulation ? "SIMULATION DE SALAIRE" : "BULLETIN DE PAIE");

/** Champs employeur ; les identifiants officiels sont retirés en simulation. */
export function ChampsEmployeur({ employeur, simulation }: { employeur: InfosEmployeur; simulation: boolean }) {
  const { libelles: l } = useBulletin();
  return (
    <>
      <Champ label="Adresse" valeur={employeur.adresse} />
      {!simulation && <Champ label={l.idFiscal} valeur={employeur.niu} />}
      {!simulation && <Champ label={l.idSocial} valeur={employeur.numeroCnps} />}
      <Champ label="Activité" valeur={employeur.activite} />
      <Champ label="Effectif" valeur={employeur.effectif} />
    </>
  );
}

export function ChampsSalarie({ salarie, simulation }: { salarie: Salarie; simulation: boolean }) {
  const { libelles: l } = useBulletin();
  return (
    <>
      <Champ label="Matricule" valeur={salarie.matricule} />
      {!simulation && <Champ label={l.idSocial} valeur={salarie.numeroCnps} />}
      <Champ label="Emploi" valeur={salarie.emploi} />
      <Champ label="Catégorie" valeur={salarie.categorie} />
      <Champ label="Date d'embauche" valeur={dateFr(salarie.dateEmbauche)} />
      <Champ label="Situation" valeur={salarie.situationFamille} />
      <Champ label="Paiement" valeur={salarie.modePaiement} />
    </>
  );
}

export function TableGains({ salarie, resultat: r, className = "" }: { salarie: Salarie; resultat: ResultatCalcul; className?: string }) {
  const { libelles: l } = useBulletin();
  return (
    <table className={`table-paie ${className}`}>
      <thead>
        <tr>
          <th className="w-1/2">Éléments de rémunération</th>
          <th>{l.colonneCotisable}</th>
          <th>{l.colonneImposable}</th>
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
  );
}

export function TableRetenues({ resultat: r, className = "" }: { resultat: ResultatCalcul; className?: string }) {
  return (
    <table className={`table-paie ${className}`}>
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
  );
}

export function TableCharges({ resultat: r, className = "" }: { resultat: ResultatCalcul; className?: string }) {
  return (
    <table className={`table-paie table-compacte ${className}`}>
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
  );
}

export function TableCumuls({ resultat: r, periode, className = "" }: { resultat: ResultatCalcul; periode: Periode; className?: string }) {
  const { libelles: l } = useBulletin();
  return (
    <table className={`table-paie table-compacte ${className}`}>
      <thead>
        <tr>
          <th>Cumuls annuels</th>
          <th className="text-right">Brut</th>
          <th className="text-right">Imposable</th>
          <th className="text-right">{l.cumulImpots}</th>
          <th className="text-right">{l.cumulCotisations}</th>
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
  );
}

export function Signatures({ className = "" }: { className?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-8 text-[11px] ${className}`}>
      {["Signature de l'employeur", "Signature du salarié"].map((s) => (
        <div key={s}>
          <p className="text-[var(--b-doux)]">{s}</p>
          <div className="mt-8 border-t border-[var(--b-ligne)]" />
        </div>
      ))}
    </div>
  );
}

/** Filigrane de simulation : non retouchable, répété sur toute la page, imprimé. */
export function Filigrane() {
  return (
    <div aria-hidden className="filigrane pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="absolute -inset-1/4 flex rotate-[-30deg] flex-wrap content-center justify-center gap-x-16 gap-y-24">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="whitespace-nowrap text-2xl font-black tracking-widest text-red-600/15">
            SIMULATION · SANS VALEUR
          </span>
        ))}
      </div>
    </div>
  );
}

export function MentionPied({ simulation }: { simulation: boolean }) {
  return simulation ? (
    <p className="mt-3 text-center text-[10px] font-semibold text-red-700">
      Document de simulation sans valeur juridique, comptable ni administrative. Il ne peut pas être présenté comme un bulletin de paie.
    </p>
  ) : (
    <p className="mt-3 text-center text-[9px] text-slate-400">
      <E>Conservez ce bulletin sans limitation de durée.</E>
    </p>
  );
}

/** Feuille A4 commune à tous les modèles. */
export function Feuille({ theme, simulation, children, className = "", style }: { theme: Theme; simulation: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <article
      style={{ ...variablesTheme(theme), ...style }}
      className={`bulletin relative mx-auto w-[210mm] min-h-[297mm] overflow-hidden bg-white text-[12px] text-slate-900 shadow-xl print:shadow-none ${className}`}
    >
      {simulation && <Filigrane />}
      {children}
    </article>
  );
}

export { dateFr, fcfa, libelleMois };
