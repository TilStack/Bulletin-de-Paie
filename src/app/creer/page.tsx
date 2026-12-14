"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChoixModele } from "@/components/ChoixModele";
import { modeleParId } from "@/components/modeles";
import { telechargerPdf } from "@/lib/pdf";
import { premiumDebloque } from "@/lib/premium";
import { Editeur } from "@/components/Editeur";
import { calculerPour } from "@/lib/bulletin";
import { CLE_STOCKAGE, estEtatValide, etatInitial, nouveauSalarie, nouvelId, type EtatApp } from "@/lib/etat";
import { fcfa, libelleMois } from "@/lib/format";
import { PRIX_PREMIUM, prix } from "@/lib/prix";
import { Palettes } from "@/components/Palettes";
import { Paiement } from "@/components/Paiement";
import { LogoMarque } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { CLE_CREDITS, ajouterAchat, consommer, creditsRestants, lireAchats, type Achat } from "@/lib/credits";
import { themeValide, variablesTheme } from "@/lib/theme";


export default function Page() {
  const [etat, setEtat] = useState<EtatApp | null>(null);
  const [impression, setImpression] = useState<"un" | "tous">("un");
  const fichier = useRef<HTMLInputElement>(null);
  const apercu = useRef<HTMLDivElement>(null);
  const lot = useRef<HTMLDivElement>(null);
  const [export_, setExport] = useState<"aucun" | "un" | "tous">("aucun");
  const [achats, setAchatsBrut] = useState<Achat[]>([]);
  const [paiementOuvert, setPaiementOuvert] = useState(false);
  const [annonce, setAnnonce] = useState<{ ok: boolean; texte: string } | null>(null);

  const setAchats = (a: Achat[]) => {
    setAchatsBrut(a);
    localStorage.setItem(CLE_CREDITS, JSON.stringify(a));
  };

  // Retour de la page de paiement : ?reference=… → vérification serveur → crédits.
  useEffect(() => {
    setAchatsBrut(lireAchats()); // eslint-disable-line react-hooks/set-state-in-effect
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    window.history.replaceState(null, "", "/creer");
    void (async () => {
      try {
        const rep = await fetch("/api/paiement/verifier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference }) });
        const d = (await rep.json()) as { jeton?: string; quantite?: number; erreur?: string };
        if (!rep.ok || !d.jeton || !d.quantite) throw new Error(d.erreur ?? "Paiement non confirmé.");
        const a = ajouterAchat(lireAchats(), { reference, jeton: d.jeton, quantite: d.quantite });
        setAchatsBrut(a);
        localStorage.setItem(CLE_CREDITS, JSON.stringify(a));
        setAnnonce({ ok: true, texte: `Paiement confirmé : ${d.quantite} bulletin${d.quantite > 1 ? "s" : ""} premium disponible${d.quantite > 1 ? "s" : ""}.` });
      } catch (e) {
        setAnnonce({ ok: false, texte: e instanceof Error ? e.message : "Paiement non confirmé." });
      }
    })();
  }, []);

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
  const payant = modeleParId(etat.modele).premium && !premiumDebloque();
  const credits = creditsRestants(achats);
  const besoin = (mode: "un" | "tous") => (payant ? (mode === "un" ? 1 : etat.salaries.length) : 0);
  /** Demande l'accord puis réserve les crédits nécessaires ; false si l'export doit être annulé. */
  const prendreCredits = (mode: "un" | "tous"): boolean => {
    const n = besoin(mode);
    if (n === 0) return true;
    if (credits < n) {
      setPaiementOuvert(true);
      return false;
    }
    if (!window.confirm(`Utiliser ${n} crédit${n > 1 ? "s" : ""} premium sur ${credits} ?`)) return false;
    const reste = consommer(achats, n);
    if (!reste) return false;
    setAchats(reste);
    return true;
  };
  const salarie = etat.salaries.find((s) => s.id === etat.selection) ?? etat.salaries[0];
  const resultat = resultats.get(salarie.id)!;
  // Toute modification du formulaire régénère l'aperçu et efface les retouches manuelles.
  const cleApercu = JSON.stringify([etat.employeur, etat.periode, salarie, etat.modele, etat.simulation, etat.logo]);

  const imprimer = (mode: "un" | "tous") => {
    if (!prendreCredits(mode)) return;
    setImpression(mode);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  const nomPdf = (s = salarie) =>
    `${etat.simulation ? "simulation" : "bulletin"}-${etat.periode.mois}-${s.nom.trim().replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "salarie"}.pdf`;

  const telecharger = async (mode: "un" | "tous") => {
    if (export_ !== "aucun" || !prendreCredits(mode)) return;
    setExport(mode);
    try {
      if (mode === "tous") await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const racine = mode === "un" ? apercu.current : lot.current;
      const feuilles = [...(racine?.querySelectorAll<HTMLElement>(".bulletin") ?? [])];
      await telechargerPdf(feuilles, mode === "un" ? nomPdf() : `${etat.simulation ? "simulations" : "bulletins"}-${etat.periode.mois}.pdf`);
      setAnnonce({ ok: true, texte: mode === "un" ? "PDF téléchargé : il est dans ton dossier Téléchargements." : `${feuilles.length} bulletins téléchargés dans un seul PDF.` });
    } catch (e) {
      console.error(e);
      setAnnonce({ ok: false, texte: "Le PDF n'a pas pu être généré. Utilise « Imprimer » puis « Enregistrer en PDF »." });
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
  const outil = "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40";

  return (
    <div style={variablesTheme(theme)} className="min-h-screen bg-neutral-50 text-neutral-700">
      {/* Barre d'application : page à part, outils toujours visibles */}
      <header className="no-print sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center gap-3 px-3 sm:px-5">
          <Link href="/" className="group flex items-center gap-2 rounded-xl py-1 pr-2" aria-label="Retour à l'accueil">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-neutral-400 transition group-hover:-translate-x-0.5 group-hover:text-neutral-800" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 18l-6-6 6-6" /></svg>
            <LogoMarque className="h-8 w-8" />
          </Link>
          <div className="min-w-0 border-l border-neutral-200 pl-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--b-primaire)]">{simulation ? "Simulation" : "Éditeur"}</p>
            <h1 className="font-display truncate text-[15px] font-semibold leading-tight text-neutral-950">
              {salarie.nom || "Bulletin"} · {libelleMois(etat.periode.mois)}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button className={outil} onClick={exporter} title="Exporter une sauvegarde (JSON)">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15V3m0 0L8 7m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">Exporter</span>
            </button>
            <button className={outil} onClick={() => fichier.current?.click()} title="Importer une sauvegarde (JSON)">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">Importer</span>
            </button>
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
            <span className="mx-1 hidden h-6 w-px bg-neutral-200 sm:block" />
            <button className={outil} onClick={() => imprimer("un")} title="Imprimer">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
              <span className="hidden md:inline">Imprimer</span>
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--b-primaire)] px-3 py-2 text-sm font-semibold text-[var(--b-sur-primaire)] shadow-sm transition hover:opacity-90 disabled:opacity-50 sm:px-4" disabled={export_ !== "aucun"} onClick={() => void telecharger("un")} title="Télécharger en PDF">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M12 12v6m0 0-3-3m3 3 3-3" /></svg>
              <span className="hidden sm:inline">{export_ === "un" ? "Génération…" : "Télécharger PDF"}</span>
            </button>
          </div>
        </div>

        {/* Barre d'état */}
        <div className="flex items-center gap-2 overflow-x-auto border-t border-neutral-100 px-3 py-1.5 text-[11px] text-neutral-500 sm:px-5">
          <span className="inline-flex shrink-0 items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{etat.salaries.length} salarié{etat.salaries.length > 1 ? "s" : ""}</span>
          <span className="text-neutral-300">·</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">Masse nette <strong className="font-semibold text-neutral-800">{fcfa([...resultats.values()].reduce((t, r) => t + r.netAPayer, 0))} FCFA</strong></span>
          <span className="text-neutral-300">·</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">Modèle <strong className="font-semibold text-neutral-800">{infoModele.nom}</strong></span>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />Sauvegardé automatiquement dans ton navigateur</span>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-3 pb-16 pt-6 sm:px-5 lg:grid-cols-[420px_1fr]">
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
              <button className="ml-auto rounded-full bg-neutral-950 px-3 py-1 font-medium text-white hover:bg-neutral-800 disabled:opacity-40" disabled={export_ !== "aucun"} onClick={() => void telecharger("tous")} title="Un bulletin par page, sans les retouches manuelles">
                {export_ === "tous" ? "Génération…" : `PDF ×${etat.salaries.length}`}
              </button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" onClick={() => imprimer("tous")} title="Imprimer un bulletin par page">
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
          {annonce && (
            <div role="status" className={`no-print apparition mb-4 flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4 text-sm ${annonce.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
              <Mascotte pose={annonce.ok ? "bravo" : "oups"} className="h-14 w-14 shrink-0" />
              <span className="flex-1 font-medium">{annonce.texte}</span>
              <button className="text-xs opacity-60 hover:opacity-100" onClick={() => setAnnonce(null)} aria-label="Fermer">✕</button>
            </div>
          )}
          {payant && (
            <div className="no-print mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-neutral-950 px-4 py-3 text-sm text-white">
              <span className="rounded-full bg-[var(--b-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">Premium</span>
              <span className="flex-1">
                {credits > 0
                  ? `${credits} crédit${credits > 1 ? "s" : ""} premium disponible${credits > 1 ? "s" : ""} : un crédit par bulletin imprimé ou téléchargé.`
                  : `Le modèle ${infoModele.nom} est en aperçu. Débloque son impression et son PDF pour ${prix(PRIX_PREMIUM)} par bulletin.`}
              </span>
              <button className="rounded-full bg-[var(--b-accent)] px-3 py-1 text-xs font-semibold text-[var(--b-sur-accent)] hover:opacity-90" onClick={() => setPaiementOuvert(true)}>
                {credits > 0 ? "Acheter plus" : "Débloquer"}
              </button>
              {credits === 0 && <button className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20" onClick={() => maj((e) => ({ ...e, modele: "classique" }))}>Revenir au gratuit</button>}
            </div>
          )}
          {paiementOuvert && <Paiement nomModele={infoModele.nom} suggestion={etat.salaries.length} onFermer={() => setPaiementOuvert(false)} />}
          <div className="apercu-cadre overflow-x-auto rounded-3xl border border-neutral-200 bg-neutral-200/50 p-4 sm:p-8 lg:sticky lg:top-28 lg:p-4 xl:p-6">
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
