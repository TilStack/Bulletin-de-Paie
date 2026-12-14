import type { Metadata } from "next";
import { HautDePage } from "@/components/HautDePage";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Reglages } from "@/components/Reglages";
import { chemin, dictionnaire, estLangue, localeDe, type Langue } from "@/lib/i18n";
import { PAGES_LEGALES, documentsLegaux, type IdLegal } from "@/lib/i18n/legal";
import { PRIX_MODELE, prix } from "@/lib/prix";
import { MISE_A_JOUR_LEGALE } from "@/lib/site";
import { palettes, variablesTheme } from "@/lib/theme";

const langueDe = (lang: string): Langue => (estLangue(lang) ? lang : "fr");

export async function metadataLegale(params: Promise<{ lang: string }>, id: IdLegal): Promise<Metadata> {
  const langue = langueDe((await params).lang);
  const doc = documentsLegaux(langue, prix(PRIX_MODELE))[id];
  return { title: `${doc.titre} · Bulletin de Paie`, description: doc.intro };
}

/** Page légale (mentions, CGV, confidentialité), rendue côté serveur dans la langue de l'adresse. */
export async function PageLegale({ params, id }: { params: Promise<{ lang: string }>; id: IdLegal }) {
  const langue = langueDe((await params).lang);
  const t = dictionnaire(langue);
  const docs = documentsLegaux(langue, prix(PRIX_MODELE));
  const doc = docs[id];
  const maj = new Date(MISE_A_JOUR_LEGALE).toLocaleDateString(localeDe(langue), { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={variablesTheme(palettes[0])} className="theme-site min-h-screen bg-white text-neutral-700">
      <header className="sticky top-0 z-20 px-3 pt-3 sm:px-4">
        <nav className="mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <Link href={chemin(langue, "/")} className="mr-auto" aria-label={t.commun.accueil}>
            <Logo />
          </Link>
          <Reglages />
          <Link href={chemin(langue, "/creer")} className="hidden rounded-full bg-[var(--b-primaire)] px-4 py-2 text-sm font-medium text-[var(--b-sur-primaire)] hover:opacity-90 sm:inline-flex">
            {t.commun.creerBulletin}
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:pt-14">
        <nav aria-label={t.legal.autres} className="flex flex-wrap gap-2 text-sm">
          {PAGES_LEGALES.map((p) => (
            <Link
              key={p}
              href={chemin(langue, `/${p}`)}
              aria-current={p === id ? "page" : undefined}
              className={`rounded-full border px-3.5 py-1.5 ${p === id ? "border-[var(--b-texte-primaire)] bg-[var(--b-teinte)] font-medium text-neutral-900" : "border-neutral-200 text-neutral-600 hover:border-neutral-400"}`}
            >
              {docs[p].court}
            </Link>
          ))}
        </nav>
        <h1 className="font-display mt-8 text-balance text-[32px] font-semibold leading-tight tracking-[-0.02em] text-neutral-950 sm:text-4xl">{doc.titre}</h1>
        <p className="mt-2 text-sm text-neutral-400">{t.legal.miseAJour(maj)}</p>
        <p className="mt-5 text-lg leading-relaxed text-neutral-600">{doc.intro}</p>
        <div className="mt-10 space-y-8">
          {doc.sections.map((s, i) => (
            <section key={s.titre}>
              <h2 className="font-display text-xl font-semibold text-neutral-950">
                <span className="mr-2 text-[var(--b-texte-primaire)]">{i + 1}.</span>
                {s.titre}
              </h2>
              {s.texte.map((x) => (
                <p key={x} className="mt-2 leading-relaxed">{x}</p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <HautDePage />
    </div>
  );
}
