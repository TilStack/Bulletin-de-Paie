"use client";

import { useEffect, useState } from "react";
import { useLangue } from "./Langue";

/** Bouton flottant « revenir en haut », visible après un peu de défilement. */
export function HautDePage() {
  const { t } = useLangue();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const maj = () => setVisible(window.scrollY > 600);
    maj();
    window.addEventListener("scroll", maj, { passive: true });
    return () => window.removeEventListener("scroll", maj);
  }, []);

  const remonter = () => {
    const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: doux ? "smooth" : "auto" });
  };

  return (
    <button
      type="button"
      onClick={remonter}
      aria-label={t.commun.hautDePage}
      title={t.commun.hautDePage}
      tabIndex={visible ? 0 : -1}
      className={`haut-de-page no-print fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-[var(--b-primaire)] text-[var(--b-sur-primaire)] shadow-[0_10px_28px_-8px_var(--b-primaire)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-8px_var(--b-primaire)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-primaire)] active:scale-95 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
