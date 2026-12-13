"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChoixModele } from "@/components/ChoixModele";
import { modeleParId } from "@/components/modeles";
import { telechargerPdf } from "@/lib/pdf";
import { premiumDebloque } from "@/lib/premium";
import { Editeur } from "@/components/Editeur";
import { calculerPour } from "@/lib/bulletin";
import { CLE_STOCKAGE, estEtatValide, etatInitial, nouveauSalarie, nouvelId, type EtatApp } from "@/lib/etat";
import { fcfa } from "@/lib/format";
import { Palettes } from "@/components/Palettes";
import { themeValide, variablesTheme } from "@/lib/theme";


export default function Page() {
  const [etat, setEtat] = useState<EtatApp | null>(null);
  const [impression, setImpression] = useState<"un" | "tous">("un");
  const fichier = useRef<HTMLInputElement>(null);
  const apercu = useRef<HTMLDivElement>(null);
  const lot = useRef<HTMLDivElement>(null);
  const [export_, setExport] = useState<"aucun" | "un" | "tous">("aucun");

  // Chargement depuis le navigateur, après hydratation.
  useEffect(() => {
    let initial = etatInitial();
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (brut) {
        const lu: unknown = JSON.parse(brut);
        if (estEtatValide(lu)) initial = lu;
      }
    } catch {
      /* stockage illisible : on repart de l'exemple */
    }
    setEtat(initial); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    if (etat) localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  }, [etat]);

  useEffect(() => {
    const fin = () => setImpression("un");
    window.addEventListener("afterprint", fin);
    return () => window.removeEventListener("afterprint", fin);
  }, []);

  const resultats = useMemo(() => {
    if (!etat) return new Map();
    return new Map(etat.salaries.map((s) => [s.id, calculerPour(etat, s)]));
  }, [etat]);

  if (!etat) return <main className="grid min-h-screen place-items-center text-neutral-500">Chargement…</main>;

  const maj = (f: (e: EtatApp) => EtatApp) => setEtat((e) => (e ? f(e) : e));
  const verrouille = modeleParId(etat.modele).premium && !premiumDebloque();
  const salarie = etat.salaries.find((s) => s.id === etat.selection) ?? etat.salaries[0];
  const resultat = resultats.get(salarie.id)!;
  // Toute modification du formulaire régénère l'aperçu et efface les retouches manuelles.
  const cleApercu = JSON.stringify([etat.employeur, etat.periode, salarie, etat.modele, etat.simulation, etat.logo]);

  const imprimer = (mode: "un" | "tous") => {
    if (verrouille) return;
    setImpression(mode);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  const nomPdf = (s = salarie) =>
    `${etat.simulation ? "simulation" : "bulletin"}-${etat.periode.mois}-${s.nom.trim().replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "salarie"}.pdf`;

  const telecharger = async (mode: "un" | "tous") => {
    if (verrouille || export_ !== "aucun") return;
    setExport(mode);
    try {
      if (mode === "tous") await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const racine = mode === "un" ? apercu.current : lot.current;
      const feuilles = [...(racine?.querySelectorAll<HTMLElement>(".bulletin") ?? [])];
      await telechargerPdf(feuilles, mode === "un" ? nomPdf() : `${etat.simulation ? "simulations" : "bulletins"}-${etat.periode.mois}.pdf`);
    } catch (e) {
      console.error(e);
      window.alert("Le PDF n'a pas pu être généré. Utilise « Imprimer » puis « Enregistrer en PDF ».");
    } finally {
      setExport("aucun");
    }
  };

  const exporter = () => {
    const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `paie-${etat.periode.mois}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importer = async (f: File) => {
    try {
      const lu: unknown = JSON.parse(await f.text());
      if (!estEtatValide(lu)) throw new Error();
      setEtat(lu);
    } catch {
      window.alert("Fichier invalide : ce n'est pas une sauvegarde de Bulletin de Paie.");
    }
  };

  const ajouterSalarie = () => {
    const s = nouveauSalarie();
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const dupliquerSalarie = () => {
    const s = { ...structuredClone(salarie), id: nouvelId(), nom: `${salarie.nom} (copie)` };
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const supprimerSalarie = () => {
    if (etat.salaries.length === 1) return;
    if (!window.confirm(`Supprimer ${salarie.nom} ?`)) return;
    maj((e) => {
      const reste = e.salaries.filter((s) => s.id !== salarie.id);
      return { ...e, salaries: reste, selection: reste[0].id };
    });
  };

  const theme = themeValide(etat.theme);
  const infoModele = modeleParId(etat.modele);
  const Modele = infoModele.composant;
  const simulation = !!etat.simulation;
  const premiumLibre = premiumDebloque();
  const pilule = "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition";

  return (
    <div style={variablesTheme(theme)} className="min-h-screen bg-white text-neutral-700">
      {/* Barre de navigation flottante */}
      <header className="no-print sticky top-0 z-20 px-4 pt-3">
        <nav className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <a href="#" className="mr-auto flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--b-primaire)] text-sm font-black text-[var(--b-sur-primaire)]">B</span>
            <span className="font-display text-lg font-semibold tracking-tight text-neutral-900">Bulletin de Paie</span>
          </a>
          <div className="hidden items-center gap-1 md:flex">
            <a href="#saisie" className={`${pilule} text-neutral-600 hover:text-neutral-900`}>Saisie</a>
            <a href="#couleurs" className={`${pilule} text-neutral-600 hover:text-neutral-900`}>Couleurs</a>
            <a href="#apercu" className={`${pilule} text-neutral-600 hover:text-neutral-900`}>Aperçu</a>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="hidden items-center rounded-full border border-neutral-200 p-0.5 sm:flex">
              <button className="rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100" onClick={exporter}>Exporter</button>
              <button className="rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100" onClick={() => fichier.current?.click()}>Importer</button>
            </div>
            <input
              ref={fichier}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importer(f);
                e.target.value = "";
              }}
            />
            <button className={`${pilule} border border-neutral-200 text-neutral-700 hover:border-neutral-400 disabled:opacity-40`} disabled={verrouille} onClick={() => imprimer("un")} title="Imprimer">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
              <span className="hidden sm:inline">Imprimer</span>
            </button>
            <button className={`${pilule} bg-[var(--b-primaire)] text-[var(--b-sur-primaire)] shadow-sm hover:opacity-90 disabled:opacity-50`} disabled={verrouille || export_ !== "aucun"} onClick={() => void telecharger("un")}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" /></svg>
              {export_ === "un" ? "Génération…" : "Télécharger PDF"}
            </button>
          </div>
        </nav>
      </header>

      {/* En-tête */}
      <section className="no-print mx-auto max-w-3xl px-4 pb-8 pt-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--b-primaire)]">CNPS · IRPP · CAC · CFC · RAV · TDL</p>
        <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-neutral-950 sm:text-5xl">
          Ton bulletin de paie, <span className="text-[var(--b-primaire)]">prêt à imprimer</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-neutral-500">
          Saisis les éléments de paie, l&apos;app calcule les retenues camerounaises 2026. Retouche n&apos;importe quel texte, choisis tes couleurs, imprime.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{etat.salaries.length} salarié{etat.salaries.length > 1 ? "s" : ""}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-primaire)]" />Masse nette {fcfa([...resultats.values()].reduce((t, r) => t + r.netAPayer, 0))} FCFA</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />Données gardées dans ton navigateur</span>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 lg:grid-cols-[420px_1fr]">
        <aside id="saisie" className="no-print space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-neutral-900">Salariés</h2>
              <button className="text-xs font-medium text-[var(--b-primaire)] hover:underline" onClick={ajouterSalarie}>+ Ajouter</button>
            </div>
            <ul className="max-h-56 space-y-1 overflow-y-auto">
              {etat.salaries.map((s) => {
                const actif = s.id === salarie.id;
                return (
                  <li key={s.id}>
                    <button
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${actif ? "bg-[var(--b-teinte)] font-medium text-neutral-900 ring-1 ring-[var(--b-ligne)]" : "hover:bg-neutral-50"}`}
                      onClick={() => maj((e) => ({ ...e, selection: s.id }))}
                    >
                      <span className="truncate">{s.nom}</span>
                      <span className="tabular-nums text-xs text-neutral-500">{fcfa(resultats.get(s.id)?.netAPayer ?? 0)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2 whitespace-nowrap border-t border-neutral-100 pt-3 text-xs">
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400" onClick={dupliquerSalarie}>Dupliquer</button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" disabled={etat.salaries.length === 1} onClick={supprimerSalarie}>Supprimer</button>
              <button className="ml-auto rounded-full bg-neutral-950 px-3 py-1 font-medium text-white hover:bg-neutral-800 disabled:opacity-40" disabled={verrouille || export_ !== "aucun"} onClick={() => void telecharger("tous")} title="Un bulletin par page, sans les retouches manuelles">
                {export_ === "tous" ? "Génération…" : `PDF ×${etat.salaries.length}`}
              </button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" disabled={verrouille} onClick={() => imprimer("tous")} title="Imprimer un bulletin par page">
                Imprimer tous
              </button>
            </div>
          </div>

          <ChoixModele
            modele={infoModele.id}
            simulation={simulation}
            logo={etat.logo}
            premiumLibre={premiumLibre}
            onModele={(id) => maj((e) => ({ ...e, modele: id }))}
            onSimulation={(v) => maj((e) => ({ ...e, simulation: v }))}
            onLogo={(logo) => maj((e) => ({ ...e, logo }))}
          />

          <div id="couleurs">
            <Palettes theme={theme} onChange={(t) => maj((e) => ({ ...e, theme: t }))} />
          </div>

          <Editeur etat={etat} maj={maj} />

          <button
            className="w-full rounded-full px-3 py-2 text-xs text-neutral-400 hover:bg-neutral-50 hover:text-neutral-700"
            onClick={() => window.confirm("Effacer toutes les données et repartir de l'exemple ?") && setEtat(etatInitial())}
          >
            Réinitialiser toutes les données
          </button>
        </aside>

        <main id="apercu" className="min-w-0">
          <div className="no-print mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--b-primaire)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--b-sur-primaire)]">Aperçu</span>
            <span className="text-xs text-neutral-500">Clique sur un texte du bulletin pour le retoucher. Modifier le formulaire régénère le bulletin.</span>
          </div>
          {resultat.avertissements.length > 0 && (
            <div className="no-print mb-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
              {resultat.avertissements.map((a: string) => <p key={a}>{a}</p>)}
            </div>
          )}
          {verrouille && (
            <div className="no-print mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-neutral-950 px-4 py-3 text-sm text-white">
              <span className="rounded-full bg-[var(--b-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">Premium</span>
              <span className="flex-1">Le modèle {infoModele.nom} est en aperçu. Son impression et son export PDF arrivent avec l&apos;offre premium.</span>
              <button className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20" onClick={() => maj((e) => ({ ...e, modele: "classique" }))}>Revenir au Classique</button>
            </div>
          )}
          <div className="apercu-cadre overflow-x-auto rounded-3xl bg-neutral-100 p-4 sm:p-8 lg:sticky lg:top-24">
            <div ref={apercu} className={impression === "tous" ? "hidden" : ""}>
              <Modele key={cleApercu} theme={theme} simulation={simulation} logo={etat.logo} employeur={etat.employeur} periode={etat.periode} salarie={salarie} resultat={resultat} />
            </div>
            {impression === "tous" && (
              <div className="hidden print:block">
                {etat.salaries.map((s) => (
                  <div key={s.id} className="saut-page">
                    <Modele theme={theme} simulation={simulation} logo={etat.logo} employeur={etat.employeur} periode={etat.periode} salarie={s} resultat={resultats.get(s.id)!} />
                  </div>
                ))}
              </div>
            )}
          </div>
          {export_ === "tous" && (
            <div ref={lot} aria-hidden className="no-print fixed left-[-10000px] top-0">
              {etat.salaries.map((s) => (
                <Modele key={s.id} theme={theme} simulation={simulation} logo={etat.logo} employeur={etat.employeur} periode={etat.periode} salarie={s} resultat={resultats.get(s.id)!} />
              ))}
            </div>
          )}
        </main>
      </div>

      <footer className="no-print border-t border-neutral-100 py-6 text-center text-xs text-neutral-400">
        Projet open source sous licence MIT · Taux 2026 issus de sources secondaires, à vérifier avant usage réel.
      </footer>
    </div>
  );
}
