"use client";

import { usePathname } from "next/navigation";
import { COOKIE_LANGUE, chemin, sansLangue } from "@/lib/i18n";
import { useLangue } from "./Langue";

function basculerTheme() {
  const html = document.documentElement;
  const sombre = !html.classList.contains("dark");
  html.classList.add("theme-anime");
  html.classList.toggle("dark", sombre);
  try {
    localStorage.setItem("theme", sombre ? "sombre" : "clair");
  } catch {
    /* stockage indisponible : le choix vaut pour cette page */
  }
  window.setTimeout(() => html.classList.remove("theme-anime"), 450);
}

/** Boutons de langue (FR/EN) et de thème (clair/sombre), en forme de pilule. */
export function Reglages({ className = "" }: { className?: string }) {
  const { langue, t } = useLangue();
  const page = sansLangue(usePathname() ?? "/");
  const autre = langue === "fr" ? "en" : "fr";

  const changerLangue = () => {
    document.cookie = `${COOKIE_LANGUE}=${autre}; path=/; max-age=31536000; samesite=lax`;
    // Rechargement complet : la langue change aussi <html lang> et le titre de la page.
    window.location.assign(chemin(autre, page) + window.location.hash);
  };

  return (
    <div className={`flex items-center rounded-full border border-neutral-200 p-0.5 ${className}`}>
      <button
        type="button"
        onClick={changerLangue}
        title={langue === "fr" ? t.reglages.versAnglais : t.reglages.versFrancais}
        aria-label={langue === "fr" ? t.reglages.versAnglais : t.reglages.versFrancais}
        className="flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold tracking-wide text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
      >
        <span className={langue === "fr" ? "text-neutral-950" : "text-neutral-400"}>FR</span>
        <span className="text-neutral-300">/</span>
        <span className={langue === "en" ? "text-neutral-950" : "text-neutral-400"}>EN</span>
      </button>
      <button
        type="button"
        onClick={basculerTheme}
        className="grid h-8 w-8 place-items-center rounded-full text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
      >
        <span className="sr-only dark:hidden">{t.reglages.themeSombre}</span>
        <span className="sr-only hidden dark:inline">{t.reglages.themeClair}</span>
        {/* Lune en thème clair, soleil en thème sombre */}
        <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 dark:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        <svg viewBox="0 0 24 24" aria-hidden className="hidden h-4 w-4 dark:block" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      </button>
    </div>
  );
}
