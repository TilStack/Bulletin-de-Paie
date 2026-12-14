import Link from "next/link";
import { Miniature } from "@/components/Miniature";
import { palettes, variablesTheme } from "@/lib/theme";
import { fcfa } from "@/lib/format";
import { resultatExemple } from "@/lib/exemple";

const DEPOT = "https://github.com/TilStack/Bulletin-de-Paie";
const violet = palettes[0];
const corail = palettes[1];
const cameroun = palettes[2];
const nuit = palettes[5];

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
  { q: "C'est gratuit ?", r: "Oui : les modèles Classique et Épuré, les palettes, le PDF et la simulation sont gratuits. Les modèles Moderne et Prestige feront partie d'une offre premium à petit prix." },
  { q: "À quoi sert le mode simulation ?", r: "À estimer un net à partir d'un brut, pour une embauche ou un budget. Le document porte un filigrane « Simulation · sans valeur » et ne peut pas servir de bulletin de paie." },
];

export default function Accueil() {
  return (
    <div style={variablesTheme(violet)} className="min-h-screen bg-white text-neutral-700">
      {/* Navigation */}
      <header className="sticky top-0 z-20 px-4 pt-3">
        <nav className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 py-2 pl-3 pr-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)] backdrop-blur">
          <Link href="/" className="mr-auto flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--b-primaire)] text-sm font-black text-[var(--b-sur-primaire)]">B</span>
            <span className="font-display text-lg font-semibold tracking-tight text-neutral-900">Bulletin de Paie</span>
          </Link>
          <div className="hidden items-center gap-1 text-sm text-neutral-600 md:flex">
            <a href="#fonctionnalites" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Fonctionnalités</a>
            <a href="#modeles" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Modèles</a>
            <a href="#etapes" className="rounded-full px-3.5 py-2 hover:text-neutral-900">Comment ça marche</a>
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
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-16 text-center sm:pt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--b-primaire)]">Paie · Cameroun · 2026</p>
          <h1 className="font-display mt-4 text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-neutral-950 sm:text-[64px]">
            Tes bulletins de paie, <span className="text-[var(--b-primaire)]">calculés et prêts</span> en deux minutes
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-neutral-500">
            Saisis le salaire, l&apos;app calcule la CNPS, l&apos;IRPP et les taxes camerounaises. Choisis un modèle, tes couleurs, retouche ce que tu veux et télécharge le PDF.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <BoutonCreer />
            <a href="#modeles" className="rounded-full border border-neutral-200 px-6 py-3 text-[15px] font-medium text-neutral-800 hover:border-neutral-400">Voir les modèles</a>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Gratuit, sans inscription</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-primaire)]" />Données gardées sur ton appareil</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--b-accent)]" />Open source (MIT)</span>
          </div>
        </div>

        {/* Vitrine : trois vrais bulletins */}
        <div className="mx-auto max-w-6xl px-4 pb-20">
          <div className="relative flex h-[420px] items-start justify-center overflow-hidden rounded-[32px] border border-neutral-200 bg-[linear-gradient(180deg,var(--b-teinte),white)] pt-12 sm:h-[480px]">
            <div className="absolute left-1/2 top-16 hidden -translate-x-[118%] -rotate-6 shadow-2xl md:block">
              <Miniature modele="moderne" theme={corail} largeur={280} />
            </div>
            <div className="absolute left-1/2 top-16 hidden translate-x-[18%] rotate-6 shadow-2xl md:block">
              <Miniature modele="prestige" theme={cameroun} largeur={280} />
            </div>
            <div className="relative z-10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]">
              <Miniature modele="classique" theme={violet} largeur={330} />
            </div>
            <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border border-neutral-200 bg-white/90 px-4 py-2 text-sm shadow-lg backdrop-blur">
              Brut 420 000 FCFA → <span className="font-semibold text-neutral-950">net {fcfa(resultatExemple.netAPayer)} FCFA</span>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-neutral-400">CNPS · IRPP · CAC · CFC · RAV · TDL calculés automatiquement</p>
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
              <div key={f.titre} className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.15)]">
                <Icone d={f.icone} />
                <h3 className="mt-4 text-[17px] font-semibold text-neutral-900">{f.titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{f.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modèles */}
      <section id="modeles" className="scroll-mt-24 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Quatre modèles, toutes les couleurs</h2>
              <p className="mt-3 text-neutral-500">Deux modèles gratuits, deux modèles premium avec ton logo.</p>
            </div>
            <Link href="/creer" className="text-sm font-semibold text-[var(--b-primaire)] hover:underline">Essayer maintenant →</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["classique", "Classique", "Bandeau de couleur et blocs encadrés.", false, violet],
                ["epure", "Épuré", "Sobre et économe en encre.", false, nuit],
                ["moderne", "Moderne", "Colonne latérale colorée, logo.", true, corail],
                ["prestige", "Prestige", "En-tête centré, synthèse chiffrée.", true, cameroun],
              ] as const
            ).map(([id, nom, texte, premium, theme]) => (
              <Link key={id} href="/creer" className="group rounded-2xl border border-neutral-200 p-3 transition hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.25)]">
                <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 pt-4">
                  <Miniature modele={id} theme={theme} largeur={210} className="h-[220px]! rounded-b-none shadow-lg" />
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="font-semibold text-neutral-900">{nom}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${premium ? "bg-neutral-950 text-[var(--b-accent)]" : "bg-emerald-50 text-emerald-700"}`}>
                    {premium ? "Premium" : "Gratuit"}
                  </span>
                </div>
                <p className="px-1 pb-1 text-sm text-neutral-500">{texte}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Étapes */}
      <section id="etapes" className="scroll-mt-24 bg-neutral-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-center text-4xl font-semibold tracking-[-0.02em] text-neutral-950">Comment ça marche</h2>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {etapes.map((e, i) => (
              <li key={e.titre} className="relative rounded-2xl border border-neutral-200 bg-white p-6">
                <span className="font-display grid h-10 w-10 place-items-center rounded-full bg-[var(--b-primaire)] text-lg font-semibold text-[var(--b-sur-primaire)]">{i + 1}</span>
                <h3 className="mt-4 text-[17px] font-semibold text-neutral-900">{e.titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{e.texte}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <BoutonCreer />
          </div>
        </div>
      </section>

      {/* Bandeau sombre */}
      <section className="px-4 py-20">
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[28px] bg-neutral-950 px-8 py-12 text-white sm:px-12">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[var(--b-primaire)] opacity-40 blur-3xl" />
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--b-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--b-sur-accent)]">Bientôt · Premium</span>
            <h2 className="font-display mt-4 text-3xl font-semibold leading-tight tracking-[-0.02em]">Modèles Moderne et Prestige, avec ton logo, à petit prix</h2>
            <p className="mt-3 text-neutral-300">Tu peux déjà les voir en aperçu dans l&apos;éditeur. Le reste de l&apos;app reste gratuit et open source.</p>
          </div>
          <div className="relative flex flex-wrap gap-3">
            <BoutonCreer>Commencer gratuitement</BoutonCreer>
            <a href={DEPOT} className="rounded-full border border-white/20 px-6 py-3 text-[15px] font-medium hover:bg-white/10">Voir le code</a>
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

      <footer className="border-t border-neutral-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-neutral-400">
          <span>Bulletin de Paie · open source, licence MIT</span>
          <span>Barèmes 2026 issus de sources secondaires, à vérifier avant usage officiel.</span>
          <a href={DEPOT} className="hover:text-neutral-700">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
