"use client";

import { E, Feuille } from "@/components/modeles/commun";
import { formatMontant, formatTaux, type ResultatFacture } from "@/lib/facture/calcul";
import { montantEnLettres } from "@/lib/facture/lettres";
import { decimalesDe, type EtatFactures, type Facture, type Partie } from "@/lib/facture/etat";
import { dictionnaire, type Langue } from "@/lib/i18n";
import type { Theme } from "@/lib/theme";

interface Props {
  etat: EtatFactures;
  facture: Facture;
  resultat: ResultatFacture;
  theme: Theme;
  langue: Langue;
}

function dateCourte(iso: string, langue: Langue): string {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(langue === "fr" ? "fr-FR" : "en-GB");
}

function Coordonnees({ p, cm, langue, tel }: { p: Partie; cm: boolean; langue: Langue; tel: string }) {
  const f = dictionnaire(langue).facture;
  const lignes: [string, string][] = [
    ["", p.adresse],
    [tel, p.telephone],
    ["", p.email],
    [cm ? f.idFiscalCm : f.idFiscalAutre, p.idFiscal],
    [cm ? f.registreCm : f.registreAutre, p.registre],
  ];
  return (
    <>
      {lignes
        .filter(([, v]) => v.trim())
        .map(([label, v], i) => (
          <span key={i} className="block text-[11px] leading-[17px] text-slate-600">
            {label && <span className="text-[var(--b-doux)]">{label} : </span>}
            <E>{v}</E>
          </span>
        ))}
    </>
  );
}

