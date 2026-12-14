"use client";

import { modeles, type IdModele } from "@/components/modeles";
import { useLangue } from "./Langue";

interface Props {
  modele: IdModele;
  simulation: boolean;
  logo?: string;
  premiumLibre: boolean;
  onModele: (id: IdModele) => void;
  onSimulation: (v: boolean) => void;
  onLogo: (dataUrl?: string) => void;
}

/** Vignette schématique de la mise en page de chaque modèle. */
function Vignette({ id }: { id: IdModele }) {
  const p = "bg-[var(--b-primaire)]";
  const a = "bg-[var(--b-accent)]";
  const l = "bg-neutral-200";
  if (id === "moderne")
    return (
      <div className="flex h-full gap-1">
        <div className={`flex w-1/3 flex-col justify-end rounded-sm ${p} p-0.5`}><div className={`h-2 rounded-sm ${a}`} /></div>
        <div className="flex flex-1 flex-col gap-0.5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}</div>
      </div>
    );
  if (id === "epure")
    return (
      <div className="flex h-full flex-col gap-0.5">
        <div className="h-1.5 w-1/2 rounded-sm bg-neutral-800" />
        <div className={`h-px ${p}`} />
        {[0, 1, 2, 3].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}
        <div className="mt-auto h-1.5 border-y border-neutral-800" />
      </div>
    );
  if (id === "compact")
    return (
      <div className="flex h-full flex-col gap-0.5">
        <div className="h-1.5 w-1/2 rounded-sm bg-neutral-700" />
        <div className={`h-0.5 ${p}`} />
        <div className="flex flex-1 gap-0.5">
          <div className="flex flex-1 flex-col gap-0.5">{[0, 1, 2].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}</div>
          <div className="flex flex-1 flex-col gap-0.5">{[0, 1, 2].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}</div>
        </div>
        <div className="flex h-1.5 gap-0.5"><div className={`flex-1 rounded-sm ${l}`} /><div className={`flex-1 rounded-sm ${l}`} /><div className={`flex-[1.4] rounded-sm ${p}`} /></div>
      </div>
    );
  if (id === "administratif")
    return (
      <div className="flex h-full flex-col gap-0.5">
        <div className="grid h-3 grid-cols-3 border border-neutral-800"><div /><div className="bg-[var(--b-teinte)]" /><div className="border-l border-neutral-800" /></div>
        <div className="grid flex-1 grid-cols-4 grid-rows-3 border border-neutral-800">{Array.from({ length: 12 }, (_, i) => <div key={i} className="border-[0.5px] border-neutral-400" />)}</div>
        <div className={`h-1.5 border border-neutral-800 ${a}`} />
      </div>
    );
  if (id === "elegance")
    return (
      <div className="flex h-full flex-col gap-0.5">
        <div className="flex h-5 gap-1"><div className="flex flex-1 flex-col justify-end gap-0.5"><div className="h-1.5 w-3/4 rounded-sm bg-neutral-800" /><div className={`h-0.5 w-1/2 ${l}`} /></div><div className={`w-1/3 rounded-md ${p}`} /></div>
        <div className="h-px bg-neutral-200" />
        {[0, 1, 2, 3].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}
      </div>
    );
  if (id === "graphique")
    return (
      <div className="flex h-full flex-col gap-0.5">
        <div className="h-3 rounded-sm bg-[var(--b-fonce)]" />
        <div className="flex gap-0.5"><div className={`h-2 flex-1 rounded-sm ${l}`} /><div className="flex h-2 w-1/3 overflow-hidden rounded-full"><div className={`w-1/2 ${p}`} /><div className={`w-1/4 ${a}`} /><div className="flex-1 bg-neutral-200" /></div></div>
        {[0, 1, 2].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}
      </div>
    );
  if (id === "prestige")
    return (
      <div className="flex h-full flex-col items-center gap-0.5">
        <div className="h-0.5 w-full rounded-full bg-[linear-gradient(90deg,var(--b-primaire),var(--b-accent))]" />
        <div className={`h-2 w-2 rounded-full ${p}`} />
        <div className="h-1 w-1/2 rounded-sm bg-neutral-700" />
        {[0, 1, 2].map((i) => <div key={i} className={`h-1 w-full rounded-sm ${l}`} />)}
        <div className="mt-auto flex h-1.5 w-full gap-0.5"><div className={`flex-1 rounded-sm ${l}`} /><div className={`flex-1 rounded-sm ${p}`} /></div>
      </div>
    );
  return (
    <div className="flex h-full flex-col gap-0.5">
      <div className="flex h-2.5 gap-0.5"><div className={`flex-1 rounded-sm ${p}`} /><div className={`w-1/4 rounded-sm ${a}`} /></div>
      {[0, 1, 2, 3].map((i) => <div key={i} className={`h-1 rounded-sm ${l}`} />)}
      <div className={`mt-auto h-1.5 rounded-sm ${a}`} />
    </div>
  );
}

