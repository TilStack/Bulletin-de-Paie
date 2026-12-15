"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

/** Premium : le net en vedette dans l'en-tête, typographie éditoriale, filets fins. */
export function Elegance({ employeur, periode, salarie, resultat: r, theme, simulation, logo }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-elegance p-[11mm_14mm]">
      <header className="grid grid-cols-[1fr_auto] items-stretch gap-6">
        <div>
          <div className="flex items-center gap-3">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="max-h-11 max-w-[34mm] object-contain" />
            ) : (
              <span className="h-8 w-1.5 rounded-full bg-[var(--b-accent)]" />
            )}
            <E className="font-display text-[15px] font-semibold text-[var(--b-fonce)]">{employeur.raisonSociale}</E>
          </div>
          <E fige={simulation} className="font-display mt-3 block text-[28px] font-light leading-none tracking-tight text-neutral-900">{titreDocument(simulation).toLowerCase().replace(/^./, (c) => c.toUpperCase())}</E>
          <E className="mt-1 block text-[12px] text-[var(--b-doux)]">{libelleMois(periode.mois)} · payé le {dateFr(periode.datePaiement) || "—"}</E>
        </div>
        <div className="flex min-w-[58mm] flex-col justify-between rounded-2xl bg-[var(--b-primaire)] p-4 text-[var(--b-sur-primaire)]">
          <span className="text-[10px] uppercase tracking-[0.2em] opacity-75">Net à payer</span>
          <E className="font-display text-[26px] font-bold leading-tight">{fcfa(r.netAPayer)}</E>
          <span className="flex items-center justify-between text-[10px] opacity-80">
            <span><Devise /></span>
            <span className="h-1 w-10 rounded-full bg-[var(--b-accent)]" />
          </span>
        </div>
      </header>

      <div className="mt-5 h-px bg-[var(--b-ligne)]" />
      <section className="mt-3 grid grid-cols-2 gap-8">
        <div>
          <p className="font-display text-[11px] font-semibold italic text-[var(--b-primaire)]">Employeur</p>
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div>
          <p className="font-display text-[11px] font-semibold italic text-[var(--b-primaire)]">Salarié · <E>{salarie.nom}</E></p>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>
      </section>
      <div className="mt-3 h-px bg-[var(--b-ligne)]" />

      <TableGains salarie={salarie} resultat={r} className="mt-3" />
      <TableRetenues resultat={r} className="mt-3" />
      <TableCharges resultat={r} className="mt-3" />
      <TableCumuls resultat={r} periode={periode} className="mt-3" />
      <Signatures className="mt-5" />
      <MentionPied simulation={simulation} />
    </Feuille>
  );
}
