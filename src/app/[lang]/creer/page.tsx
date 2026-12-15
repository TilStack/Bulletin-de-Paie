"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChoixModele } from "@/components/ChoixModele";
import { modeleParId } from "@/components/modeles";
import { telechargerPdf } from "@/lib/pdf";
import { premiumDebloque } from "@/lib/premium";
import { Editeur } from "@/components/Editeur";
import { calculerPour } from "@/lib/bulletin";
import { CLE_STOCKAGE, deviseDe, estEtatValide, paysDe, etatInitial, nouveauSalarie, nouvelId, type EtatApp } from "@/lib/etat";
import { fcfa, libelleMois } from "@/lib/format";
import { PAIEMENT_ACTIF, PRIX_MODELE, prix } from "@/lib/prix";
import { Palettes } from "@/components/Palettes";
import { Paiement } from "@/components/Paiement";
import { FournisseurBulletin } from "@/components/modeles/contexte";
import { LogoMarque } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { CLE_LICENCES, ajouterLicence, estModelePremium, licencePour, lireLicences, type Licence } from "@/lib/licence";
import { themeValide, variablesTheme } from "@/lib/theme";
import { useLangue } from "@/components/Langue";
import { Reglages } from "@/components/Reglages";
import { AjusteLargeur } from "@/components/AjusteLargeur";
import { LiensLegaux } from "@/components/LiensLegaux";
import { chemin, localeDe } from "@/lib/i18n";


