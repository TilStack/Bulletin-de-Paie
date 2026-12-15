"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

/** Premium : logo de l'entreprise, en-tête centré et filets doubles. */
export function Prestige({ employeur, periode, salarie, resultat: r, theme, simulation, logo }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-prestige p-[10mm_14mm]">
      <div className="h-1.5 rounded-full bg-[linear-gradient(90deg,var(--b-primaire),var(--b-accent))]" />
      <header className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-3">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="max-h-14 max-w-[40mm] object-contain" />
          ) : (
            <span className="font-display grid h-12 w-12 place-items-center rounded-full bg-[var(--b-primaire)] text-lg font-bold text-[var(--b-sur-primaire)]">
              {employeur.raisonSociale.trim().charAt(0).toUpperCase() || "•"}
            </span>
          )}
        </div>
        <div className="text-center">
          <E fige={simulation} className="font-display block text-[22px] font-semibold tracking-[0.12em] text-[var(--b-fonce)]">{titreDocument(simulation)}</E>
          <E className="mt-0.5 block text-[12px] uppercase tracking-[0.2em] text-[var(--b-doux)]">{libelleMois(periode.mois)}</E>
        </div>
        <div className="text-right text-[11px] text-[var(--b-doux)]">
          Payé le
          <E className="block text-sm font-semibold text-neutral-900">{dateFr(periode.datePaiement) || " "}</E>
        </div>
      </header>
      <div className="mt-4 border-y-[3px] border-double border-[var(--b-primaire)]" />

      <section className="mt-4 grid grid-cols-2 gap-6">
        <div className="border-l-4 border-[var(--b-accent)] pl-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--b-primaire)]">Employeur</p>
          <E className="block text-sm font-semibold">{employeur.raisonSociale}</E>
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div className="border-l-4 border-[var(--b-accent)] pl-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--b-primaire)]">Salarié</p>
          <E className="block text-sm font-semibold">{salarie.nom}</E>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>
      </section>

      <TableGains salarie={salarie} resultat={r} className="mt-4" />
      <TableRetenues resultat={r} className="mt-3" />

      <div className="mt-3 grid grid-cols-3 overflow-hidden rounded-xl border border-[var(--b-ligne)] text-center">
        <div className="px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-[var(--b-doux)]">Brut</p>
          <E className="font-semibold">{fcfa(r.brutTotal)}</E>
        </div>
        <div className="border-x border-[var(--b-ligne)] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-[var(--b-doux)]">Retenues</p>
          <E className="font-semibold">{fcfa(r.totalRetenues)}</E>
        </div>
        <div className="bg-[var(--b-primaire)] px-3 py-2 text-[var(--b-sur-primaire)]">
          <p className="text-[10px] uppercase tracking-wider opacity-80">Net à payer</p>
          <E className="font-display text-lg font-bold">{fcfa(r.netAPayer)} <Devise /></E>
        </div>
      </div>

      <TableCharges resultat={r} className="mt-3" />
      <TableCumuls resultat={r} periode={periode} className="mt-3" />
      <Signatures className="mt-5" />
      <MentionPied simulation={simulation} />
    </Feuille>
  );
}
