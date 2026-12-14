"use client";

import Link from "next/link";
import { Mascotte } from "@/components/Mascotte";
import { useLangue } from "@/components/Langue";
import { chemin } from "@/lib/i18n";

export default function PageIntrouvable() {
  const { langue, t } = useLangue();
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(60%_60%_at_50%_30%,var(--fond-halo),var(--color-white))] px-4 text-center">
      <div className="flex flex-col items-center">
        <Mascotte pose="oups" className="h-48 w-48" />
        <p className="font-display mt-4 text-6xl font-semibold tracking-tight text-[#5b21b6] dark:text-[#a78bfa]">404</p>
        <h1 className="font-display mt-2 text-2xl font-semibold text-neutral-950">{t.introuvable.titre}</h1>
        <p className="mt-2 max-w-md text-neutral-500">{t.introuvable.texte}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={chemin(langue, "/")} className="rounded-full border border-neutral-200 px-5 py-2.5 font-medium text-neutral-800 hover:border-neutral-400">{t.commun.accueil}</Link>
          <Link href={chemin(langue, "/creer")} className="rounded-full bg-[#5b21b6] px-5 py-2.5 font-semibold text-[#fff] hover:opacity-90">{t.commun.creerBulletin}</Link>
        </div>
      </div>
    </main>
  );
}
