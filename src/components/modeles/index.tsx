"use client";

import type { ComponentType } from "react";
import { Classique } from "./Classique";
import { Epure } from "./Epure";
import { Moderne } from "./Moderne";
import { Prestige } from "./Prestige";
import { Compact } from "./Compact";
import { Administratif } from "./Administratif";
import { Elegance } from "./Elegance";
import { Graphique } from "./Graphique";
import type { ModeleProps } from "./commun";

export type IdModele = "classique" | "epure" | "compact" | "administratif" | "moderne" | "prestige" | "elegance" | "graphique";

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
  { id: "compact", nom: "Compact", description: "Gains et retenues côte à côte", premium: false, composant: Compact },
  { id: "administratif", nom: "Administratif", description: "Grille encadrée, style formulaire", premium: false, composant: Administratif },
  { id: "moderne", nom: "Moderne", description: "Colonne latérale colorée, logo", premium: true, composant: Moderne },
  { id: "prestige", nom: "Prestige", description: "Logo, en-tête centré, synthèse chiffrée", premium: true, composant: Prestige },
  { id: "elegance", nom: "Élégance", description: "Net en vedette, typographie raffinée", premium: true, composant: Elegance },
  { id: "graphique", nom: "Graphique", description: "Bandeau sombre, répartition du salaire", premium: true, composant: Graphique },
];

export const modeleParId = (id: unknown): InfoModele => modeles.find((m) => m.id === id) ?? modeles[0];

export type { ModeleProps };
