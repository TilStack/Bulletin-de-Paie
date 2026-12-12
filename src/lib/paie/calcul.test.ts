import { describe, expect, it } from "vitest";
import { bareme2026, calculerBulletin, forfaitPalier, impotProgressif } from "./index";
import type { EntreeCalcul, Rubrique } from "./index";

const employeur = { tauxAccidentsTravail: 0.0175, regimePrestationsFamiliales: "general" as const };

function base(montant: number): Rubrique {
  return { libelle: "Salaire de base", montant, soumisCnps: true, soumisImpot: true, salaireBase: true };
}

function calc(montant: number, extra: Partial<EntreeCalcul> = {}) {
  return calculerBulletin({ rubriques: [base(montant)], employeur, bareme: bareme2026, ...extra });
}

function retenue(r: ReturnType<typeof calc>, code: string) {
  return r.retenues.find((l) => l.code === code)!.montant;
}

describe("cas de référence de la spec", () => {
  const cas = [
    { brut: 150_000, pvid: 6_300, rni: 684_000, irpp: 5_700, cac: 570, cfc: 1_500, rav: 1_950, tdl: 1_000, net: 132_980 },
    { brut: 400_000, pvid: 16_800, rni: 2_658_000, irpp: 24_892, cac: 2_489, cfc: 4_000, rav: 4_550, tdl: 2_250, net: 345_019 },
    { brut: 850_000, pvid: 31_500, rni: 6_262_000, irpp: 107_642, cac: 10_764, cfc: 8_500, rav: 11_050, tdl: 2_500, net: 678_044 },
  ];
  for (const c of cas) {
    it(`brut ${c.brut}`, () => {
      const r = calc(c.brut);
      expect(r.revenuNetImposableAnnuel).toBe(c.rni);
      expect(retenue(r, "PVID")).toBe(c.pvid);
      expect(retenue(r, "IRPP")).toBe(c.irpp);
      expect(retenue(r, "CAC")).toBe(c.cac);
      expect(retenue(r, "CFC")).toBe(c.cfc);
      expect(retenue(r, "RAV")).toBe(c.rav);
      expect(retenue(r, "TDL")).toBe(c.tdl);
      expect(r.netAPayer).toBe(c.net);
    });
  }
});

describe("cas limites", () => {
  it("pas d'IRPP sous 62 000", () => {
    const r = calc(61_999);
    expect(retenue(r, "IRPP")).toBe(0);
    expect(retenue(r, "CAC")).toBe(0);
    expect(retenue(r, "TDL")).toBe(0);
  });

  it("à 62 000 le RNI est nul donc l'IRPP aussi, la TDL s'applique", () => {
    const r = calc(62_000);
    // 0,7 × 744 000 − 31 248 − 500 000 = −10 448 → 0
    expect(r.revenuNetImposableAnnuel).toBe(0);
    expect(retenue(r, "IRPP")).toBe(0);
    expect(retenue(r, "TDL")).toBe(250);
  });

  it("plafond CNPS à 750 000 et au-delà", () => {
    expect(retenue(calc(750_000), "PVID")).toBe(31_500);
    expect(retenue(calc(750_001), "PVID")).toBe(31_500);
  });

  it("paliers RAV inclusifs", () => {
    expect(forfaitPalier(bareme2026.rav, 50_000)).toBe(0);
    expect(forfaitPalier(bareme2026.rav, 50_001)).toBe(750);
    expect(forfaitPalier(bareme2026.rav, 1_000_000)).toBe(12_350);
    expect(forfaitPalier(bareme2026.rav, 1_000_001)).toBe(13_000);
  });

  it("paliers TDL", () => {
    expect(forfaitPalier(bareme2026.tdlAnnuelle, 61_999)).toBe(0);
    expect(forfaitPalier(bareme2026.tdlAnnuelle, 62_000)).toBe(3_000);
    expect(forfaitPalier(bareme2026.tdlAnnuelle, 500_000)).toBe(27_000);
    expect(forfaitPalier(bareme2026.tdlAnnuelle, 500_001)).toBe(30_000);
  });

  it("barème IRPP progressif aux bornes", () => {
    const t = bareme2026.irpp.tranches;
    expect(impotProgressif(t, 2_000_000)).toBe(200_000);
    expect(impotProgressif(t, 3_000_000)).toBe(350_000);
    expect(impotProgressif(t, 5_000_000)).toBe(850_000);
    expect(impotProgressif(t, 6_000_000)).toBe(1_200_000);
  });
});

describe("assiettes et options", () => {
  it("une indemnité non soumise ne change que le brut total et le net", () => {
    const r = calculerBulletin({
      rubriques: [base(150_000), { libelle: "Indemnité de transport", montant: 20_000, soumisCnps: false, soumisImpot: false }],
      employeur,
      bareme: bareme2026,
    });
    expect(r.brutTotal).toBe(170_000);
    expect(r.brutImposable).toBe(150_000);
    expect(r.netAPayer).toBe(132_980 + 20_000);
  });

  it("les retenues diverses réduisent le net", () => {
    const r = calc(150_000, { retenuesDiverses: [{ libelle: "Avance", montant: 10_000 }] });
    expect(r.netAPayer).toBe(122_980);
  });

  it("charges patronales à 850 000", () => {
    const r = calc(850_000);
    const m = Object.fromEntries(r.chargesPatronales.map((l) => [l.code, l.montant]));
    expect(m).toEqual({ PVID_EMP: 31_500, PF: 52_500, AT: 14_875, CFC_EMP: 12_750, FNE: 8_500 });
    expect(r.coutEmployeur).toBe(850_000 + 120_125);
  });

  it("cumuls ajoutés aux précédents", () => {
    const r = calc(150_000, { cumulsPrecedents: { brut: 150_000, imposable: 150_000, irpp: 5_700, cnpsSalarie: 6_300, net: 132_980 } });
    expect(r.cumuls).toEqual({ brut: 300_000, imposable: 300_000, irpp: 11_400, cnpsSalarie: 12_600, net: 265_960 });
  });

  it("avertit sous le SMIG", () => {
    expect(calc(50_000).avertissements[0]).toMatch(/SMIG/);
    expect(calc(60_000).avertissements).toEqual([]);
  });

  it("refuse un montant négatif", () => {
    expect(() => calc(-1)).toThrow(RangeError);
  });
});
