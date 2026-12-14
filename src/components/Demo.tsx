"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Miniature } from "@/components/Miniature";
import { Mascotte } from "@/components/Mascotte";
import type { IdModele } from "@/components/modeles";
import { employeurExemple, salarieExemple } from "@/lib/exemple";
import { fcfa } from "@/lib/format";
import { bareme2026, calculerBulletin } from "@/lib/paie";
import { palettes, variablesTheme } from "@/lib/theme";

const modelesDemo: [IdModele, string][] = [
  ["classique", "Classique"],
  ["compact", "Compact"],
  ["administratif", "Administratif"],
  ["epure", "Épuré"],
];

function Champ({ label, valeur, min, max, pas, onChange }: { label: string; valeur: number; min: number; max: number; pas: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-neutral-800">{label}</span>
        <span className="font-display text-base font-semibold tabular-nums text-neutral-950">{fcfa(valeur)} <span className="text-xs font-normal text-neutral-400">FCFA</span></span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={pas}
        value={valeur}
        onChange={(e) => onChange(Number(e.target.value))}
        className="curseur-demo mt-2 w-full"
        style={{ "--rempli": `${((valeur - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </label>
  );
}

/** Démo interactive : on bouge les curseurs, le vrai moteur recalcule le bulletin en direct. */
export function Demo() {
  const [base, setBase] = useState(350_000);
  const [prime, setPrime] = useState(50_000);
  const [transport, setTransport] = useState(20_000);
  const [modele, setModele] = useState<IdModele>("classique");
  const [palette, setPalette] = useState(0);

  const salarie = useMemo(
    () => ({
      ...salarieExemple,
      rubriques: [
        { ...salarieExemple.rubriques[0], montant: base },
        { ...salarieExemple.rubriques[1], montant: prime },
        { ...salarieExemple.rubriques[2], montant: transport },
      ],
    }),
    [base, prime, transport],
  );
  const r = useMemo(() => calculerBulletin({ bareme: bareme2026, employeur: employeurExemple, rubriques: salarie.rubriques }), [salarie]);
  const theme = palettes[palette];
  const parts = [
    { nom: "Net versé", v: r.netAPayer, c: "var(--b-primaire)" },
    { nom: "Retenues", v: r.totalRetenues, c: "var(--b-accent)" },
    { nom: "Charges patronales", v: r.coutEmployeur - r.brutTotal, c: "#d4d4d8" },
  ];

  return (
    <div style={variablesTheme(theme)} className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
      <div className="revele rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.25)] sm:p-8">
        <div className="space-y-5">
          <Champ label="Salaire de base" valeur={base} min={60_000} max={2_000_000} pas={5_000} onChange={setBase} />
          <Champ label="Prime de rendement" valeur={prime} min={0} max={500_000} pas={5_000} onChange={setPrime} />
          <Champ label="Indemnité de transport" valeur={transport} min={0} max={100_000} pas={1_000} onChange={setTransport} />
        </div>

        <div className="mt-6 rounded-2xl bg-neutral-950 p-5 text-white">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">Net à payer</p>
              <p key={r.netAPayer} className="font-display pop text-4xl font-semibold tabular-nums text-[var(--b-accent)]">{fcfa(r.netAPayer)}</p>
            </div>
            <p className="text-right text-xs text-neutral-400">
              Brut {fcfa(r.brutTotal)}
              <br />
              Coût employeur {fcfa(r.coutEmployeur)}
            </p>
          </div>
          <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/10">
            {parts.map((p) => (
              <span key={p.nom} className="transition-[width] duration-500" style={{ width: `${(Math.max(p.v, 0) / Math.max(r.coutEmployeur, 1)) * 100}%`, background: p.c }} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-400">
            {parts.map((p) => (
              <span key={p.nom} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: p.c }} />{p.nom} {fcfa(p.v)}</span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
            {r.retenues.filter((l) => ["PVID", "IRPP", "CAC", "CFC", "RAV", "TDL"].includes(l.code)).slice(0, 6).map((l) => (
              <div key={l.code} className="rounded-lg bg-white/5 px-2 py-1.5">
                <p className="text-neutral-400">{l.code}</p>
                <p className="font-semibold tabular-nums">{fcfa(l.montant)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {modelesDemo.map(([id, nom]) => (
            <button key={id} type="button" onClick={() => setModele(id)} aria-pressed={modele === id} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${modele === id ? "border-[var(--b-primaire)] bg-[var(--b-teinte)] text-neutral-900" : "border-neutral-200 text-neutral-600 hover:border-neutral-400"}`}>
              {nom}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-neutral-200" />
          {palettes.slice(0, 6).map((p, i) => (
            <button key={p.nom} type="button" onClick={() => setPalette(i)} aria-label={p.nom} aria-pressed={palette === i} className={`grid h-7 w-7 place-items-center rounded-full border-2 transition ${palette === i ? "border-neutral-900" : "border-transparent hover:border-neutral-300"}`}>
              <span className="h-5 w-5 rounded-full" style={{ background: `linear-gradient(135deg, ${p.primaire} 50%, ${p.accent} 50%)` }} />
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto">
        <div className="revele rotate-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45)] transition-transform duration-500 hover:rotate-0">
          <Miniature modele={modele} theme={theme} largeur={360} salarie={salarie} resultat={r} />
        </div>
        <div className="absolute -bottom-10 -left-16 hidden sm:block">
          <Mascotte className="h-36 w-36 drop-shadow-xl" />
        </div>
        <Link href="/creer" className="absolute -bottom-5 right-4 inline-flex items-center gap-2 rounded-full bg-[var(--b-primaire)] px-5 py-2.5 text-sm font-semibold text-[var(--b-sur-primaire)] shadow-lg transition hover:-translate-y-0.5">
          Continuer dans l&apos;éditeur
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
        </Link>
      </div>
    </div>
  );
}
