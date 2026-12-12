import type { BaremePaie } from "../types";
import { bareme2026 } from "./2026";

export const baremes: Record<number, BaremePaie> = { 2026: bareme2026 };

export function baremePour(annee: number): BaremePaie {
  const b = baremes[annee];
  if (!b) throw new RangeError(`Aucun barème pour l'année ${annee}`);
  return b;
}

export { bareme2026 };
