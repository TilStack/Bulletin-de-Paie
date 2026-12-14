import { describe, expect, it } from "vitest";
import { chemin, langueNavigateur, sansLangue } from "./langues";
import { en } from "./en";
import { fr } from "./fr";

describe("langues", () => {
  it("préfixe seulement l'anglais", () => {
    expect(chemin("fr", "/creer")).toBe("/creer");
    expect(chemin("en", "/creer")).toBe("/en/creer");
    expect(chemin("en", "/")).toBe("/en");
  });

  it("retire le préfixe de langue", () => {
    expect(sansLangue("/en/creer")).toBe("/creer");
    expect(sansLangue("/en")).toBe("/");
    expect(sansLangue("/fr/demo")).toBe("/demo");
    expect(sansLangue("/entreprise")).toBe("/entreprise");
  });

  it("lit la préférence du navigateur, français par défaut", () => {
    expect(langueNavigateur("en-US,en;q=0.9")).toBe("en");
    expect(langueNavigateur("fr-CM,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(langueNavigateur("de-DE,en;q=0.5")).toBe("en");
    expect(langueNavigateur("de-DE")).toBe("fr");
    expect(langueNavigateur(null)).toBe("fr");
  });

  it("a autant de chapitres de démo et de rubriques dans les deux langues", () => {
    expect(en.demo.chapitres).toHaveLength(fr.demo.chapitres.length);
    expect(en.formulaire.rubriques).toHaveLength(fr.formulaire.rubriques.length);
    expect(en.accueil.faq("$2")).toHaveLength(fr.accueil.faq("$2").length);
  });
});
