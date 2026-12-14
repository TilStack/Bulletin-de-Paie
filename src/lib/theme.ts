import type { CSSProperties } from "react";

export interface Theme {
  nom: string;
  primaire: string;
  accent: string;
}

export const palettes: Theme[] = [
  { nom: "Violet & jaune", primaire: "#5b21b6", accent: "#facc15" },
  { nom: "Corail", primaire: "#f43f5e", accent: "#0a0a0a" },
  { nom: "Cameroun", primaire: "#007a5e", accent: "#fcd116" },
  { nom: "Océan", primaire: "#0e7490", accent: "#fde68a" },
  { nom: "Forêt", primaire: "#166534", accent: "#fcd34d" },
  { nom: "Nuit & ambre", primaire: "#111827", accent: "#f59e0b" },
  { nom: "Prune & rose", primaire: "#701a75", accent: "#fbcfe8" },
  { nom: "Sobre (impression N&B)", primaire: "#262626", accent: "#e5e5e5" },
];

export const themeParDefaut: Theme = palettes[0];

const HEX = /^#[0-9a-f]{6}$/i;
export const estCouleur = (c: unknown): c is string => typeof c === "string" && HEX.test(c);

export function themeValide(t: unknown): Theme {
  const x = t as Partial<Theme> | undefined;
  if (x && estCouleur(x.primaire) && estCouleur(x.accent)) {
    return { nom: typeof x.nom === "string" ? x.nom : "Personnalisée", primaire: x.primaire, accent: x.accent };
  }
  return themeParDefaut;
}

/** Luminance relative WCAG d'une couleur #rrggbb. */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texte lisible sur un fond : blanc dès que le contraste atteint 3:1 (texte gras), sinon presque noir. */
export function texteSur(fond: string): string {
  return 1.05 / (luminance(fond) + 0.05) >= 3 ? "#ffffff" : "#111111";
}

/** Variables CSS consommées par l'app et le bulletin. */
export function variablesTheme(t: Theme): CSSProperties {
  return {
    "--b-primaire": t.primaire,
    "--b-texte-primaire": t.primaire,
    "--b-accent": t.accent,
    "--b-sur-primaire": texteSur(t.primaire),
    "--b-sur-accent": texteSur(t.accent),
    "--b-teinte": `color-mix(in srgb, ${t.primaire} 9%, white)`,
    "--b-ligne": `color-mix(in srgb, ${t.primaire} 18%, white)`,
    "--b-doux": `color-mix(in srgb, ${t.primaire} 65%, #6b7280)`,
    "--b-fonce": `color-mix(in srgb, ${t.primaire} 80%, black)`,
  } as CSSProperties;
}