export function ChoixModele({ modele, simulation, logo, premiumLibre, onModele, onSimulation, onLogo }: Props) {
  const { t } = useLangue();
  const c = t.choixModele;
  const lireLogo = (f: File) => {
    if (f.size > 500_000) {
      window.alert(c.logoTrop);
      return;
    }
    const r = new FileReader();
    r.onload = () => onLogo(String(r.result));
    r.readAsDataURL(f);
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
      <h2 className="mb-3 text-[15px] font-semibold text-neutral-900">{c.titre}</h2>
      <div className="grid grid-cols-2 gap-2 min-[400px]:gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
        {modeles.map((m) => {
          const actif = m.id === modele;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onModele(m.id)}
              aria-pressed={actif}
              className={`group relative rounded-xl border p-2.5 text-left transition ${actif ? "border-[var(--b-texte-primaire)] bg-[var(--b-teinte)] ring-1 ring-[var(--b-texte-primaire)]" : "border-neutral-200 hover:border-neutral-400"}`}
            >
              <div className="papier aspect-[3/2] rounded-md border border-neutral-100 bg-white p-1.5 shadow-sm">
                <Vignette id={m.id} />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                <span className="text-sm font-medium text-neutral-900">{t.modeles[m.id].nom}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${m.premium ? "surface-sombre text-[var(--b-accent)]" : "bg-emerald-50 text-emerald-700"}`}>
                  {m.premium ? (premiumLibre ? t.commun.premium : `★ ${t.commun.premium}`) : t.commun.gratuit}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">{t.modeles[m.id].description}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2.5">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt={c.logo} className="h-9 w-9 rounded-md object-contain" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-md bg-neutral-100 text-neutral-400">⬆</span>
        )}
        <div className="flex-1 text-xs">
          <p className="font-medium text-neutral-800">{c.logoTitre}</p>
          <p className="text-neutral-500">{c.logoAide}</p>
        </div>
        <label className="cursor-pointer rounded-full border border-neutral-200 px-3 py-1 text-xs hover:border-neutral-400">
          {logo ? c.changer : c.ajouter}
          <input
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) lireLogo(f);
              e.target.value = "";
            }}
          />
        </label>
        {logo && (
          <button type="button" className="text-xs text-neutral-400 hover:text-neutral-800" onClick={() => onLogo(undefined)} aria-label={c.retirerLogo}>
            ✕
          </button>
        )}
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 px-3 py-2.5 hover:border-neutral-400">
        <span className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center">
          <input type="checkbox" className="peer sr-only" checked={simulation} onChange={(e) => onSimulation(e.target.checked)} />
          <span className="absolute inset-0 rounded-full bg-neutral-200 transition peer-checked:bg-red-600" />
          <span className="absolute left-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
        </span>
        <span className="text-xs">
          <span className="block font-medium text-neutral-800">{c.simulation}</span>
          <span className="text-neutral-500">
            {c.simulationAide}
          </span>
        </span>
      </label>
    </div>
  );
}
