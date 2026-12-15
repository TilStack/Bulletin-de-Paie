"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise, useBulletin } from "./contexte";

/** Gratuit : grille entièrement encadrée, façon formulaire officiel. */
export function Administratif({ employeur, periode, salarie, resultat: r, theme, simulation }: ModeleProps) {
  const { pays } = useBulletin();
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-admin p-[10mm_12mm]">
      <header className="grid grid-cols-[1fr_1.2fr_1fr] border-2 border-neutral-900">
        <div className="border-r border-neutral-900 p-2 text-[11px]">
          <E className="block font-bold uppercase">{employeur.raisonSociale}</E>
          <E className="block text-neutral-600">{employeur.adresse}</E>
        </div>
        <div className="flex flex-col items-center justify-center bg-[var(--b-teinte)] p-2 text-center">
          <E fige={simulation} className="block text-[17px] font-black tracking-[0.08em] text-[var(--b-fonce)]">{titreDocument(simulation)}</E>
          {pays === "CM" && <span className="text-[10px] uppercase tracking-wider text-neutral-600">République du Cameroun</span>}
        </div>
        <div className="border-l border-neutral-900 text-[11px]">
          <div className="border-b border-neutral-900 p-2">
            <span className="block text-[9px] uppercase text-neutral-600">Période</span>
            <E className="font-bold">{libelleMois(periode.mois)}</E>
          </div>
          <div className="p-2">
            <span className="block text-[9px] uppercase text-neutral-600">Date de paiement</span>
            <E className="font-bold">{dateFr(periode.datePaiement) || " "}</E>
          </div>
        </div>
      </header>

      <section className="mt-3 grid grid-cols-2 border-2 border-neutral-900">
        <div className="border-r border-neutral-900">
          <p className="border-b border-neutral-900 bg-neutral-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Employeur</p>
          <div className="p-2"><ChampsEmployeur employeur={employeur} simulation={simulation} /></div>
        </div>
        <div>
          <p className="border-b border-neutral-900 bg-neutral-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Salarié</p>
          <div className="p-2">
            <E className="block text-[12px] font-bold uppercase">{salarie.nom}</E>
            <ChampsSalarie salarie={salarie} simulation={simulation} />
          </div>
        </div>
      </section>

      <TableGains salarie={salarie} resultat={r} className="mt-3" />
      <TableRetenues resultat={r} className="mt-2" />

      <div className="mt-2 flex border-2 border-neutral-900">
        <span className="flex-1 bg-[var(--b-accent)] px-3 py-2 text-sm font-black uppercase tracking-wider text-[var(--b-sur-accent)]">Net à payer</span>
        <E className="border-l-2 border-neutral-900 px-4 py-2 text-xl font-black">{fcfa(r.netAPayer)} <Devise /></E>
      </div>

      <TableCharges resultat={r} className="mt-2" />
      <TableCumuls resultat={r} periode={periode} className="mt-2" />
      <Signatures className="mt-4" />
      <MentionPied simulation={simulation} />
    </Feuille>
  );
}
