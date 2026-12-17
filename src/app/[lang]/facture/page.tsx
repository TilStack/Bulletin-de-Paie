"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AjusteLargeur } from "@/components/AjusteLargeur";
import { EditeurFacture } from "@/components/facture/EditeurFacture";
import { FeuilleFacture } from "@/components/facture/FeuilleFacture";
import { useLangue } from "@/components/Langue";
import { LiensLegaux } from "@/components/LiensLegaux";
import { LogoMarque } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { Palettes } from "@/components/Palettes";
import { Reglages } from "@/components/Reglages";
import { calculerFacture, formatMontant } from "@/lib/facture/calcul";
import { CLE_FACTURES, decimalesDe, estEtatFacturesValide, etatFacturesInitial, nouvelleFacture, type EtatFactures } from "@/lib/facture/etat";
import { nouvelId } from "@/lib/etat";
import { chemin } from "@/lib/i18n";
import { telechargerPdf } from "@/lib/pdf";
import { themeValide, variablesTheme } from "@/lib/theme";

export default function PageFacture() {
  const { langue, t } = useLangue();
  const f_ = t.facture;
  const e_ = t.editeur;
  const [etat, setEtat] = useState<EtatFactures | null>(null);
  const [export_, setExport] = useState(false);
  const [annonce, setAnnonce] = useState<{ ok: boolean; texte: string } | null>(null);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  const fichierLogo = useRef<HTMLInputElement>(null);
  const apercu = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Chargement depuis le navigateur, après hydratation.
  useEffect(() => {
    let initial = etatFacturesInitial(langue);
    try {
      const brut = localStorage.getItem(CLE_FACTURES);
      if (brut) {
        const lu: unknown = JSON.parse(brut);
        if (estEtatFacturesValide(lu)) initial = lu;
      }
    } catch {
      /* stockage illisible : on repart de l'exemple */
    }
    setEtat(initial); // eslint-disable-line react-hooks/set-state-in-effect
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (etat) localStorage.setItem(CLE_FACTURES, JSON.stringify(etat));
  }, [etat]);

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

  const resultats = useMemo(() => {
    if (!etat) return new Map<string, ReturnType<typeof calculerFacture>>();
    const decimales = decimalesDe(etat);
    return new Map(etat.factures.map((f) => [f.id, calculerFacture(f.lignes, { decimales, acompte: f.acompte })]));
  }, [etat]);

  if (!etat) return <main className="grid min-h-screen place-items-center text-neutral-500">{e_.chargement}</main>;

  const maj = (f: (e: EtatFactures) => EtatFactures) => setEtat((e) => (e ? f(e) : e));
  const facture = etat.factures.find((f) => f.id === etat.selection) ?? etat.factures[0];
  const resultat = resultats.get(facture.id)!;
  const theme = themeValide(etat.theme);
  const dec = decimalesDe(etat);
  const montant = (n: number) => `${formatMontant(n, dec, langue)} ${etat.devise}`;
  // Toute modification du formulaire régénère l'aperçu et efface les retouches manuelles.
  const cleApercu = JSON.stringify([facture, etat.emetteur, etat.pays, etat.devise, etat.conditions, etat.mentions, etat.logo, langue]);
  const nomPdf = `${facture.numero.replace(/[^\p{L}\p{N}-]+/gu, "-") || "facture"}${facture.client.nom ? `-${facture.client.nom.trim().replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}` : ""}.pdf`;

  const imprimer = () => requestAnimationFrame(() => window.print());

  const telecharger = async () => {
    if (export_) return;
    setExport(true);
    try {
      const feuilles = [...(apercu.current?.querySelectorAll<HTMLElement>(".bulletin") ?? [])];
      await telechargerPdf(feuilles, nomPdf);
      setAnnonce({ ok: true, texte: f_.pdfUn });
    } catch (e) {
      console.error(e);
      setAnnonce({ ok: false, texte: e_.pdfEchec });
    } finally {
      setExport(false);
    }
  };

  const exporter = () => {
    const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `factures-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importer = async (fi: File) => {
    try {
      const lu: unknown = JSON.parse(await fi.text());
      if (!estEtatFacturesValide(lu)) throw new Error();
      setEtat(lu);
    } catch {
      window.alert(f_.fichierInvalide);
    }
  };

  const lireLogo = (fi: File) => {
    if (fi.size > 500_000) {
      window.alert(f_.logoTrop);
      return;
    }
    const r = new FileReader();
    r.onload = () => maj((e) => ({ ...e, logo: String(r.result) }));
    r.readAsDataURL(fi);
  };

  const ajouter = () =>
    maj((e) => {
      const f = nouvelleFacture(e);
      return { ...e, factures: [f, ...e.factures], selection: f.id };
    });

  const dupliquer = () =>
    maj((e) => {
      const base = nouvelleFacture(e);
      const f = { ...structuredClone(facture), id: base.id, numero: base.numero, date: base.date, echeance: base.echeance, lignes: facture.lignes.map((l) => ({ ...l, id: nouvelId() })) };
      return { ...e, factures: [f, ...e.factures], selection: f.id };
    });

  const supprimer = () => {
    if (etat.factures.length === 1 || !window.confirm(f_.confirmerSupprimer(facture.numero))) return;
    maj((e) => {
      const reste = e.factures.filter((f) => f.id !== facture.id);
      return { ...e, factures: reste, selection: reste[0].id };
    });
  };

  const outil = "items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40";
  const elementMenu = "flex w-full rounded-xl px-3 py-2.5 text-left text-sm text-neutral-800 hover:bg-neutral-50";

  return (
    <div style={variablesTheme(theme)} className="theme-site min-h-screen bg-neutral-50 text-neutral-700">
      <header className="no-print sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center gap-2 px-2 sm:gap-3 sm:px-5">
          <Link href={chemin(langue, "/")} className="group flex shrink-0 items-center gap-1.5 rounded-xl py-1 pr-1 sm:gap-2 sm:pr-2" aria-label={e_.retourAccueil}>
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-neutral-400 transition group-hover:-translate-x-0.5 group-hover:text-neutral-800" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 18l-6-6 6-6" /></svg>
            <LogoMarque className="h-8 w-8" />
          </Link>
          <div className="min-w-0 flex-1 border-l border-neutral-200 pl-2.5 sm:pl-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--b-texte-primaire)]">{f_.editeur}</p>
            <h1 className="font-display truncate text-[15px] font-semibold leading-tight text-neutral-950">
              {facture.numero}{facture.client.nom ? ` · ${facture.client.nom}` : ""}
            </h1>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            <Link href={chemin(langue, "/creer")} className={`${outil} hidden md:inline-flex`}>{f_.versBulletins}</Link>
            <span className="mx-1 hidden h-6 w-px bg-neutral-200 md:block" />
            <button className={`${outil} hidden sm:inline-flex`} onClick={exporter} title={f_.exporterTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15V3m0 0L8 7m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">{e_.exporter}</span>
            </button>
            <button className={`${outil} hidden sm:inline-flex`} onClick={() => fichier.current?.click()} title={f_.importerTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
              <span className="hidden lg:inline">{e_.importer}</span>
            </button>
            <input
              ref={fichier}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const fi = e.target.files?.[0];
                if (fi) void importer(fi);
                e.target.value = "";
              }}
            />
            <span className="mx-1 hidden h-6 w-px bg-neutral-200 sm:block" />
            <Reglages className="hidden sm:flex" />
            <button className={`${outil} hidden sm:inline-flex`} onClick={imprimer} title={e_.imprimer}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
              <span className="hidden lg:inline">{e_.imprimer}</span>
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--b-primaire)] px-3 py-2 text-sm font-semibold text-[var(--b-sur-primaire)] shadow-sm transition hover:opacity-90 disabled:opacity-50 sm:px-4" disabled={export_} onClick={() => void telecharger()} title={e_.telechargerPdfTitre}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M12 12v6m0 0-3-3m3 3 3-3" /></svg>
              <span className="hidden min-[400px]:inline lg:hidden">{export_ ? "…" : "PDF"}</span>
              <span className="hidden lg:inline">{export_ ? e_.generation : e_.telechargerPdf}</span>
            </button>
            <div ref={menu} className="relative sm:hidden">
              <button type="button" className="grid h-9 w-9 place-items-center rounded-xl text-neutral-700 hover:bg-neutral-100" aria-expanded={menuOuvert} aria-label={t.commun.plus} onClick={() => setMenuOuvert((o) => !o)}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" /></svg>
              </button>
              {menuOuvert && (
                <div className="apparition absolute right-0 top-11 z-10 w-56 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.3)]">
                  <button type="button" className={elementMenu} onClick={() => { setMenuOuvert(false); exporter(); }}>{f_.exporterTitre}</button>
                  <button type="button" className={elementMenu} onClick={() => { setMenuOuvert(false); fichier.current?.click(); }}>{f_.importerTitre}</button>
                  <button type="button" className={elementMenu} onClick={() => { setMenuOuvert(false); imprimer(); }}>{e_.imprimer}</button>
                  <Link className={elementMenu} href={chemin(langue, "/creer")}>{f_.versBulletins}</Link>
                  <div className="mt-1 flex justify-center border-t border-neutral-100 pt-2">
                    <Reglages />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-neutral-100 px-3 py-1.5 text-[11px] text-neutral-500 sm:px-5">
          <span className="inline-flex shrink-0 items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{f_.compte(etat.factures.length)}</span>
          <span className="text-neutral-300">·</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">{f_.totalTtc} <strong className="font-semibold text-neutral-800">{montant(resultat.totalTTC)}</strong></span>
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 md:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />{f_.sauvegarde}</span>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-3 pb-28 pt-4 sm:px-5 sm:pt-6 lg:grid-cols-[minmax(340px,420px)_1fr] lg:pb-16 xl:grid-cols-[440px_1fr]">
        <aside id="saisie" className="no-print min-w-0 scroll-mt-28 space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-neutral-900">{f_.factures}</h2>
              <button className="text-xs font-medium text-[var(--b-texte-primaire)] hover:underline" onClick={ajouter}>{f_.nouvelle}</button>
            </div>
            <ul className="max-h-56 space-y-1 overflow-y-auto">
              {etat.factures.map((f) => {
                const actif = f.id === facture.id;
                return (
                  <li key={f.id}>
                    <button
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${actif ? "bg-[var(--b-teinte)] font-medium text-neutral-900 ring-1 ring-[var(--b-ligne)]" : "hover:bg-neutral-50"}`}
                      onClick={() => maj((e) => ({ ...e, selection: f.id }))}
                    >
                      <span className="min-w-0 truncate"><span className="font-mono text-xs">{f.numero}</span>{f.client.nom && <span className="text-neutral-500"> · {f.client.nom}</span>}</span>
                      <span className="shrink-0 tabular-nums text-xs text-neutral-500">{formatMontant(resultats.get(f.id)?.netAPayer ?? 0, dec, langue)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-neutral-100 pt-3 text-xs">
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400" onClick={dupliquer}>{f_.dupliquer}</button>
              <button className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400 disabled:opacity-40" disabled={etat.factures.length === 1} onClick={supprimer}>{f_.supprimer}</button>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-xs shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:px-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-neutral-300 bg-neutral-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- logo en data URL */}
              {etat.logo ? <img src={etat.logo} alt={f_.logo} className="h-9 w-9 object-contain" /> : <svg viewBox="0 0 24 24" className="h-5 w-5 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>}
            </span>
            <p className="flex-1 font-medium text-neutral-800">{f_.logo}</p>
            <button type="button" className="rounded-full border border-neutral-200 px-3 py-1 hover:border-neutral-400" onClick={() => fichierLogo.current?.click()}>{etat.logo ? f_.logoChanger : f_.logoAjouter}</button>
            {etat.logo && <button type="button" className="text-neutral-400 hover:text-neutral-800" aria-label={f_.logoRetirer} title={f_.logoRetirer} onClick={() => maj((e) => ({ ...e, logo: undefined }))}>✕</button>}
            <input
              ref={fichierLogo}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const fi = e.target.files?.[0];
                if (fi) lireLogo(fi);
                e.target.value = "";
              }}
            />
          </div>

          <EditeurFacture etat={etat} facture={facture} maj={maj} />

          <Palettes theme={theme} onChange={(th) => maj((e) => ({ ...e, theme: th }))} />

          <button className="w-full rounded-full px-3 py-2 text-xs text-neutral-400 hover:bg-neutral-50 hover:text-neutral-700" onClick={() => window.confirm(f_.confirmerReinitialiser) && setEtat(etatFacturesInitial(langue))}>
            {f_.reinitialiser}
          </button>
        </aside>

        <main id="apercu" className="min-w-0 scroll-mt-28">
          <div className="no-print mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--b-primaire)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--b-sur-primaire)]">{e_.apercu}</span>
            <span className="text-xs text-neutral-500">{f_.apercuAide}</span>
          </div>
          {annonce && (
            <div role="status" className={`no-print apparition mb-4 flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4 text-sm ${annonce.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
              <Mascotte pose={annonce.ok ? "bravo" : "oups"} className="h-14 w-14 shrink-0" />
              <span className="flex-1 font-medium">{annonce.texte}</span>
              <button className="text-xs opacity-60 hover:opacity-100" onClick={() => setAnnonce(null)} aria-label={t.commun.fermer}>✕</button>
            </div>
          )}
          <div className="apercu-cadre rounded-2xl border border-neutral-200 bg-neutral-200/50 p-2 min-[400px]:p-3 sm:rounded-3xl sm:p-6 lg:sticky lg:top-28 lg:p-4 xl:p-6">
            <AjusteLargeur ref={apercu}>
              <FeuilleFacture key={cleApercu} etat={etat} facture={facture} resultat={resultat} theme={theme} langue={langue} />
            </AjusteLargeur>
          </div>
        </main>
      </div>

      <footer className="no-print border-t border-neutral-100 px-4 py-6 pb-24 text-center text-xs text-neutral-400 lg:pb-6">
        {f_.pied}
        <LiensLegaux className="mt-2 justify-center" />
      </footer>

      <nav className="no-print fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-md items-center gap-1 rounded-full border border-neutral-200 bg-white/90 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.3)] backdrop-blur lg:hidden" aria-label={e_.apercu}>
        <a href="#saisie" className="flex-1 rounded-full px-4 py-2.5 text-center text-sm font-medium text-neutral-700 hover:bg-neutral-100">{t.commun.voirSaisie}</a>
        <a href="#apercu" className="flex flex-[1.4] items-center justify-center gap-2 rounded-full bg-[var(--b-primaire)] px-4 py-2.5 text-sm font-semibold text-[var(--b-sur-primaire)]">
          {t.commun.voirApercu}
          <span className="tabular-nums opacity-80">{formatMontant(resultat.netAPayer, dec, langue)}</span>
        </a>
      </nav>
    </div>
  );
}
