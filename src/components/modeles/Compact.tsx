"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

/** Gratuit : rémunération et retenues côte à côte, tient large sur une page. */
export function Compact({ employeur, periode, salarie, resultat: r, theme, simulation }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-compact p-[10mm_11mm]">
      <header className="flex items-end justify-between border-b-4 border-[var(--b-primaire)] pb-2">
        <div>
          <E fige={simulation} className="font-display block text-[20px] font-bold leading-none text-[var(--b-fonce)]">{titreDocument(simulation)}</E>
          <E className="mt-1 block text-[11px] text-[var(--b-doux)]">{employeur.raisonSociale}</E>
        </div>
        <div className="flex gap-2 text-right text-[11px]">
          <span className="rounded-md bg-[var(--b-teinte)] px-2 py-1">
            <span className="block text-[9px] uppercase tracking-wider text-[var(--b-doux)]">Période</span>
            <E className="font-semibold">{libelleMois(periode.mois)}</E>
          </span>
          <span className="rounded-md bg-[var(--b-teinte)] px-2 py-1">
            <span className="block text-[9px] uppercase tracking-wider text-[var(--b-doux)]">Payé le</span>
            <E className="font-semibold">{dateFr(periode.datePaiement) || " "}</E>
          </span>
        </div>
      </header>

      <section className="mt-3 grid grid-cols-2 divide-x divide-[var(--b-ligne)] rounded-lg border border-[var(--b-ligne)]">
        <div className="p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Employeur</p>
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div className="p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Salarié · <E>{salarie.nom}</E></p>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>
      </section>

      <section className="mt-3 grid grid-cols-2 items-start gap-3">
        <TableGains salarie={salarie} resultat={r} className="table-compacte" />
        <TableRetenues resultat={r} className="table-compacte" />
      </section>

      <div className="mt-3 grid grid-cols-[1fr_1fr_1.4fr] items-stretch gap-2 text-center">
        <div className="rounded-lg border border-[var(--b-ligne)] px-2 py-1.5">
          <p className="text-[9px] uppercase tracking-wider text-[var(--b-doux)]">Brut</p>
          <E className="font-semibold">{fcfa(r.brutTotal)}</E>
        </div>
        <div className="rounded-lg border border-[var(--b-ligne)] px-2 py-1.5">
          <p className="text-[9px] uppercase tracking-wider text-[var(--b-doux)]">Retenues</p>
          <E className="font-semibold">− {fcfa(r.totalRetenues)}</E>
        </div>
        <div className="rounded-lg bg-[var(--b-primaire)] px-2 py-1.5 text-[var(--b-sur-primaire)]">
          <p className="text-[9px] uppercase tracking-wider opacity-80">Net à payer</p>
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
