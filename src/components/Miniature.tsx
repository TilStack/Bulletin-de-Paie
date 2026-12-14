"use client";

import { modeleParId, type IdModele } from "@/components/modeles";
import { employeurExemple, periodeExemple, resultatExemple, salarieExemple } from "@/lib/exemple";
import type { Theme } from "@/lib/theme";

const LARGEUR_A4 = 794;
const HAUTEUR_A4 = 1123;

/** Vrai modèle de bulletin, réduit et non interactif, pour les vitrines. */
export function Miniature({ modele, theme, largeur = 260, className = "" }: { modele: IdModele; theme: Theme; largeur?: number; className?: string }) {
  const Modele = modeleParId(modele).composant;
  const echelle = largeur / LARGEUR_A4;
  return (
    <div
      aria-hidden
      inert
      className={`pointer-events-none select-none overflow-hidden rounded-lg bg-white ${className}`}
      style={{ width: largeur, height: HAUTEUR_A4 * echelle }}
    >
      <div style={{ width: LARGEUR_A4, transform: `scale(${echelle})`, transformOrigin: "top left" }} className="[&_.bulletin]:shadow-none">
        <Modele
          theme={theme}
          simulation={false}
          employeur={employeurExemple}
          periode={periodeExemple}
          salarie={salarieExemple}
          resultat={resultatExemple}
        />
      </div>
    </div>
  );
}
