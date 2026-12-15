const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Montant : entier sans décimales (FCFA), sinon deux décimales (devises à centimes). */
export const fcfa = (n: number): string => (Number.isInteger(n) ? nf : nf2).format(n);

export const pourcent = (t?: number): string =>
  t === undefined ? "" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(t * 100)} %`;

export function libelleMois(mois: string, locale = "fr-FR"): string {
  const [a, m] = mois.split("-").map(Number);
  if (!a || !m) return mois;
  const s = new Date(a, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function dateFr(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR");
}
