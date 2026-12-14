"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Miniature } from "@/components/Miniature";
import { Mascotte } from "@/components/Mascotte";
import { LogoMarque } from "@/components/Logo";
import type { IdModele } from "@/components/modeles";
import { employeurExemple, salarieExemple } from "@/lib/exemple";
import { fcfa } from "@/lib/format";
import { bareme2026, calculerBulletin } from "@/lib/paie";
import { palettes, variablesTheme } from "@/lib/theme";

type Cible = "entreprise" | "salarie" | "base" | "prime" | "compact" | "cameroun" | "titre" | "pdf";

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Démo scénarisée (1280 × 720) : un curseur remplit l'éditeur étape par étape.
 * Sert à enregistrer la vidéo de /demo (scripts/enregistrer-demo.mjs) et de version animée de secours.
 */
export function Scene() {
  const scene = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"intro" | "editeur" | "fin">("intro");
  const [etape, setEtape] = useState<{ n: number; texte: string } | null>(null);
  const [curseur, setCurseur] = useState({ x: 1180, y: 660, clic: false, visible: false });
  const [focus, setFocus] = useState<Cible | null>(null);
  const [entreprise, setEntreprise] = useState("");
  const [nom, setNom] = useState("");
  const [base, setBase] = useState("");
  const [prime, setPrime] = useState("");
  const [modele, setModele] = useState<IdModele>("classique");
  const [palette, setPalette] = useState(0);
  const [retouche, setRetouche] = useState(false);
  const [toast, setToast] = useState(false);
  const [boucle, setBoucle] = useState(0);

  const theme = palettes[palette];
  const vBase = Number(base) || 0;
  const vPrime = Number(prime) || 0;
  const salarie = useMemo(
    () => ({
      ...salarieExemple,
      nom: nom || "Nom du salarié",
      rubriques: [
        { ...salarieExemple.rubriques[0], montant: vBase },
        { ...salarieExemple.rubriques[1], montant: vPrime },
      ],
    }),
    [nom, vBase, vPrime],
  );
  const employeur = useMemo(() => ({ ...employeurExemple, raisonSociale: entreprise || "Ton entreprise" }), [entreprise]);
  const r = useMemo(() => calculerBulletin({ bareme: bareme2026, employeur, rubriques: salarie.rubriques }), [employeur, salarie]);

  useEffect(() => {
    let annule = false;
    const chapitres: { n: number; t: number; texte: string }[] = [];
    const debut = performance.now();
    const w = window as unknown as { __chapitres?: typeof chapitres; __fin?: boolean };

    const aller = async (c: Cible, dx = 0.5, dy = 0.5) => {
      const el = scene.current?.querySelector<HTMLElement>(`[data-cible="${c}"]`);
      const s = scene.current?.getBoundingClientRect();
      if (!el || !s) return;
      const b = el.getBoundingClientRect();
      setCurseur((k) => ({ ...k, visible: true, x: b.left - s.left + b.width * dx, y: b.top - s.top + b.height * dy }));
      await pause(750);
    };
    const cliquer = async () => {
      setCurseur((k) => ({ ...k, clic: true }));
      await pause(180);
      setCurseur((k) => ({ ...k, clic: false }));
      await pause(150);
    };
    const taper = async (texte: string, set: (v: string) => void, vitesse = 70) => {
      for (let i = 1; i <= texte.length && !annule; i++) {
        set(texte.slice(0, i));
        await pause(vitesse);
      }
    };
    const legende = (n: number, texte: string) => {
      chapitres.push({ n, t: Math.round((performance.now() - debut) / 100) / 10, texte });
      setEtape({ n, texte });
    };

    void (async () => {
      await pause(2600);
      if (annule) return;
      setPhase("editeur");
      legende(1, "Ouvre l'éditeur : tout se passe dans ton navigateur, sans compte.");
      await pause(2600);

      legende(2, "Renseigne le nom de ton entreprise.");
      await aller("entreprise", 0.3);
      await cliquer();
      setFocus("entreprise");
      await taper("Ma Société SARL", setEntreprise);
      await pause(1100);

      legende(3, "Ajoute le salarié.");
      await aller("salarie", 0.3);
      await cliquer();
      setFocus("salarie");
      await taper("Jean Mbarga", setNom);
      await pause(1100);

      legende(4, "Saisis le salaire de base : CNPS, IRPP et taxes se calculent tout seuls.");
      await aller("base", 0.3);
      await cliquer();
      setFocus("base");
      await taper("350000", setBase, 160);
      await pause(2100);

      legende(5, "Ajoute une prime : le net à payer se met à jour en direct.");
      await aller("prime", 0.3);
      await cliquer();
      setFocus("prime");
      await taper("50000", setPrime, 160);
      setFocus(null);
      await pause(2100);

      legende(6, "Choisis un modèle de bulletin.");
      await aller("compact");
      await cliquer();
      setModele("compact");
      await pause(2100);

      legende(7, "Change les couleurs pour qu'elles collent à ton entreprise.");
      await aller("cameroun");
      await cliquer();
      setPalette(2);
      await pause(2100);

      legende(8, "Besoin d'ajuster ? Clique sur n'importe quel texte du bulletin pour le retoucher.");
      await aller("titre", 0.35, 0.5);
      await cliquer();
      setRetouche(true);
      await pause(2600);
      setRetouche(false);

      legende(9, "Télécharge le PDF, ou imprime-le directement.");
      await aller("pdf");
      await cliquer();
      setToast(true);
      await pause(2800);

      setCurseur((k) => ({ ...k, visible: false }));
      setEtape(null);
      chapitres.push({ n: 10, t: Math.round((performance.now() - debut) / 100) / 10, texte: "À toi de jouer" });
      setPhase("fin");
      await pause(4200);
      w.__chapitres = chapitres;
      w.__fin = true;
      if (!annule && !new URLSearchParams(window.location.search).has("enregistrement")) {
        // Rejoue en boucle quand la scène est regardée directement.
        setEntreprise(""); setNom(""); setBase(""); setPrime(""); setModele("classique"); setPalette(0); setToast(false); setFocus(null);
        setPhase("intro");
        setBoucle((b) => b + 1);
      }
    })();
    return () => {
      annule = true;
    };
  }, [boucle]);

  const champ = (c: Cible, label: string, valeur: string, suffixe?: string) => (
    <label className="block">
      <span className="text-[13px] font-medium text-neutral-600">{label}</span>
      <span data-cible={c} className={`mt-1.5 flex h-11 items-center rounded-xl border bg-white px-3 text-[15px] text-neutral-900 transition ${focus === c ? "border-[var(--b-primaire)] ring-4 ring-[var(--b-teinte)]" : "border-neutral-200"}`}>
        {valeur ? (suffixe ? fcfa(Number(valeur)) : valeur) : <span className="text-neutral-300">…</span>}
        {focus === c && <span className="ml-0.5 h-5 w-0.5 animate-pulse bg-[var(--b-primaire)]" />}
        {suffixe && <span className="ml-auto text-xs text-neutral-400">{suffixe}</span>}
      </span>
    </label>
  );

  return (
    <div ref={scene} style={variablesTheme(theme)} className="relative h-[720px] w-[1280px] overflow-hidden bg-neutral-50 font-sans text-neutral-700">
      {/* Barre d'application */}
      <header className="flex h-14 items-center gap-3 border-b border-neutral-200 bg-white px-5">
        <LogoMarque className="h-8 w-8" />
        <span className="font-display text-[15px] font-semibold text-neutral-900">{nom || "Nouveau bulletin"} · Décembre 2026</span>
        <span className="ml-auto rounded-xl px-3 py-2 text-sm text-neutral-600">Imprimer</span>
        <span data-cible={"pdf"} className="rounded-xl bg-[var(--b-primaire)] px-4 py-2 text-sm font-semibold text-[var(--b-sur-primaire)] transition">Télécharger PDF</span>
      </header>

      <div className="grid h-[664px] grid-cols-[440px_1fr] gap-6 p-6">
        <aside className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5">
          {champ("entreprise", "Entreprise", entreprise)}
          {champ("salarie", "Salarié", nom)}
          <div className="grid grid-cols-2 gap-3">
            {champ("base", "Salaire de base", base, "FCFA")}
            {champ("prime", "Prime", prime, "FCFA")}
          </div>
          <div>
            <p className="text-[13px] font-medium text-neutral-600">Modèle</p>
            <div className="mt-1.5 flex gap-2">
              {(["classique", "compact", "administratif"] as IdModele[]).map((m) => (
                <span key={m} data-cible={m === "compact" ? "compact" : undefined} className={`rounded-full border px-3 py-1.5 text-sm capitalize transition ${modele === m ? "border-[var(--b-primaire)] bg-[var(--b-teinte)] font-medium text-neutral-900" : "border-neutral-200"}`}>
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[13px] font-medium text-neutral-600">Couleurs</p>
            <div className="mt-1.5 flex gap-2">
              {palettes.slice(0, 6).map((p, i) => (
                <span key={p.nom} data-cible={i === 2 ? "cameroun" : undefined} className={`grid h-9 w-9 place-items-center rounded-full border-2 transition ${palette === i ? "border-neutral-900" : "border-transparent"}`}>
                  <span className="h-6 w-6 rounded-full" style={{ background: `linear-gradient(135deg, ${p.primaire} 50%, ${p.accent} 50%)` }} />
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-neutral-950 p-4 text-white">
            <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">Net à payer</p>
            <p key={r.netAPayer} className="font-display pop text-3xl font-semibold tabular-nums text-[var(--b-accent)]">{fcfa(r.netAPayer)} FCFA</p>
            <p className="mt-1 text-xs text-neutral-400">Brut {fcfa(r.brutTotal)} · Retenues {fcfa(r.totalRetenues)}</p>
          </div>
        </aside>

        <div className="relative flex justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200/50 pt-5">
          <div className="relative shadow-2xl">
            <Miniature modele={modele} theme={theme} largeur={470} salarie={salarie} resultat={r} />
            <span data-cible={"titre"} className={`absolute left-[4%] top-[3.5%] h-[5%] w-[42%] rounded transition ${retouche ? "bg-[color-mix(in_srgb,var(--b-accent)_35%,transparent)] ring-2 ring-[var(--b-accent)]" : ""}`} />
            {retouche && <span className="apparition absolute left-[4%] top-[10%] rounded-lg bg-neutral-950 px-2.5 py-1 text-xs text-white">Texte modifiable ✎</span>}
          </div>
        </div>
      </div>

      {/* Légende */}
      {etape && phase === "editeur" && (
        <div key={etape.n} className="apparition absolute bottom-6 left-1/2 flex max-w-[860px] -translate-x-1/2 items-center gap-3 rounded-2xl bg-neutral-950/92 py-3 pl-3 pr-6 text-white shadow-2xl">
          <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--b-accent)] text-lg font-bold text-[var(--b-sur-accent)]">{etape.n}</span>
          <span className="text-[17px] font-medium">{etape.texte}</span>
        </div>
      )}

      {toast && (
        <div className="apparition absolute right-6 top-20 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          ✓ bulletin-2026-12-jean-mbarga.pdf téléchargé
        </div>
      )}

      {/* Curseur */}
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute z-40 h-7 w-7 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
        style={{ left: curseur.x, top: curseur.y, opacity: curseur.visible ? 1 : 0, transform: `scale(${curseur.clic ? 0.8 : 1})`, transition: "left .7s cubic-bezier(.65,0,.35,1), top .7s cubic-bezier(.65,0,.35,1), transform .15s, opacity .3s" }}
      >
        <path d="M4 2l16 10-7 1.5L9.5 21z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {curseur.clic && <span className="pointer-events-none absolute z-30 h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-[var(--b-primaire)] opacity-40" style={{ left: curseur.x + 4, top: curseur.y + 4 }} />}

      {/* Intro et fin */}
      {phase !== "editeur" && (
        <div className="apparition absolute inset-0 z-50 grid place-items-center bg-[radial-gradient(60%_60%_at_50%_40%,#f5f3ff,#fff)]">
          <div className="flex flex-col items-center text-center">
            {phase === "intro" ? <LogoMarque anime className="h-24 w-24" /> : <Mascotte pose="bravo" anime={false} className="h-44 w-44" />}
            <h1 className="font-display mt-6 text-5xl font-semibold tracking-[-0.03em] text-neutral-950">
              {phase === "intro" ? (
                <>Ton bulletin de paie <span className="text-[#5b21b6]">en 1 minute</span></>
              ) : (
                <>À toi de jouer !</>
              )}
            </h1>
            <p className="mt-4 text-xl text-neutral-500">
              {phase === "intro" ? "Démo pas à pas · Bulletin de Paie Cameroun" : "Gratuit, sans inscription · bulletin-de-paie-six.vercel.app"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
