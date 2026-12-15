"use client";

import { ChampsEmployeur, ChampsSalarie, E, Feuille, MentionPied, Signatures, TableCharges, TableCumuls, TableGains, TableRetenues, dateFr, fcfa, libelleMois, titreDocument, type ModeleProps } from "./commun";
import { Devise } from "./contexte";

/** Premium : bandeau sombre, logo et répartition visuelle du salaire. */
export function Graphique({ employeur, periode, salarie, resultat: r, theme, simulation, logo }: ModeleProps) {
  const total = Math.max(r.coutEmployeur, 1);
  const charges = r.coutEmployeur - r.brutTotal;
  const parts = [
    { nom: "Net versé", montant: r.netAPayer, couleur: "var(--b-primaire)" },
    { nom: "Retenues salariales", montant: r.totalRetenues, couleur: "var(--b-accent)" },
    { nom: "Charges patronales", montant: charges, couleur: "var(--b-ligne)" },
  ];
  return (
    <Feuille theme={theme} simulation={simulation} className="modele-graphique">
      <header className="flex items-center justify-between gap-4 bg-[var(--b-fonce)] px-[12mm] py-5 text-white">
        <div className="flex items-center gap-3">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="max-h-12 max-w-[36mm] rounded-md bg-white object-contain p-1" />
          ) : (
            <span className="font-display grid h-11 w-11 place-items-center rounded-xl bg-[var(--b-accent)] text-lg font-bold text-[var(--b-sur-accent)]">
              {employeur.raisonSociale.trim().charAt(0).toUpperCase() || "•"}
            </span>
          )}
          <div>
            <E className="font-display block text-[15px] font-semibold">{employeur.raisonSociale}</E>
            <E className="block text-[11px] opacity-70">{employeur.adresse}</E>
          </div>
        </div>
        <div className="text-right">
          <E fige={simulation} className="font-display block text-[18px] font-bold tracking-wide">{titreDocument(simulation)}</E>
          <E className="block text-[11px] opacity-80">{libelleMois(periode.mois)} · payé le {dateFr(periode.datePaiement) || "—"}</E>
        </div>
      </header>

      <div className="px-[12mm] pb-[9mm] pt-4">
        <section className="grid grid-cols-[1fr_1fr_62mm] gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Employeur</p>
            <ChampsEmployeur employeur={employeur} simulation={simulation} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--b-primaire)]">Salarié</p>
            <E className="block text-[12px] font-semibold">{salarie.nom}</E>
            <ChampsSalarie salarie={salarie} simulation={simulation} />
          </div>
          <div className="rounded-xl border border-[var(--b-ligne)] p-3">
            <p className="text-[10px] uppercase tracking-wider text-[var(--b-doux)]">Net à payer</p>
            <E className="font-display block text-[22px] font-bold leading-tight text-[var(--b-fonce)]">{fcfa(r.netAPayer)} <Devise /></E>
            <div className="mt-2 flex h-2.5 overflow-hidden rounded-full">
              {parts.map((p) => (
                <span key={p.nom} style={{ width: `${(Math.max(p.montant, 0) / total) * 100}%`, background: p.couleur }} />
              ))}
            </div>
            <ul className="mt-2 space-y-0.5 text-[10px]">
              {parts.map((p) => (
                <li key={p.nom} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: p.couleur }} />
                  <span className="flex-1 text-[var(--b-doux)]">{p.nom}</span>
                  <span className="font-medium">{Math.round((Math.max(p.montant, 0) / total) * 100)} %</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TableGains salarie={salarie} resultat={r} className="mt-4" />
        <TableRetenues resultat={r} className="mt-3" />
        <TableCharges resultat={r} className="mt-3" />
        <TableCumuls resultat={r} periode={periode} className="mt-3" />
        <Signatures className="mt-5" />
        <MentionPied simulation={simulation} />
      </div>
    </Feuille>
  );
}