export default function Page() {
  const { langue, t } = useLangue();
  const e_ = t.editeur;
  const [etat, setEtat] = useState<EtatApp | null>(null);
  const [impression, setImpression] = useState<"un" | "tous">("un");
  const fichier = useRef<HTMLInputElement>(null);
  const apercu = useRef<HTMLDivElement>(null);
  const lot = useRef<HTMLDivElement>(null);
  const [export_, setExport] = useState<"aucun" | "un" | "tous">("aucun");
  const [licences, setLicencesBrut] = useState<Licence[]>([]);
  const [copie, setCopie] = useState(false);
  const [paiementOuvert, setPaiementOuvert] = useState(false);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // Le menu « plus » se ferme au toucher en dehors ou avec Échap.
  useEffect(() => {
    if (!menuOuvert) return;
    const dehors = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setMenuOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setMenuOuvert(false);
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [menuOuvert]);
  const [annonce, setAnnonce] = useState<{ ok: boolean; texte: string } | null>(null);

  const ajouter = (l: Licence) => {
    const liste = ajouterLicence(lireLicences(), l);
    setLicencesBrut(liste);
    localStorage.setItem(CLE_LICENCES, JSON.stringify(liste));
  };

  // Retour de la page de paiement : ?reference=… → vérification serveur → code de licence.
  useEffect(() => {
    setLicencesBrut(lireLicences()); // eslint-disable-line react-hooks/set-state-in-effect
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    window.history.replaceState(null, "", window.location.pathname);
    void (async () => {
      try {
        const rep = await fetch("/api/paiement/verifier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference }) });
        const d = (await rep.json()) as { modele?: unknown; code?: string; erreur?: string };
        if (!rep.ok || !estModelePremium(d.modele) || !d.code) throw new Error(d.erreur ?? e_.paiementNonConfirme);
        const modele = d.modele;
        ajouter({ modele, code: d.code });
        setEtat((e) => (e ? { ...e, modele } : e));
        setAnnonce({ ok: true, texte: e_.paiementConfirme(t.modeles[modele].nom) });
      } catch (e) {
        setAnnonce({ ok: false, texte: e instanceof Error ? e.message : e_.paiementNonConfirme });
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (!etat) return <main className="grid min-h-screen place-items-center text-neutral-500">{e_.chargement}</main>;

  const maj = (f: (e: EtatApp) => EtatApp) => setEtat((e) => (e ? f(e) : e));
  const licence = licencePour(licences, etat.modele);
  const payant = modeleParId(etat.modele).premium && !premiumDebloque() && !licence;
  const copierCode = () => {
    if (!licence) return;
    void navigator.clipboard?.writeText(licence.code).then(() => {
      setCopie(true);
      setTimeout(() => setCopie(false), 1800);
    });
  };
  /** Un modèle premium non acheté reste en aperçu : impression et export ouvrent l'achat. */
  const autorise = (): boolean => {
    if (!payant) return true;
    if (PAIEMENT_ACTIF) setPaiementOuvert(true);
    else setAnnonce({ ok: false, texte: e_.paiementBientot(nomModele) });
    return false;
  };
  const salarie = etat.salaries.find((s) => s.id === etat.selection) ?? etat.salaries[0];
  const resultat = resultats.get(salarie.id)!;
  // Toute modification du formulaire régénère l'aperçu et efface les retouches manuelles.
  const cleApercu = JSON.stringify([etat.employeur, etat.periode, salarie, etat.modele, etat.simulation, etat.logo, etat.pays, etat.devise, etat.cotisations]);

  const imprimer = (mode: "un" | "tous") => {
    if (!autorise()) return;
    setImpression(mode);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  const nomPdf = (s = salarie) =>
    `${etat.simulation ? "simulation" : "bulletin"}-${etat.periode.mois}-${s.nom.trim().replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "salarie"}.pdf`;

  const telecharger = async (mode: "un" | "tous") => {
    if (export_ !== "aucun" || !autorise()) return;
    setExport(mode);
    try {
      if (mode === "tous") await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const racine = mode === "un" ? apercu.current : lot.current;
      const feuilles = [...(racine?.querySelectorAll<HTMLElement>(".bulletin") ?? [])];
      await telechargerPdf(feuilles, mode === "un" ? nomPdf() : `${etat.simulation ? "simulations" : "bulletins"}-${etat.periode.mois}.pdf`);
      setAnnonce({ ok: true, texte: mode === "un" ? e_.pdfUn : e_.pdfTous(feuilles.length) });
    } catch (e) {
      console.error(e);
      setAnnonce({ ok: false, texte: e_.pdfEchec });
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
      window.alert(e_.fichierInvalide);
    }
  };

  const ajouterSalarie = () => {
    const s = nouveauSalarie();
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const dupliquerSalarie = () => {
    const s = { ...structuredClone(salarie), id: nouvelId(), nom: `${salarie.nom} ${e_.copie}` };
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const supprimerSalarie = () => {
    if (etat.salaries.length === 1) return;
    if (!window.confirm(e_.confirmerSupprimer(salarie.nom))) return;
    maj((e) => {
      const reste = e.salaries.filter((s) => s.id !== salarie.id);
      return { ...e, salaries: reste, selection: reste[0].id };
    });
  };

  const theme = themeValide(etat.theme);
  const infoModele = modeleParId(etat.modele);
  const nomModele = t.modeles[infoModele.id].nom;
  const Modele = infoModele.composant;
  const simulation = !!etat.simulation;
  const premiumLibre = premiumDebloque();
  const outil = "items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40";

  return (
    <div style={variablesTheme(theme)} className="theme-site min-h-screen bg-neutral-50 text-neutral-700">
      {/* Barre d'application : page à part, outils toujours visibles */}
      <header className="no-print sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center gap-2 px-2 sm:gap-3 sm:px-5">
          <Link href={chemin(langue, "/")} className="group flex shrink-0 items-center gap-1.5 rounded-xl py-1 pr-1 sm:gap-2 sm:pr-2" aria-label={e_.retourAccueil}>
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-neutral-400 transition group-hover:-translate-x-0.5 group-hover:text-neutral-800" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 18l-6-6 6-6" /></svg>
            <LogoMarque className="h-8 w-8" />
          </Link>
          <div className="min-w-0 flex-1 border-l border-neutral-200 pl-2.5 sm:pl-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--b-texte-primaire)]">{simulation ? e_.simulation : e_.editeur}</p>
            <h1 className="font-display truncate text-[15px] font-semibold leading-tight text-neutral-950">
              {salarie.nom || e_.bulletin} · {libelleMois(etat.periode.mois, localeDe(langue))}
            </h1>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button className={`${outil} hidden sm:inline-flex`} onClick={exporter} title={e_.exporterTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15V3m0 0L8 7m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">{e_.exporter}</span>
            </button>
            <button className={`${outil} hidden sm:inline-flex`} onClick={() => fichier.current?.click()} title={e_.importerTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">{e_.importer}</span>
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
            <Reglages className="hidden sm:flex" />
            <button className={`${outil} hidden sm:inline-flex`} onClick={() => imprimer("un")} title={e_.imprimer}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
              <span className="hidden lg:inline">{e_.imprimer}</span>
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--b-primaire)] px-3 py-2 text-sm font-semibold text-[var(--b-sur-primaire)] shadow-sm transition hover:opacity-90 disabled:opacity-50 sm:px-4" disabled={export_ !== "aucun"} onClick={() => void telecharger("un")} title={e_.telechargerPdfTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M12 12v6m0 0-3-3m3 3 3-3" /></svg>
              <span className="hidden min-[400px]:inline lg:hidden">{export_ === "un" ? "…" : "PDF"}</span>
              <span className="hidden lg:inline">{export_ === "un" ? e_.generation : e_.telechargerPdf}</span>
            </button>
            {/* Petits écrans : les autres outils passent dans un menu */}
            <div ref={menu} className="relative sm:hidden">
              <button type="button" className="grid h-9 w-9 place-items-center rounded-xl text-neutral-700 hover:bg-neutral-100" aria-expanded={menuOuvert} aria-label={t.commun.plus} onClick={() => setMenuOuvert((o) => !o)}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" /></svg>
              </button>
              {menuOuvert && (
                <>
                  <div className="apparition absolute right-0 top-11 z-10 w-56 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.3)]">
                    <button type="button" className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm text-neutral-800 hover:bg-neutral-50" onClick={() => { setMenuOuvert(false); exporter(); }}>{e_.exporterTitre}</button>
                    <button type="button" className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm text-neutral-800 hover:bg-neutral-50" onClick={() => { setMenuOuvert(false); fichier.current?.click(); }}>{e_.importerTitre}</button>
                    <button type="button" className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm text-neutral-800 hover:bg-neutral-50" onClick={() => { setMenuOuvert(false); imprimer("un"); }}>{e_.imprimer}</button>
                    <button type="button" className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm text-neutral-800 hover:bg-neutral-50" onClick={() => { setMenuOuvert(false); imprimer("tous"); }}>{e_.imprimerTous}</button>
                    <div className="mt-1 flex justify-center border-t border-neutral-100 pt-2">
                      <Reglages />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Barre d'état */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-neutral-100 px-3 py-1.5 text-[11px] text-neutral-500 sm:px-5">
          <span className="inline-flex shrink-0 items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{e_.salariesCompte(etat.salaries.length)}</span>
          <span className="text-neutral-300">·</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">{e_.masseNette} <strong className="font-semibold text-neutral-800">{fcfa([...resultats.values()].reduce((t, r) => t + r.netAPayer, 0))} {deviseDe(etat)}</strong></span>
          <span className="hidden text-neutral-300 min-[420px]:inline">·</span>
          <span className="hidden shrink-0 items-center gap-1.5 min-[420px]:inline-flex">{e_.modele} <strong className="font-semibold text-neutral-800">{nomModele}</strong></span>
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 md:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />{e_.sauvegarde}</span>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-3 pb-28 pt-4 sm:px-5 sm:pt-6 lg:grid-cols-[minmax(340px,400px)_1fr] lg:pb-16 xl:grid-cols-[420px_1fr]">
        <aside id="saisie" className="no-print min-w-0 scroll-mt-28 space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-neutral-900">{e_.salaries}</h2>
              <button className="text-xs font-medium text-[var(--b-texte-primaire)] hover:underline" onClick={ajouterSalarie}>{e_.ajouter}</button>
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
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400" onClick={dupliquerSalarie}>{e_.dupliquer}</button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" disabled={etat.salaries.length === 1} onClick={supprimerSalarie}>{e_.supprimer}</button>
              <button className="ml-auto rounded-full bg-neutral-950 px-3 py-1 font-medium text-white hover:bg-neutral-800 disabled:opacity-40" disabled={export_ !== "aucun"} onClick={() => void telecharger("tous")} title={e_.pdfTousTitre}>
                {export_ === "tous" ? e_.generation : `PDF ×${etat.salaries.length}`}
              </button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" onClick={() => imprimer("tous")} title={e_.imprimerTousTitre}>
                {e_.imprimerTous}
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
            onClick={() => window.confirm(e_.confirmerReinitialiser) && setEtat(etatInitial())}
          >
            {e_.reinitialiser}
          </button>
        </aside>

        <main id="apercu" className="min-w-0 scroll-mt-28">
          <div className="no-print mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--b-primaire)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--b-sur-primaire)]">{e_.apercu}</span>
            <span className="text-xs text-neutral-500">{e_.apercuAide}{langue !== "fr" && ` ${e_.documentFrancais}`}</span>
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
              <button className="text-xs opacity-60 hover:opacity-100" onClick={() => setAnnonce(null)} aria-label={t.commun.fermer}>✕</button>
            </div>
          )}
          {payant && (
            <div className="no-print mb-4 flex flex-wrap items-center gap-3 rounded-2xl surface-sombre px-4 py-3 text-sm text-white">
              <span className="rounded-full bg-[var(--b-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">{t.commun.premium}</span>
              {PAIEMENT_ACTIF ? (
                <>
                  <span className="flex-1">{e_.modeleEnApercu(nomModele, prix(PRIX_MODELE))}</span>
                  <button className="rounded-full bg-[var(--b-accent)] px-3 py-1 text-xs font-semibold text-[var(--b-sur-accent)] hover:opacity-90" onClick={() => setPaiementOuvert(true)}>{e_.debloquer}</button>
                  <button className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20" onClick={() => setPaiementOuvert(true)}>{e_.jaiUnCode}</button>
                </>
              ) : (
                <>
                  <span className="flex-1">{e_.paiementBientot(nomModele)}</span>
                  <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold text-[var(--b-accent)]">{t.commun.bientot}</span>
                </>
              )}
              <button className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20" onClick={() => maj((e) => ({ ...e, modele: "classique" }))}>{e_.revenirGratuit}</button>
            </div>
          )}
          {licence && (
            <div className="no-print mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              <span>{e_.modeleDebloque(nomModele)}</span>
              <button
                type="button"
                title={e_.copier}
                onClick={copierCode}
                className="select-all rounded-lg border border-emerald-300 bg-white px-3 py-1 font-mono text-base font-semibold tracking-wider text-emerald-950 transition hover:border-emerald-500"
              >
                {licence.code}
              </button>
              <button type="button" onClick={copierCode} className="ml-auto rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-800">
                {copie ? `✓ ${e_.codeCopie}` : e_.copier}
              </button>
            </div>
          )}
          {paiementOuvert && PAIEMENT_ACTIF && estModelePremium(etat.modele) && (
            <Paiement
              modele={etat.modele}
              nomModele={nomModele}
              onFermer={() => setPaiementOuvert(false)}
              onLicence={(l) => {
                ajouter(l);
                maj((e) => ({ ...e, modele: l.modele }));
                setPaiementOuvert(false);
                setAnnonce({ ok: true, texte: t.paiement.restaure(t.modeles[l.modele].nom) });
              }}
            />
          )}
          <FournisseurBulletin pays={paysDe(etat)} devise={deviseDe(etat)}>
          <div className="apercu-cadre rounded-2xl border border-neutral-200 bg-neutral-200/50 p-2 min-[400px]:p-3 sm:rounded-3xl sm:p-6 lg:sticky lg:top-28 lg:p-4 xl:p-6">
            <AjusteLargeur ref={apercu} className={impression === "tous" ? "hidden" : ""}>
              <Modele key={cleApercu} theme={theme} simulation={simulation} logo={etat.logo} employeur={etat.employeur} periode={etat.periode} salarie={salarie} resultat={resultat} />
            </AjusteLargeur>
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
          </FournisseurBulletin>
        </main>
      </div>

      <footer className="no-print border-t border-neutral-100 px-4 py-6 pb-24 text-center text-xs text-neutral-400 lg:pb-6">
        {e_.pied}
        <LiensLegaux className="mt-2 justify-center" />
      </footer>

      {/* Petits écrans : passer d'un geste de la saisie à l'aperçu */}
      <nav className="no-print fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-md items-center gap-1 rounded-full border border-neutral-200 bg-white/90 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.3)] backdrop-blur lg:hidden" aria-label={e_.apercu}>
        <a href="#saisie" className="flex-1 rounded-full px-4 py-2.5 text-center text-sm font-medium text-neutral-700 hover:bg-neutral-100">{t.commun.voirSaisie}</a>
        <a href="#apercu" className="flex flex-[1.4] items-center justify-center gap-2 rounded-full bg-[var(--b-primaire)] px-4 py-2.5 text-sm font-semibold text-[var(--b-sur-primaire)]">
          {t.commun.voirApercu}
          <span className="tabular-nums opacity-80">{fcfa(resultat.netAPayer)}</span>
        </a>
      </nav>
    </div>
  );
}
