import Link from "next/link";
import { Miniature } from "@/components/Miniature";
import { palettes, variablesTheme } from "@/lib/theme";
import { fcfa } from "@/lib/format";
import { resultatExemple, salarieExemple } from "@/lib/exemple";
import { Logo } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { PAIEMENT_ACTIF, PRIX_MODELE, prix } from "@/lib/prix";
import type { IdModele } from "@/components/modeles";
import { Reglages } from "@/components/Reglages";
import { MenuMobile } from "@/components/MenuMobile";
import { LiensLegaux } from "@/components/LiensLegaux";
import { HautDePage } from "@/components/HautDePage";
import { chemin, dictionnaire, estLangue, type Langue } from "@/lib/i18n";

const DEPOT = "https://github.com/TilStack/Bulletin-de-Paie";
const violet = palettes[0];
const corail = palettes[1];
const cameroun = palettes[2];
const nuit = palettes[5];
const ocean = palettes[3];
const foret = palettes[4];
const prune = palettes[6];
const sobre = palettes[7];

function Icone({ d }: { d: string }) {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--b-teinte)] text-[var(--b-texte-primaire)]">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

function BoutonCreer({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-full bg-[var(--b-primaire)] px-6 py-3 text-[15px] font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:-translate-y-0.5 hover:opacity-95 ${className}`}
    >
      {children}
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
    </Link>
  );
}

function Coche({ clair = false }: { clair?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`mt-0.5 h-4 w-4 shrink-0 ${clair ? "text-[var(--b-accent)]" : "text-[var(--b-texte-primaire)]"}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

const vitrine: [IdModele, boolean, (typeof palettes)[number]][] = [
  ["classique", false, violet],
  ["elegance", true, prune],
  ["compact", false, ocean],
  ["graphique", true, nuit],
  ["epure", false, sobre],
  ["moderne", true, corail],
  ["administratif", false, foret],
  ["prestige", true, cameroun],
];

const icones = [
  "M4 4h16v16H4zM8 8h8M8 12h3m2 0h3M8 16h3m2 0h3",
  "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  "M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5S13.3 15 14.5 15H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01",
  "M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3",
  "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3zM9 12l2 2 4-4",
];

export default async function Accueil({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const langue: Langue = estLangue(lang) ? lang : "fr";
  const t = dictionnaire(langue);
  const a = t.accueil;
  const creer = chemin(langue, "/creer");
  const demo = chemin(langue, "/demo");
  const facture = chemin(langue, "/facture");
  const [brut, net] = a.brutNet(fcfa(resultatExemple.netAPayer));
  return (
    <div style={variablesTheme(violet)} className="theme-site min-h-screen bg-white text-neutral-700">
      {/* Navigation */}
      <header className="entree sticky top-0 z-30 px-3 pt-3 sm:px-4" style={{ "--d": "0s" } as React.CSSProperties}>
        <nav className="relative mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <Link href={chemin(langue, "/")} className="mr-auto" aria-label={t.commun.accueil}>
            <Logo />
          </Link>
          <div className="hidden items-center gap-0.5 text-sm text-neutral-600 lg:flex xl:gap-1">
            <Link href={demo} className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.demo}</Link>
            <a href="#fonctionnalites" className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.fonctionnalites}</a>
            <a href="#modeles" className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.modeles}</a>
            <a href="#etapes" className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.etapes}</a>
            <a href="#tarifs" className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.tarifs}</a>
            <a href="#faq" className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.faq}</a>
            <Link href={facture} className="rounded-full px-3 py-2 hover:text-neutral-900 xl:px-3.5">{a.nav.factures}</Link>
          </div>
          <Reglages className="ml-auto hidden min-[400px]:flex" />
          <a href={DEPOT} className="hidden rounded-full border border-neutral-200 px-3.5 py-2 text-sm text-neutral-700 hover:border-neutral-400 lg:inline-flex">GitHub</a>
          <Link href={creer} className="hidden rounded-full bg-[var(--b-primaire)] px-4 py-2 text-sm font-medium text-[var(--b-sur-primaire)] hover:opacity-90 sm:inline-flex">
            {t.commun.creerBulletin}
          </Link>
          <MenuMobile
            liens={[
              { href: demo, label: a.nav.demo },
              { href: "#fonctionnalites", label: a.nav.fonctionnalites },
              { href: "#modeles", label: a.nav.modeles },
              { href: "#etapes", label: a.nav.etapes },
              { href: "#tarifs", label: a.nav.tarifs },
              { href: "#faq", label: a.nav.faq },
              { href: facture, label: a.nav.factures },
            ]}
            github={DEPOT}
            creer={{ href: creer, label: t.commun.creerBulletin }}
            libelles={{ ouvrir: t.commun.menu, fermer: t.commun.fermerMenu }}
          />
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--b-teinte),transparent)]" />
        <div aria-hidden className="quadrillage pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px]" />
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-12 text-center sm:pt-20">
          <p className="entree inline-flex items-center gap-2 rounded-full border border-[var(--b-ligne)] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--b-texte-primaire)] sm:text-xs sm:tracking-[0.18em]" style={{ "--d": "0.05s" } as React.CSSProperties}><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--b-accent)]" />{a.badge}</p>
          <h1 style={{ "--d": "0.12s" } as React.CSSProperties} className="entree font-display mt-5 text-balance text-[36px] font-semibold leading-[1.04] tracking-[-0.035em] text-neutral-950 min-[380px]:text-[42px] sm:text-[64px] sm:leading-[1.02]">
            {a.titreAvant}<span className="text-[var(--b-texte-primaire)]">{a.titreCouleur}</span>{a.titreApres}
          </h1>
          <p style={{ "--d": "0.2s" } as React.CSSProperties} className="entree mx-auto mt-5 max-w-2xl text-base leading-relaxed text-neutral-500 sm:text-[17px]">
            {a.intro}
          </p>
          <div style={{ "--d": "0.28s" } as React.CSSProperties} className="entree mt-8 flex flex-wrap items-center justify-center gap-3">
            <BoutonCreer href={creer}>{t.commun.creerMonBulletin}</BoutonCreer>
            <Link href={demo} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-6 py-3 text-[15px] font-medium text-neutral-800 hover:border-neutral-400"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[var(--b-primaire)]" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>{t.commun.voirDemo}</Link>
          </div>
          <div style={{ "--d": "0.34s" } as React.CSSProperties} className="entree mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{a.puces[0]}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-primaire)]" />{a.puces[1]}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />{a.puces[2]}</span>
          </div>
        </div>

        {/* Vitrine : trois vrais bulletins */}
        <div style={{ "--d": "0.42s" } as React.CSSProperties} className="entree mx-auto max-w-6xl px-4 pb-20">
          <div className="relative flex h-[420px] items-start justify-center overflow-hidden rounded-[32px] border border-neutral-200 bg-[linear-gradient(180deg,var(--b-teinte),var(--color-white))] pt-12 sm:h-[480px]">
            <div className="absolute left-1/2 top-16 hidden -translate-x-[118%] -rotate-6 md:block">
              <div className="flotte-lent shadow-2xl"><Miniature modele="graphique" theme={corail} largeur={280} /></div>
            </div>
            <div className="absolute left-1/2 top-16 hidden translate-x-[18%] rotate-6 md:block">
              <div className="flotte-lent shadow-2xl"><Miniature modele="elegance" theme={cameroun} largeur={280} /></div>
            </div>
            <div className="flotte relative z-10 origin-top shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)] max-[380px]:scale-[0.86]">
              <Miniature modele="classique" theme={violet} largeur={330} />
            </div>
            <div className="absolute bottom-0 left-4 z-20 hidden lg:block">
              <Mascotte pose="salut" prioritaire className="h-44 w-44 drop-shadow-xl" />
            </div>
            <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border border-neutral-200 bg-white/90 px-4 py-2 text-sm shadow-lg backdrop-blur">
              {brut}<span className="font-semibold text-neutral-950">{net}</span>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-neutral-400">{a.calculsAuto}</p>
        </div>
      </section>

      {/* Factures */}
      <section id="factures" className="scroll-mt-24 px-4 pt-6">
        <div className="revele mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-[var(--b-ligne)] bg-[var(--b-teinte)] p-6 sm:p-10 md:flex-row md:items-center">
          <div className="flex-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">{a.factureBadge}</span>
            <h2 className="font-display mt-4 text-3xl font-semibold tracking-[-0.02em] text-neutral-950 sm:text-4xl">{a.factureTitre}</h2>
            <p className="mt-3 max-w-2xl text-neutral-600">{a.factureTexte}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {a.facturePuces.map((p) => (
                <span key={p} className="rounded-full border border-[var(--b-ligne)] bg-white px-3 py-1 text-xs font-medium text-neutral-700">{p}</span>
              ))}
            </div>
          </div>
          <Link href={facture} className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--b-primaire)] px-6 py-3 font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:-translate-y-0.5 md:self-center">
            {t.commun.creerFacture}
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
          </Link>
        </div>
      </section>

      {/* Démo vidéo (page à part) */}
      <section id="demo" className="scroll-mt-24 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.25fr]">
          <div className="revele">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">{a.demoBadge}</span>
            <h2 className="font-display mt-4 text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.demoTitre}</h2>
            <p className="mt-3 text-neutral-500">{a.demoTexte}</p>
            <Link href={demo} className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              {t.commun.voirDemo}
            </Link>
          </div>
          <Link href={demo} className="revele group relative block overflow-hidden rounded-3xl border border-neutral-200 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)]" aria-label={a.demoVoir}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demo/affiche.jpg" alt={a.demoApercu} width={1280} height={720} className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/20">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-[var(--b-primaire)] text-[var(--b-sur-primaire)] shadow-2xl ring-8 ring-white/40 transition group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </span>
            <span className="absolute -bottom-2 -right-2 hidden sm:block"><Mascotte pose="calcul" className="h-32 w-32 drop-shadow-xl" /></span>
          </Link>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section id="fonctionnalites" className="scroll-mt-24 bg-neutral-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.fonctionnalitesTitre}</h2>
            <p className="mt-3 text-neutral-500">{a.fonctionnalitesTexte}</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.fonctionnalites.map((f, i) => (
              <div key={f.titre} className="revele pt-3">
                <article className={`epingle group relative h-full rounded-2xl border border-neutral-200 bg-white p-6 pt-8 ${["-rotate-1", "rotate-[0.8deg]", "-rotate-[0.6deg]", "rotate-[0.6deg]", "-rotate-[0.9deg]", "rotate-1"][i % 6]}`}>
                  <span aria-hidden className="punaise" />
                  <span className="icone-epingle inline-block">
                    <Icone d={icones[i]} />
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold text-neutral-900">{f.titre}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{f.texte}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modèles */}
      <section id="modeles" className="scroll-mt-24 overflow-hidden py-20">
        <div className="revele mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.modelesTitre}</h2>
            <p className="mt-3 text-neutral-500">{a.modelesTexte}</p>
          </div>
          <Link href={creer} className="text-sm font-semibold text-[var(--b-texte-primaire)] hover:underline">{a.modelesLien}</Link>
        </div>
        <div className="relative mt-10 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="defile gap-5 py-4">
            {[...vitrine, ...vitrine].map(([id, premium, theme], i) => (
              <Link key={i} href={creer} aria-hidden={i >= vitrine.length} tabIndex={i >= vitrine.length ? -1 : undefined} className="group w-[236px] shrink-0 rounded-2xl border border-neutral-200 bg-white p-3 transition hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)]">
                <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 pt-4">
                  <Miniature modele={id} theme={theme} largeur={200} className="h-[210px]! rounded-b-none shadow-lg transition group-hover:scale-[1.03]" />
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="font-semibold text-neutral-900">{t.modeles[id].nom}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${premium ? "surface-sombre text-[var(--b-accent)]" : "bg-emerald-50 text-emerald-700"}`}>
                    {premium ? t.commun.premium : t.commun.gratuit}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Étapes */}
      <section id="etapes" className="scroll-mt-24 bg-neutral-50 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-2">
          <div className="revele">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.etapesTitre}</h2>
            <p className="mt-3 text-neutral-500">{a.etapesTexte}</p>
            <ol className="mt-8 space-y-3">
              {a.etapes.map((e, i) => (
                <li key={e.titre} className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
                  <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--b-primaire)] text-lg font-semibold text-[var(--b-sur-primaire)]">{i + 1}</span>
                  <div>
                    <h3 className="text-[17px] font-semibold text-neutral-900">{e.titre}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">{e.texte}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <BoutonCreer href={creer}>{t.commun.creerMonBulletin}</BoutonCreer>
            </div>
          </div>

          {/* Maquette animée : saisie → bulletin */}
          <div aria-hidden className="revele relative mx-auto hidden h-[440px] w-full max-w-[520px] sm:block">
            <div className="absolute left-0 top-6 z-10 w-[270px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.3)]">
              <p className="text-sm font-semibold text-neutral-900">{a.maquette.titre}</p>
              {[
                [a.maquette.salarie, salarieExemple.nom, "0s"],
                [a.maquette.base, "350 000 FCFA", "0.6s"],
                [a.maquette.prime, "50 000 FCFA", "1.2s"],
                [a.maquette.transport, "20 000 FCFA", "1.8s"],
              ].map(([l, v, d]) => (
                <div key={l} className="mt-3">
                  <p className="text-[11px] text-neutral-500">{l}</p>
                  <div className="mt-1 h-9 rounded-lg border border-neutral-200 px-2.5 text-sm leading-9 text-neutral-900">
                    <span className="frappe" style={{ "--d": d } as React.CSSProperties}>{v}</span>
                  </div>
                </div>
              ))}
              <div className="mt-4 rounded-full bg-[var(--b-primaire)] py-2 text-center text-sm font-semibold text-[var(--b-sur-primaire)]">{a.maquette.calculer}</div>
            </div>
            <div className="absolute -bottom-16 -left-10 z-20 hidden lg:block">
              <Mascotte pose="bravo" className="h-28 w-28 drop-shadow-xl" />
            </div>
            <div className="genere papier absolute right-0 top-0 rotate-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.4)]">
              <Miniature modele="classique" theme={violet} largeur={290} />
            </div>
            <div className="genere absolute bottom-2 right-6 z-20 rounded-2xl surface-sombre px-4 py-3 text-white shadow-xl">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400">{a.maquette.net}</p>
              <p className="font-display text-xl font-semibold text-[var(--b-accent)]">{fcfa(resultatExemple.netAPayer)} FCFA</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="scroll-mt-24 py-20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="revele mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.tarifsTitre}</h2>
            <p className="mt-3 text-neutral-500">{a.tarifsTexte}</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="revele flex flex-col rounded-3xl border border-neutral-200 p-8">
              <p className="font-semibold text-neutral-900">{t.commun.gratuit}</p>
              <p className="font-display mt-3 text-5xl font-semibold tracking-tight text-neutral-950">$0 <span className="text-lg font-normal text-neutral-500">{t.commun.parBulletin}</span></p>
              <p className="mt-2 text-sm text-neutral-500">{a.gratuitSous}</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {a.gratuitListe.map((x) => (
                  <li key={x} className="flex gap-2.5"><Coche />{x}</li>
                ))}
              </ul>
              <BoutonCreer href={creer} className="mt-8 justify-center bg-neutral-950! text-white! shadow-none!">{a.gratuitBouton}</BoutonCreer>
            </div>
            <div className="revele surface-sombre relative flex flex-col overflow-hidden rounded-3xl p-8 text-white">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--b-primaire)] opacity-50 blur-3xl" />
              <Mascotte pose="premium" className="absolute right-6 top-[4.5rem] hidden h-24 w-24 sm:block" />
              <div className="relative flex items-center justify-between">
                <p className="font-semibold">{t.commun.premium}</p>
                <span className="rounded-full bg-[var(--b-accent)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">{PAIEMENT_ACTIF ? "Mobile Money" : t.commun.bientot}</span>
              </div>
              <p className="font-display relative mt-3 text-5xl font-semibold tracking-tight">{prix(PRIX_MODELE)} <span className="text-lg font-normal text-neutral-400">{t.commun.parModele}</span></p>
              <p className="relative mt-2 text-sm text-neutral-400">{a.premiumSous}</p>
              <ul className="relative mt-6 flex-1 space-y-2.5 text-sm text-neutral-200">
                {a.premiumListe.map((x) => (
                  <li key={x} className="flex gap-2.5"><Coche clair />{x}</li>
                ))}
              </ul>
              <BoutonCreer href={creer} className="relative mt-8 justify-center">{a.premiumBouton}</BoutonCreer>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-center text-4xl font-semibold tracking-[-0.02em] text-neutral-950">{a.faqTitre}</h2>
          <div className="mt-10 space-y-3">
            {a.faq(prix(PRIX_MODELE)).map((f) => (
              <details key={f.q} className="group rounded-2xl border border-neutral-200 px-5 py-4 open:bg-neutral-50">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-neutral-900">
                  {f.q}
                  <span className="text-[var(--b-texte-primaire)] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-500">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Appel final */}
      <section className="px-4 pb-20">
        <div className="revele relative mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-[var(--b-primaire)] px-8 py-14 text-center text-[var(--b-sur-primaire)]">
          <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[70%] -translate-x-1/2 rounded-full bg-white opacity-15 blur-3xl" />
          <span className="relative mx-auto -mt-4 mb-3 grid h-40 w-40 place-items-center rounded-full bg-white/95 shadow-xl"><Mascotte className="h-32 w-32" /></span>
          <h2 className="font-display relative text-4xl font-semibold tracking-[-0.02em]">{a.finalTitre}</h2>
          <p className="relative mx-auto mt-3 max-w-xl opacity-80">{a.finalTexte}</p>
          <Link href={creer} className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-7 py-3.5 font-semibold text-[var(--b-sur-accent)] transition hover:-translate-y-0.5">
            {t.commun.creerMonBulletin}
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
          </Link>
        </div>
      </section>

      <footer className="border-t border-neutral-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-neutral-400">
          <span className="flex items-center gap-3"><Logo /><span>{a.piedLicence}</span></span>
          <span>{a.piedAvertissement}</span>
          <a href={DEPOT} className="hover:text-neutral-700">GitHub</a>
        </div>
        <LiensLegaux className="mx-auto mt-4 max-w-6xl px-4 text-xs text-neutral-400" />
      </footer>
      <HautDePage />
    </div>
  );
}
