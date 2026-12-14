"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { dictionnaire, type Dictionnaire, type Langue } from "@/lib/i18n";

const Contexte = createContext<Langue>("fr");

/** Rend la langue de la page disponible aux composants client. */
export function FournisseurLangue({ langue, children }: { langue: Langue; children: ReactNode }) {
  // Filet de sécurité pour les pages rendues côté client (404) où le script du <head> n'a pas tourné.
  useEffect(() => {
    let choix: string | null = null;
    try {
      choix = localStorage.getItem("theme");
    } catch {
      /* stockage indisponible */
    }
    const sombre = choix === "sombre" || (choix !== "clair" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", sombre);
  }, []);
  return <Contexte.Provider value={langue}>{children}</Contexte.Provider>;
}

export function useLangue(): { langue: Langue; t: Dictionnaire } {
  const langue = useContext(Contexte);
  return { langue, t: dictionnaire(langue) };
}
