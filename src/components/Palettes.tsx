"use client";

import { palettes, type Theme } from "@/lib/theme";
import { useLangue } from "./Langue";

interface Props {
  theme: Theme;
  onChange: (t: Theme) => void;
}

function Pastille({ t }: { t: Theme }) {
  return (
    <span className="flex -space-x-1">
      <span className="h-4 w-4 rounded-full border-2 border-white shadow-sm" style={{ background: t.primaire }} />
      <span className="h-4 w-4 rounded-full border-2 border-white shadow-sm" style={{ background: t.accent }} />
    </span>
  );
}

export function Palettes({ theme, onChange }: Props) {
  const { t: d } = useLangue();
  const nom = (n: string) => d.palettes[n] ?? n;
  const actif = (t: Theme) => t.primaire === theme.primaire && t.accent === theme.accent;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold text-neutral-900">{d.couleurs.titre}</h2>
        <span className="text-xs text-neutral-400">{nom(theme.nom)}</span>
      </div>

      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-neutral-400">{d.couleurs.palettes}</p>
      <div className="flex flex-wrap gap-2">
        {palettes.map((t) => (
          <button
            key={t.nom}
            type="button"
            onClick={() => onChange(t)}
            aria-pressed={actif(t)}
            className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-xs transition ${
              actif(t)
                ? "border-[var(--b-texte-primaire)] bg-[var(--b-teinte)] font-medium text-neutral-900"
                : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
            }`}
          >
            <Pastille t={t} />
            {nom(t.nom)}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-4 text-[11px] font-medium uppercase tracking-wider text-neutral-400">{d.couleurs.surMesure}</p>
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            ["primaire", d.couleurs.principale],
            ["accent", d.couleurs.accent],
          ] as const
        ).map(([cle, label]) => (
          <label key={cle} className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-600 hover:border-neutral-400">
            <input
              type="color"
              value={theme[cle]}
              onChange={(e) => onChange({ ...theme, nom: "Personnalisée", [cle]: e.target.value })}
              className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            <span>
              {label}
              <span className="block font-mono text-[11px] text-neutral-400">{theme[cle]}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
