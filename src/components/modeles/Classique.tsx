"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

export function Classique({ employeur, periode, salarie, resultat: r, theme, simulation }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="p-[10mm_12mm]">
      <header className="flex items-stretch justify-between overflow-hidden rounded-xl">
        <div className="flex-1 bg-[var(--b-primaire)] px-5 py-4 text-[var(--b-sur-primaire)]">
          <E fige={simulation} className="block text-lg font-bold tracking-wide">{titreDocument(simulation)}</E>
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
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div className="rounded-xl border border-[var(--b-ligne)] p-3">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Salarié</h3>
          <E className="block text-sm font-semibold">{salarie.nom}</E>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>
      </section>

      <TableGains salarie={salarie} resultat={r} className="mt-4" />
      <TableRetenues resultat={r} className="mt-3" />

      <div className="mt-3 flex items-center justify-between rounded-xl bg-[var(--b-accent)] px-5 py-3 text-[var(--b-sur-accent)]">
        <span className="text-sm font-bold uppercase tracking-wider">Net à payer</span>
        <E className="text-2xl font-extrabold">{fcfa(r.netAPayer)} <Devise /></E>
      </div>

      <TableCharges resultat={r} className="mt-3" />
      <TableCumuls resultat={r} periode={periode} className="mt-3" />
      <Signatures className="mt-5" />
      <MentionPied simulation={simulation} />
    </Feuille>
  );
}
