"use client";

import type { ComponentType } from "react";
import { Classique } from "./Classique";
import { Epure } from "./Epure";
import { Moderne } from "./Moderne";
import { Prestige } from "./Prestige";
import type { ModeleProps } from "./commun";

export type IdModele = "classique" | "epure" | "moderne" | "prestige";

export interface InfoModele {
  id: IdModele;
  nom: string;
  description: string;
  premium: boolean;
  composant: ComponentType<ModeleProps>;
}

export const modeles: InfoModele[] = [
  { id: "classique", nom: "Classique", description: "Bandeau de couleur, blocs encadrés", premium: false, composant: Classique },
  { id: "epure", nom: "Épuré", description: "Sobre, économe en encre", premium: false, composant: Epure },
  { id: "moderne", nom: "Moderne", description: "Colonne latérale colorée, logo", premium: true, composant: Moderne },
  { id: "prestige", nom: "Prestige", description: "Logo, en-tête centré, synthèse chiffrée", premium: true, composant: Prestige },
];

export const modeleParId = (id: unknown): InfoModele => modeles.find((m) => m.id === id) ?? modeles[0];

export type { ModeleProps };