/** La facture au format A4, aux couleurs de la palette. Les textes restent retouchables. */
export function FeuilleFacture({ etat, facture: f, resultat: r, theme, langue }: Props) {
  const d = dictionnaire(langue).facture.doc;
  const dec = decimalesDe(etat);
  const m = (n: number) => `${formatMontant(n, dec, langue)} ${etat.devise}`;
  const cm = etat.pays === "CM";
  const e = etat.emetteur;
  const remises = r.totalRemises > 0;

  return (
    <Feuille theme={theme} simulation={false} className="flex flex-col p-[12mm_13mm_10mm]">
      <header className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo en data URL */}
          {etat.logo && <img src={etat.logo} alt="" className="mb-3 max-h-16 max-w-[50mm] object-contain" />}
          <E className="block text-base font-bold text-slate-900">{e.nom}</E>
          <Coordonnees p={e} cm={cm} langue={langue} tel={d.tel} />
        </div>
        <div className="shrink-0 text-right">
          <E className="block text-[34px] font-extrabold leading-none tracking-[0.06em] text-[var(--b-primaire)]">{d.titre}</E>
          <div className="mt-3 inline-grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-left text-[11px]">
            <span className="text-[var(--b-doux)]">{d.numero}</span>
            <E className="font-semibold text-slate-900">{f.numero}</E>
            <span className="text-[var(--b-doux)]">{d.date}</span>
            <E className="font-medium">{dateCourte(f.date, langue)}</E>
            {f.echeance && (
              <>
                <span className="text-[var(--b-doux)]">{d.echeance}</span>
                <E className="font-medium">{dateCourte(f.echeance, langue)}</E>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="mt-7 grid grid-cols-[1fr_1fr] gap-5">
        <div className="rounded-xl bg-[var(--b-teinte)] p-4">
          <h3 className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--b-primaire)]">{d.client}</h3>
          <E className="block text-sm font-bold text-slate-900">{f.client.nom || " "}</E>
          <Coordonnees p={f.client} cm={cm} langue={langue} tel={d.tel} />
        </div>
        {f.objet && (
          <div className="self-end p-1">
            <h3 className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--b-primaire)]">{d.objet}</h3>
            <E className="block text-[13px] font-medium text-slate-800">{f.objet}</E>
          </div>
        )}
      </section>

      <table className="mt-7 w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-[var(--b-primaire)] text-[var(--b-sur-primaire)]">
            <th className="rounded-l-lg px-3 py-2 text-left font-semibold">{d.designation}</th>
            <th className="px-2 py-2 text-right font-semibold">{d.quantite}</th>
            <th className="px-2 py-2 text-right font-semibold">{d.prixUnitaire}</th>
            {remises && <th className="px-2 py-2 text-right font-semibold">{d.remise}</th>}
            <th className="px-2 py-2 text-right font-semibold">{d.tva}</th>
            <th className="rounded-r-lg px-3 py-2 text-right font-semibold">{d.montantHT}</th>
          </tr>
        </thead>
        <tbody>
          {f.lignes.map((l, i) => (
            <tr key={l.id} className="border-b border-[var(--b-ligne)] align-top">
              <td className="px-3 py-2"><E className="text-slate-900">{l.designation || " "}</E></td>
              <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums"><E>{`${formatMontant(l.quantite, Number.isInteger(l.quantite) ? 0 : 2, langue)}${l.unite ? ` ${l.unite}` : ""}`}</E></td>
              <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums"><E>{formatMontant(l.prixUnitaire, dec, langue)}</E></td>
              {remises && <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums"><E>{l.remise ? `−${formatTaux(l.remise, langue)}` : ""}</E></td>}
              <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums"><E>{formatTaux(l.tva, langue)}</E></td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums"><E>{formatMontant(r.lignes[i]?.montantHT ?? 0, dec, langue)}</E></td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="mt-5 flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1 pt-1 text-[11px] text-slate-600">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--b-primaire)]">{d.enLettres}</p>
          <E className="mt-1 block font-semibold italic text-slate-900">{montantEnLettres(r.netAPayer, etat.devise, langue)}</E>
        </div>
        <div className="w-[78mm] shrink-0 text-[11px]">
          {remises && (
            <>
              <Ligne label={d.totalBrutHT} valeur={m(r.totalBrutHT)} />
              <Ligne label={d.remises} valeur={`−${m(r.totalRemises)}`} />
            </>
          )}
          <Ligne label={d.totalHT} valeur={m(r.totalHT)} fort />
          {r.tva.map((t) => (
            <Ligne key={t.taux} label={d.tvaTaux(formatTaux(t.taux, langue))} valeur={m(t.montant)} />
          ))}
          <Ligne label={d.totalTTC} valeur={m(r.totalTTC)} fort />
          {r.acompte > 0 && <Ligne label={d.acompte} valeur={`−${m(r.acompte)}`} />}
          <div className="mt-2 flex items-center justify-between rounded-xl bg-[var(--b-accent)] px-4 py-3 text-[var(--b-sur-accent)]">
            <span className="text-[11px] font-bold uppercase tracking-wider">{d.netAPayer}</span>
            <E className="text-lg font-extrabold tabular-nums">{m(r.netAPayer)}</E>
          </div>
        </div>
      </section>

      <section className="mt-7 grid grid-cols-[1fr_52mm] gap-6 text-[11px]">
        <div className="space-y-3">
          {etat.conditions && (
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--b-primaire)]">{d.conditions}</h3>
              <E className="mt-0.5 block whitespace-pre-line text-slate-700">{etat.conditions}</E>
            </div>
          )}
          {e.paiement && (
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--b-primaire)]">{d.paiement}</h3>
              <E className="mt-0.5 block whitespace-pre-line text-slate-700">{e.paiement}</E>
            </div>
          )}
          {f.notes && <E className="block whitespace-pre-line italic text-slate-600">{f.notes}</E>}
        </div>
        <div className="flex h-[30mm] flex-col rounded-xl border border-dashed border-[var(--b-ligne)] p-2 text-[10px] text-[var(--b-doux)]">{d.signature}</div>
      </section>

      <footer className="mt-auto border-t border-[var(--b-ligne)] pt-3 text-center text-[9.5px] leading-snug text-slate-500">
        <E className="block whitespace-pre-line">{[e.nom, etat.mentions].filter((x) => x.trim()).join(" · ")}</E>
      </footer>
    </Feuille>
  );
}

function Ligne({ label, valeur, fort = false }: { label: string; valeur: string; fort?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 border-b border-[var(--b-ligne)] px-1 py-1.5 ${fort ? "font-bold text-slate-900" : "text-slate-600"}`}>
      <span>{label}</span>
      <E className="tabular-nums">{valeur}</E>
    </div>
  );
}
