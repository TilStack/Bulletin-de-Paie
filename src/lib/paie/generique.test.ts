import { describe, expect, it } from "vitest";
import { calculerGenerique } from "./generique";

describe("calcul « autre pays »", () => {
  it("applique les taux saisis, le plafond et garde les centimes", () => {
    const r = calculerGenerique({
      rubriques: [
        { libelle: "Salaire de base", montant: 2500, soumisCnps: true, soumisImpot: true, salaireBase: true },
        { libelle: "Transport", montant: 75.5, soumisCnps: false, soumisImpot: false },
      ],
      cotisations: [
        { libelle: "Retraite", assiette: "cotisable", tauxSalarie: 0.069, tauxEmployeur: 0.0855, plafond: 2000 },
        { libelle: "Impôt sur le revenu", assiette: "imposable", tauxSalarie: 0.1, tauxEmployeur: 0 },
      ],
      retenuesDiverses: [{ libelle: "Avance", montant: 100 }],
    });
    expect(r.brutTotal).toBe(2575.5);
    expect(r.retenues.map((l) => [l.libelle, l.base, l.montant])).toEqual([
      ["Retraite", 2000, 138],
      ["Impôt sur le revenu", 2500, 250],
      ["Avance", 100, 100],
    ]);
    expect(r.totalRetenues).toBe(488);
    expect(r.netAPayer).toBe(2087.5);
    expect(r.chargesPatronales).toEqual([{ code: "COTIS_EMP", libelle: "Retraite", base: 2000, taux: 0.0855, montant: 171 }]);
    expect(r.coutEmployeur).toBe(2746.5);
    expect(r.cumuls).toMatchObject({ irpp: 250, cnpsSalarie: 138, net: 2087.5 });
  });

  it("sans cotisation, le net est le brut moins les retenues diverses", () => {
    const r = calculerGenerique({ rubriques: [{ libelle: "Salaire", montant: 1000, soumisCnps: true, soumisImpot: true }], cotisations: [] });
    expect(r.netAPayer).toBe(1000);
    expect(r.chargesPatronales).toEqual([]);
  });
});
