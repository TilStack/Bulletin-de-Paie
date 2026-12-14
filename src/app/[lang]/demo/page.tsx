import type { Metadata } from "next";
import { HautDePage } from "@/components/HautDePage";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { palettes, variablesTheme } from "@/lib/theme";
import { LecteurDemo } from "./LecteurDemo";
import { Reglages } from "@/components/Reglages";
import { LiensLegaux } from "@/components/LiensLegaux";
import { chemin, dictionnaire, estLangue, type Langue } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/demo">): Promise<Metadata> {
  const { lang } = await params;
  const t = dictionnaire(estLangue(lang) ? lang : "fr").meta;
  return { title: t.demoTitre, description: t.demoDescription };
}

export default async function Demo({ params }: PageProps<"/[lang]/demo">) {
  const { lang } = await params;
  const langue: Langue = estLangue(lang) ? lang : "fr";
  const t = dictionnaire(langue);
  const d = t.demo;
  const creer = chemin(langue, "/creer");
  return (
    <div style={variablesTheme(palettes[0])} className="theme-site min-h-screen bg-white text-neutral-700">
      <header className="entree sticky top-0 z-20 px-3 pt-3 sm:px-4" style={{ "--d": "0s" } as React.CSSProperties}>
        <nav className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <Link href={chemin(langue, "/")} className="mr-auto" aria-label={t.commun.accueil}>
            <Logo />
          </Link>
          <Link href={chemin(langue, "/")} className="hidden rounded-full px-3.5 py-2 text-sm text-neutral-600 hover:text-neutral-900 sm:inline-flex">{t.commun.accueil}</Link>
          <Reglages />
          <Link href={creer} className="hidden rounded-full bg-[var(--b-primaire)] px-4 py-2 text-sm font-medium text-[var(--b-sur-primaire)] hover:opacity-90 min-[420px]:inline-flex">{t.commun.creerBulletin}</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:pb-20 sm:pt-12">
        <div className="entree mx-auto max-w-2xl text-center" style={{ "--d": "0.08s" } as React.CSSProperties}>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">{d.badge}</span>
          <h1 className="font-display mt-4 text-balance text-[32px] font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-5xl">{d.titre}</h1>
          <p className="mt-4 text-base text-neutral-500 sm:text-lg">{d.texte}</p>
          {d.noteLangue && <p className="mt-2 text-sm text-neutral-400">{d.noteLangue}</p>}
        </div>

        <div className="entree mt-10" style={{ "--d": "0.16s" } as React.CSSProperties}>
          <LecteurDemo />
        </div>

        <section className="mt-12 grid items-center gap-10 rounded-[28px] bg-neutral-50 p-5 sm:mt-16 sm:p-12 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-neutral-950">{d.etapesTitre}</h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2">
              {d.chapitres.slice(0, -1).map((c, i) => (
                <li key={c.titre} className="flex gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-sm leading-relaxed">
                  <span className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--b-primaire)] text-[13px] font-semibold text-[var(--b-sur-primaire)]">{i + 1}</span>
                  <span>
                    <strong className="block text-neutral-900">{c.titre}</strong>
                    {c.detail}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col items-center text-center">
            <Mascotte pose="salut" className="h-40 w-40" />
            <p className="font-display mt-2 text-xl font-semibold text-neutral-950">{d.aToi}</p>
            <Link href={creer} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--b-primaire)] px-6 py-3 font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:-translate-y-0.5">
              {t.commun.creerMonBulletin}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
            </Link>
          </div>
        </section>
      </main>
      <HautDePage />
      <footer className="border-t border-neutral-100 py-6">
        <LiensLegaux className="mx-auto max-w-6xl justify-center px-4 text-xs text-neutral-400" />
      </footer>
    </div>
  );
}
