"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Reglages } from "./Reglages";

interface Props {
  liens: { href: string; label: string }[];
  github: string;
  creer: { href: string; label: string };
  libelles: { ouvrir: string; fermer: string };
}

/** Menu déroulant des petits écrans (le menu complet s'affiche dès 1024 px). */
export function MenuMobile({ liens, github, creer, libelles }: Props) {
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    if (!ouvert) return;
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert]);

  return (
    <div className="ml-auto lg:ml-0 lg:hidden min-[400px]:ml-0">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls="menu-mobile"
        aria-label={ouvert ? libelles.fermer : libelles.ouvrir}
        className="grid h-9 w-9 place-items-center rounded-full border border-neutral-200 text-neutral-700 hover:border-neutral-400"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          {ouvert ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {ouvert && (
        <div id="menu-mobile" className="apparition absolute inset-x-4 top-full mt-2 rounded-3xl border border-neutral-200 bg-white p-2 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)]">
          <ul className="grid gap-0.5">
            {liens.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOuvert(false)} className="flex rounded-2xl px-4 py-3 text-[15px] font-medium text-neutral-800 hover:bg-neutral-50">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex justify-center border-t border-neutral-100 pt-2 min-[400px]:hidden">
            <Reglages />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-neutral-100 p-2 pt-3">
            <a href={github} className="flex items-center justify-center rounded-full border border-neutral-200 py-2.5 text-sm font-medium text-neutral-800 hover:border-neutral-400">GitHub</a>
            <Link href={creer.href} onClick={() => setOuvert(false)} className="flex items-center justify-center rounded-full bg-[var(--b-primaire)] py-2.5 text-center text-sm font-semibold text-[var(--b-sur-primaire)]">
              {creer.label}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
