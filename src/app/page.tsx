import Link from "next/link";
import { Miniature } from "@/components/Miniature";
import { palettes, variablesTheme } from "@/lib/theme";
import { fcfa } from "@/lib/format";
import { resultatExemple, salarieExemple } from "@/lib/exemple";
import { Logo } from "@/components/Logo";
import { Mascotte } from "@/components/Mascotte";
import { PRIX_PREMIUM, prix } from "@/lib/prix";
import type { IdModele } from "@/components/modeles";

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
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--b-teinte)] text-[var(--b-primaire)]">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

function BoutonCreer({ className = "", children = "Créer mon bulletin de paie" }: { className?: string; children?: React.ReactNode }) {
  return (
    <Link
      href="/creer"
      className={`inline-flex items-center gap-2 rounded-full bg-[var(--b-primaire)] px-6 py-3 text-[15px] font-semibold text-[var(--b-sur-primaire)] shadow-[0_8px_24px_-8px_var(--b-primaire)] transition hover:-translate-y-0.5 hover:opacity-95 ${className}`}
    >
      {children}
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
    </Link>
  );
}

function Coche({ clair = false }: { clair?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`mt-0.5 h-4 w-4 shrink-0 ${clair ? "text-[var(--b-accent)]" : "text-[var(--b-primaire)]"}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

const vitrine: [IdModele, string, boolean, (typeof palettes)[number]][] = [
  ["classique", "Classique", false, violet],
  ["elegance", "Élégance", true, prune],
  ["compact", "Compact", false, ocean],
  ["graphique", "Graphique", true, nuit],
  ["epure", "Épuré", false, sobre],
  ["moderne", "Moderne", true, corail],
  ["administratif", "Administratif", false, foret],
  ["prestige", "Prestige", true, cameroun],
];

const fonctionnalites = [
  { titre: "Calcul automatique 2026", texte: "PVID, IRPP, CAC, CFC, RAV et TDL calculés selon les barèmes camerounais, charges patronales comprises.", icone: "M4 4h16v16H4zM8 8h8M8 12h3m2 0h3M8 16h3m2 0h3" },
  { titre: "Tout est retouchable", texte: "Clique sur n'importe quel texte du bulletin pour l'ajuster avant d'imprimer. Sans IA, sans détour.", icone: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" },
  { titre: "Tes couleurs", texte: "8 palettes prêtes ou tes propres couleurs. Le texte s'adapte pour rester lisible.", icone: "M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5S13.3 15 14.5 15H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01" },
  { titre: "PDF en un clic", texte: "Télécharge le bulletin affiché, ou ceux de tous tes salariés dans un seul PDF, une page chacun.", icone: "M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" },
  { titre: "Plusieurs salariés", texte: "Ajoute, duplique et passe d'un salarié à l'autre. Cumuls annuels inclus.", icone: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8" },
  { titre: "Privé et open source", texte: "Tes données restent dans ton navigateur. Le code est public, sous licence MIT.", icone: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3zM9 12l2 2 4-4" },
];

const etapes = [
  { titre: "Renseigne l'entreprise et le salarié", texte: "Raison sociale, NIU, matricule, emploi… Tout est sauvegardé automatiquement." },
  { titre: "Ajoute les éléments de paie", texte: "Salaire de base, primes, heures sup, indemnités. Les retenues se calculent en direct." },
  { titre: "Choisis ton modèle et imprime", texte: "Modèle, couleurs, dernières retouches, puis PDF ou impression." },
];

const faq = [
  { q: "Les calculs sont-ils à jour ?", r: "Le moteur applique les barèmes 2026 (CNPS plafonnée à 750 000 FCFA, IRPP par tranches, CAC, CFC, RAV, TDL). Les sources et les points à confirmer sont publiés dans le dépôt : vérifie tes bulletins avant tout usage officiel." },
  { q: "Mes données sont-elles envoyées quelque part ?", r: "Non. Tout reste dans ton navigateur. Tu peux exporter une sauvegarde JSON et la réimporter sur un autre poste." },
  { q: "C'est gratuit ?", r: `Oui : les modèles Classique, Épuré, Compact et Administratif, les palettes, le PDF et la simulation sont gratuits. Les modèles premium (Moderne, Prestige, Élégance, Graphique) coûtent ${prix(PRIX_PREMIUM)} par bulletin.` },
  { q: "Comment payer un bulletin premium ?", r: "Par MTN Mobile Money, Orange Money ou carte, sur la page sécurisée de Notch Pay. Chaque paiement ajoute des crédits dans ton navigateur : un crédit par bulletin premium imprimé ou téléchargé." },
  { q: "À quoi sert le mode simulation ?", r: "À estimer un net à partir d'un brut, pour une embauche ou un budget. Le document porte un filigrane « Simulation · sans valeur » et ne peut pas servir de bulletin de paie." },
];

export default function Accueil() {
  return (
    <div style={variablesTheme(violet)} className="min-h-screen bg-white text-neutral-700">
      {/* Navigation */}
      <header className="entree sticky top-0 z-20 px-4 pt-3" style={{ "--d": "0s" } as React.CSSProperties}>
        <nav className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <Link href="/" className="mr-auto" aria-label="Accueil">
            <Logo />
          </Link>
          <div className="hidden items-center gap-1 text-sm text-neutral-600 md:flex">
            <Link href="/demo" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Démo</Link>
            <a href="#fonctionnalites" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Fonctionnalités</a>
            <a href="#modeles" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Modèles</a>
            <a href="#etapes" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Comment ça marche</a>
            <a href="#tarifs" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Tarifs</a>
            <a href="#faq" className="rounded-full px-3.5 py-2 hover:text-neutral-900">FAQ</a>
          </div>
          <a href={DEPOT} className="ml-auto hidden rounded-full border border-neutral-200 px-3.5 py-2 text-sm text-neutral-700 hover:border-neutral-400 sm:inline-flex">GitHub</a>
          <Link href="/creer" className="rounded-full bg-[var(--b-primaire)] px-4 py-2 text-sm font-medium text-[var(--b-sur-primaire)] hover:opacity-90">
            Créer un bulletin
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--b-teinte),transparent)]" />
        <div aria-hidden className="quadrillage pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px]" />
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-16 text-center sm:pt-20">
          <p className="entree inline-flex items-center gap-2 rounded-full border border-[var(--b-ligne)] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--b-primaire)]" style={{ "--d": "0.05s" } as React.CSSProperties}><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--b-accent)]" />Paie · Cameroun · Barèmes 2026</p>
          <h1 style={{ "--d": "0.12s" } as React.CSSProperties} className="entree font-display mt-5 text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-neutral-950 sm:text-[64px]">
            Tes bulletins de paie, <span className="text-[var(--b-primaire)]">calculés et prêts</span> en deux minutes
          </h1>
          <p style={{ "--d": "0.2s" } as React.CSSProperties} className="entree mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-neutral-500">
            Saisis le salaire, l&apos;app calcule la CNPS, l&apos;IRPP et les taxes camerounaises. Choisis un modèle, tes couleurs, retouche ce que tu veux et télécharge le PDF.
          </p>
          <div style={{ "--d": "0.28s" } as React.CSSProperties} className="entree mt-8 flex flex-wrap items-center justify-center gap-3">
            <BoutonCreer />
            <Link href="/demo" className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-6 py-3 text-[15px] font-medium text-neutral-800 hover:border-neutral-400"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[var(--b-primaire)]" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>Voir la démo</Link>
          </div>
          <div style={{ "--d": "0.34s" } as React.CSSProperties} className="entree mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />4 modèles gratuits, sans inscription</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-primaire)]" />Données gardées sur ton appareil</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />Open source (MIT)</span>
          </div>
        </div>

        {/* Vitrine : trois vrais bulletins */}
        <div style={{ "--d": "0.42s" } as React.CSSProperties} className="entree mx-auto max-w-6xl px-4 pb-20">
          <div className="relative flex h-[420px] items-start justify-center overflow-hidden rounded-[32px] border border-neutral-200 bg-[linear-gradient(180deg,var(--b-teinte),white)] pt-12 sm:h-[480px]">
            <div className="absolute left-1/2 top-16 hidden -translate-x-[118%] -rotate-6 md:block">
              <div className="flotte-lent shadow-2xl"><Miniature modele="graphique" theme={corail} largeur={280} /></div>
            </div>
            <div className="absolute left-1/2 top-16 hidden translate-x-[18%] rotate-6 md:block">
              <div className="flotte-lent shadow-2xl"><Miniature modele="elegance" theme={cameroun} largeur={280} /></div>
            </div>
            <div className="flotte relative z-10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]">
              <Miniature modele="classique" theme={violet} largeur={330} />
            </div>
            <div className="absolute bottom-0 left-4 z-20 hidden lg:block">
              <Mascotte pose="salut" prioritaire className="h-44 w-44 drop-shadow-xl" />
            </div>
            <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border border-neutral-200 bg-white/90 px-4 py-2 text-sm shadow-lg backdrop-blur">
              Brut 420 000 FCFA → <span className="font-semibold text-neutral-950">net {fcfa(resultatExemple.netAPayer)} FCFA</span>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-neutral-400">CNPS · IRPP · CAC · CFC · RAV · TDL calculés automatiquement</p>
        </div>
      </section>

      {/* Démo vidéo (page à part) */}
      <section id="demo" className="scroll-mt-24 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.25fr]">
          <div className="revele">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">Démo vidéo</span>
            <h2 className="font-display mt-4 text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Regarde comment faire en 38 secondes</h2>
            <p className="mt-3 text-neutral-500">Une courte vidéo pas à pas : entreprise, salarié, salaire, modèle, couleurs, PDF. Tu sauras exactement quoi faire.</p>
            <Link href="/demo" className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              Voir la démo
            </Link>
          </div>
          <Link href="/demo" className="revele group relative block overflow-hidden rounded-3xl border border-neutral-200 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)]" aria-label="Voir la démo vidéo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demo/affiche.jpg" alt="Aperçu de la démo vidéo" width={1280} height={720} className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
            <span className="absolute inset-0 grid place-items-center bg-neutral-950/10 transition group-hover:bg-neutral-950/20">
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
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Tout ce qu&apos;il faut, rien de plus</h2>
            <p className="mt-3 text-neutral-500">Pensé pour les TPE, les associations et les indépendants qui font leur paie eux-mêmes.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fonctionnalites.map((f) => (
              <div key={f.titre} className="revele rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.15)]">
                <Icone d={f.icone} />
                <h3 className="mt-4 text-[17px] font-semibold text-neutral-900">{f.titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{f.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modèles */}
      <section id="modeles" className="scroll-mt-24 overflow-hidden py-20">
        <div className="revele mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Huit modèles, toutes les couleurs</h2>
            <p className="mt-3 text-neutral-500">Quatre modèles gratuits, quatre modèles premium avec ton logo. Chaque palette s&apos;applique à tous.</p>
          </div>
          <Link href="/creer" className="text-sm font-semibold text-[var(--b-primaire)] hover:underline">Voir tous les modèles dans l&apos;éditeur →</Link>
        </div>
        <div className="relative mt-10 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="defile gap-5 py-4">
            {[...vitrine, ...vitrine].map(([id, nom, premium, theme], i) => (
              <Link key={i} href="/creer" aria-hidden={i >= vitrine.length} tabIndex={i >= vitrine.length ? -1 : undefined} className="group w-[236px] shrink-0 rounded-2xl border border-neutral-200 bg-white p-3 transition hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)]">
                <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 pt-4">
                  <Miniature modele={id} theme={theme} largeur={200} className="h-[210px]! rounded-b-none shadow-lg transition group-hover:scale-[1.03]" />
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="font-semibold text-neutral-900">{nom}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${premium ? "bg-neutral-950 text-[var(--b-accent)]" : "bg-emerald-50 text-emerald-700"}`}>
                    {premium ? "Premium" : "Gratuit"}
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
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Comment ça marche</h2>
            <p className="mt-3 text-neutral-500">Trois étapes, et ton bulletin est prêt à signer.</p>
            <ol className="mt-8 space-y-3">
              {etapes.map((e, i) => (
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
              <BoutonCreer />
            </div>
          </div>

          {/* Maquette animée : saisie → bulletin */}
          <div aria-hidden className="revele relative mx-auto hidden h-[440px] w-full max-w-[520px] sm:block">
            <div className="absolute left-0 top-6 z-10 w-[270px] rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.3)]">
              <p className="text-sm font-semibold text-neutral-900">Éléments de paie</p>
              {[
                ["Salarié", salarieExemple.nom, "0s"],
                ["Salaire de base", "350 000 FCFA", "0.6s"],
                ["Prime", "50 000 FCFA", "1.2s"],
                ["Transport", "20 000 FCFA", "1.8s"],
              ].map(([l, v, d]) => (
                <div key={l} className="mt-3">
                  <p className="text-[11px] text-neutral-500">{l}</p>
                  <div className="mt-1 h-9 rounded-lg border border-neutral-200 px-2.5 text-sm leading-9 text-neutral-900">
                    <span className="frappe" style={{ "--d": d } as React.CSSProperties}>{v}</span>
                  </div>
                </div>
              ))}
              <div className="mt-4 rounded-full bg-[var(--b-primaire)] py-2 text-center text-sm font-semibold text-[var(--b-sur-primaire)]">Calculer</div>
            </div>
            <div className="absolute -bottom-16 -left-10 z-20 hidden lg:block">
              <Mascotte pose="bravo" className="h-28 w-28 drop-shadow-xl" />
            </div>
            <div className="genere absolute right-0 top-0 rotate-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.4)]">
              <Miniature modele="classique" theme={violet} largeur={290} />
            </div>
            <div className="genere absolute bottom-2 right-6 z-20 rounded-2xl bg-neutral-950 px-4 py-3 text-white shadow-xl">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400">Net à payer</p>
              <p className="font-display text-xl font-semibold text-[var(--b-accent)]">{fcfa(resultatExemple.netAPayer)} FCFA</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="scroll-mt-24 py-20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="revele mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Gratuit pour l&apos;essentiel</h2>
            <p className="mt-3 text-neutral-500">Pas d&apos;abonnement : tu paies seulement les bulletins premium que tu imprimes.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="revele flex flex-col rounded-3xl border border-neutral-200 p-8">
              <p className="font-semibold text-neutral-900">Gratuit</p>
              <p className="font-display mt-3 text-5xl font-semibold tracking-tight text-neutral-950">$0 <span className="text-lg font-normal text-neutral-500">/ bulletin</span></p>
              <p className="mt-2 text-sm text-neutral-500">Pour toujours, sans compte.</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {["4 modèles : Classique, Épuré, Compact, Administratif", "Calcul CNPS, IRPP, CAC, CFC, RAV, TDL", "8 palettes et couleurs sur mesure", "PDF, impression, plusieurs salariés", "Mode simulation"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Coche />{t}</li>
                ))}
              </ul>
              <BoutonCreer className="mt-8 justify-center bg-neutral-950! text-white! shadow-none!">Commencer gratuitement</BoutonCreer>
            </div>
            <div className="revele relative flex flex-col overflow-hidden rounded-3xl bg-neutral-950 p-8 text-white">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--b-primaire)] opacity-50 blur-3xl" />
              <Mascotte pose="premium" className="absolute right-6 top-[4.5rem] hidden h-24 w-24 sm:block" />
              <div className="relative flex items-center justify-between">
                <p className="font-semibold">Premium</p>
                <span className="rounded-full bg-[var(--b-accent)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">Mobile Money</span>
              </div>
              <p className="font-display relative mt-3 text-5xl font-semibold tracking-tight">{prix(PRIX_PREMIUM)} <span className="text-lg font-normal text-neutral-400">/ bulletin</span></p>
              <p className="relative mt-2 text-sm text-neutral-400">MTN MoMo, Orange Money ou carte, via Notch Pay.</p>
              <ul className="relative mt-6 flex-1 space-y-2.5 text-sm text-neutral-200">
                {["Tout le gratuit, plus :", "4 modèles premium : Moderne, Prestige, Élégance, Graphique", "Logo de ton entreprise sur le bulletin", "Achat à l'unité ou par lot, sans abonnement"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Coche clair />{t}</li>
                ))}
              </ul>
              <BoutonCreer className="relative mt-8 justify-center">Essayer un modèle premium</BoutonCreer>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-center text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Questions fréquentes</h2>
          <div className="mt-10 space-y-3">
            {faq.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-neutral-200 px-5 py-4 open:bg-neutral-50">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-neutral-900">
                  {f.q}
                  <span className="text-[var(--b-primaire)] transition group-open:rotate-45">+</span>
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
          <h2 className="font-display relative text-4xl font-semibold tracking-[-0.02em]">Ton prochain bulletin est à deux minutes</h2>
          <p className="relative mx-auto mt-3 max-w-xl opacity-80">Aucune inscription. Tes données restent sur ton appareil.</p>
          <Link href="/creer" className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--b-accent)] px-7 py-3.5 font-semibold text-[var(--b-sur-accent)] transition hover:-translate-y-0.5">
            Créer mon bulletin de paie
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14m-5-5 5 5-5 5" /></svg>
          </Link>
        </div>
      </section>

      <footer className="border-t border-neutral-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-neutral-400">
          <span className="flex items-center gap-3"><Logo /><span>· open source, licence MIT</span></span>
          <span>Barèmes 2026 issus de sources secondaires, à vérifier avant usage officiel.</span>
          <a href={DEPOT} className="hover:text-neutral-700">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
