import { describe, expect, it } from "vitest";
import { palettes, texteSur, themeValide, themeParDefaut } from "./theme";

describe("thème", () => {
  it("choisit un texte lisible", () => {
    expect(texteSur("#5b21b6")).toBe("#ffffff");
    expect(texteSur("#facc15")).toBe("#111111");
    expect(texteSur("#0a0a0a")).toBe("#ffffff");
  });
  it("chaque palette a des couleurs valides", () => {
    for (const p of palettes) expect(themeValide(p)).toEqual(p);
  });
  it("retombe sur le thème par défaut si la sauvegarde est invalide", () => {
    expect(themeValide(undefined)).toEqual(themeParDefaut);
    expect(themeValide({ primaire: "rouge", accent: "#000000" })).toEqual(themeParDefaut);
  });
});
