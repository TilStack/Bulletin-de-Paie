"use client";

import { useEffect } from "react";

/** Après l'écran de chargement, les animations d'entrée des pages suivantes démarrent sans attendre. */
export function FinChargement() {
  useEffect(() => {
    const t = window.setTimeout(() => document.documentElement.style.setProperty("--depart", "0s"), 1800);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
