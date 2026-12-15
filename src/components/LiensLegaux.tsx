"use client";

import Link from "next/link";
import { chemin } from "@/lib/i18n";
import { PAGES_LEGALES, documentsLegaux } from "@/lib/i18n/legal";
import { PRIX_MODELE, prix } from "@/lib/prix";
import { useLangue } from "./Langue";

/** Liens vers les mentions légales, les CGV et la confidentialité (pieds de page). */
export function LiensLegaux({ className = "" }: { className?: string }) {
  const { langue, t } = useLangue();
  const docs = documentsLegaux(langue, prix(PRIX_MODELE));
  return (
    <nav aria-label={t.legal.autres} className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
      {PAGES_LEGALES.map((p) => (
        <Link key={p} href={chemin(langue, `/${p}`)} className="hover:text-neutral-700 hover:underline">
          {docs[p].court}
        </Link>
      ))}
      <span className="text-neutral-400">{t.commun.faitAvecCoeur}</span>
    </nav>
  );
}
