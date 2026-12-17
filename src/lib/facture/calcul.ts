/** Calcul d'une facture : lignes HT, remises, TVA par taux, TTC, acompte, net à payer. */

export interface LigneFacture {
  id: string;
  designation: string;
  quantite: number;
  /** Unité libre : h, jour, pièce, forfait… */
  unite: string;
  prixUnitaire: number;
  /** Remise en fraction (0,1 = 10 %). */
  remise: number;
  /** Taux de TVA en fraction (0,1925 = 19,25 %). */
  tva: number;
}

export interface ResultatLigne {
  id: string;
  brutHT: number;
  remise: number;
  montantHT: number;
}

export interface TvaParTaux {
  taux: number;
  base: number;
  montant: number;
}

export interface ResultatFacture {
  lignes: ResultatLigne[];
  totalBrutHT: number;
  totalRemises: number;
  totalHT: number;
  tva: TvaParTaux[];
  totalTVA: number;
  totalTTC: number;
  acompte: number;
  netAPayer: number;
}

/** Arrondi à l'unité (FCFA) ou au centime. Le petit epsilon corrige 1,005 → 1,01. */
export function arrondir(n: number, decimales: 0 | 2): number {
  const f = decimales === 2 ? 100 : 1;
  return Math.round((n + Math.sign(n) * Number.EPSILON) * f) / f;
}

const positif = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function calculerFacture(lignes: LigneFacture[], options: { decimales: 0 | 2; acompte?: number }): ResultatFacture {
  const d = options.decimales;
  const res: ResultatLigne[] = lignes.map((l) => {
    const brutHT = arrondir(positif(l.quantite) * positif(l.prixUnitaire), d);
    const remise = arrondir(brutHT * Math.min(1, positif(l.remise)), d);
    return { id: l.id, brutHT, remise, montantHT: arrondir(brutHT - remise, d) };
  });

  // La TVA se calcule par taux, sur la somme des bases : un seul arrondi par taux.
  const bases = new Map<number, number>();
  lignes.forEach((l, i) => {
    const taux = positif(l.tva);
    bases.set(taux, (bases.get(taux) ?? 0) + res[i].montantHT);
  });
  const tva = [...bases.entries()]
    .filter(([taux, base]) => taux > 0 && base > 0)
    .sort(([a], [b]) => b - a)
    .map(([taux, base]) => ({ taux, base: arrondir(base, d), montant: arrondir(base * taux, d) }));

  const somme = (xs: number[]) => arrondir(xs.reduce((s, x) => s + x, 0), d);
  const totalBrutHT = somme(res.map((r) => r.brutHT));
  const totalRemises = somme(res.map((r) => r.remise));
  const totalHT = somme(res.map((r) => r.montantHT));
  const totalTVA = somme(tva.map((t) => t.montant));
  const totalTTC = arrondir(totalHT + totalTVA, d);
  const acompte = Math.min(totalTTC, arrondir(positif(options.acompte ?? 0), d));
  return { lignes: res, totalBrutHT, totalRemises, totalHT, tva, totalTVA, totalTTC, acompte, netAPayer: arrondir(totalTTC - acompte, d) };
}

/** Numéro suivant pour un préfixe et une année : FAC-2026-001, FAC-2026-002… */
export function prochainNumero(numeros: string[], prefixe: string, annee: number): string {
  const debut = `${prefixe}-${annee}-`;
  const max = numeros.reduce((m, n) => {
    if (!n.startsWith(debut)) return m;
    const v = Number(n.slice(debut.length));
    return Number.isInteger(v) && v > m ? v : m;
  }, 0);
  return `${debut}${String(max + 1).padStart(3, "0")}`;
}

/** Montant affiché sur la facture : sans décimales (FCFA) ou avec deux décimales. */
export function formatMontant(n: number, decimales: 0 | 2, langue: "fr" | "en"): string {
  return new Intl.NumberFormat(langue === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(n);
}

export function formatTaux(t: number, langue: "fr" | "en"): string {
  return `${new Intl.NumberFormat(langue === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 }).format(t * 100)}${langue === "fr" ? " %" : "%"}`;
}
