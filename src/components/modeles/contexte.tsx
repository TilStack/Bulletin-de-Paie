"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Pays } from "@/lib/etat";

/** Pays et devise du bulletin : libellés officiels (CNPS, NIU…) seulement pour le Cameroun. */
const Contexte = createContext<{ pays: Pays; devise: string }>({ pays: "CM", devise: "FCFA" });

export function FournisseurBulletin({ pays, devise, children }: { pays: Pays; devise: string; children: ReactNode }) {
  return <Contexte.Provider value={{ pays, devise }}>{children}</Contexte.Provider>;
}

export function useBulletin() {
  const { pays, devise } = useContext(Contexte);
  const cm = pays === "CM";
  return {
    pays,
    devise,
    libelles: {
      idFiscal: cm ? "NIU" : "N° fiscal",
      idSocial: cm ? "N° CNPS" : "N° sécurité sociale",
      colonneCotisable: cm ? "CNPS" : "Cotisable",
      colonneImposable: cm ? "Impôt" : "Imposable",
      cumulImpots: cm ? "IRPP" : "Impôts",
      cumulCotisations: cm ? "CNPS salarié" : "Cotisations",
    },
  };
}

/** Devise du bulletin, à placer après un montant. */
export function Devise() {
  return <>{useBulletin().devise}</>;
}
