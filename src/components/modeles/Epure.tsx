"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

/** Modèle sobre : peu d'aplats, idéal pour les imprimantes de bureau. */
export function Epure({ employeur, periode, salarie, resultat: r, theme, simulation }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-epure p-[12mm_14mm]">
      <header className="flex items-end justify-between border-b-2 border-[var(--b-primaire)] pb-3">
        <div>
          <E fige={simulation} className="font-display block text-[26px] font-semibold leading-none tracking-tight text-neutral-900">
            {simulation ? "Simulation de salaire" : "Bulletin de paie"}
          </E>
          <E className="mt-1 block text-sm text-[var(--b-primaire)]">{libelleMois(periode.mois)}</E>
        </div>
        <div className="text-right text-[11px] text-neutral-500">
          <span className="block">Payé le</span>
          <E className="font-semibold text-neutral-900">{dateFr(periode.datePaiement) || " "}</E>
        </div>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-8">
        <div>
          <E className="block text-sm font-semibold">{employeur.raisonSociale}</E>
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div>
          <E className="block text-sm font-semibold">{salarie.nom}</E>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>
      </section>

      <TableGains salarie={salarie} resultat={r} className="mt-5" />
      <TableRetenues resultat={r} className="mt-3" />

      <div className="mt-4 flex items-baseline justify-between border-y border-neutral-900 py-2">
        <span className="text-sm font-semibold uppercase tracking-wider text-neutral-900">Net à payer</span>
        <E className="font-display text-2xl font-semibold text-[var(--b-primaire)]">{fcfa(r.netAPayer)} <Devise /></E>
      </div>

      <TableCharges resultat={r} className="mt-4" />
      <TableCumuls resultat={r} periode={periode} className="mt-3" />
      <Signatures className="mt-6" />
      <MentionPied simulation={simulation} />
    </Feuille>
  );
}
