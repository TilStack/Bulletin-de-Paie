"use client";

import type React from "react";
import { Devise } from "./contexte";
import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";

/** Premium : colonne latérale colorée avec l'identité, contenu à droite. */
export function Moderne({ employeur, periode, salarie, resultat: r, theme, simulation, logo }: ModeleProps) {
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-moderne flex">
      <aside
        style={{ "--b-doux": "color-mix(in srgb, var(--b-sur-primaire) 70%, transparent)" } as React.CSSProperties}
        className="flex w-[64mm] shrink-0 flex-col bg-[var(--b-primaire)] p-[8mm] text-[var(--b-sur-primaire)]"
      >
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="mb-4 max-h-14 max-w-full self-start rounded-md bg-white/90 object-contain p-1" />
        )}
        <E fige={simulation} className="font-display block text-xl font-semibold leading-tight">{titreDocument(simulation)}</E>
        <E className="mt-1 block text-sm opacity-80">{libelleMois(periode.mois)}</E>

        <div className="champs-empiles mt-6">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] opacity-70">Employeur</p>
          <E className="block text-sm font-semibold">{employeur.raisonSociale}</E>
          <ChampsEmployeur employeur={employeur} simulation={simulation} />
        </div>
        <div className="champs-empiles mt-6">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] opacity-70">Salarié</p>
          <E className="block text-sm font-semibold">{salarie.nom}</E>
          <ChampsSalarie salarie={salarie} simulation={simulation} />
        </div>

        <div className="mt-auto rounded-2xl bg-[var(--b-accent)] p-4 text-[var(--b-sur-accent)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em]">Net à payer</p>
          <E className="font-display mt-1 block text-[22px] font-bold leading-tight">{fcfa(r.netAPayer)}</E>
          <span className="text-[11px]"><Devise /> · payé le <E>{dateFr(periode.datePaiement) || "…"}</E></span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col p-[8mm]">
        <TableGains salarie={salarie} resultat={r} />
        <TableRetenues resultat={r} className="mt-4" />
        <TableCharges resultat={r} className="mt-4" />
        <TableCumuls resultat={r} periode={periode} className="mt-4" />
        <Signatures className="mt-auto pt-6" />
        <MentionPied simulation={simulation} />
      </div>
    </Feuille>
  );
}
