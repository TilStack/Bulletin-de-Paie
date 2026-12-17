import { describe, expect, it } from "vitest";
import { calculerFacture, prochainNumero, type LigneFacture } from "./calcul";
import { entierEnLettresEn, entierEnLettresFr, montantEnLettres } from "./lettres";

const ligne = (p: Partial<LigneFacture>): LigneFacture => ({ id: "x", designation: "", quantite: 1, unite: "", prixUnitaire: 0, remise: 0, tva: 0, ...p });

describe("calculerFacture", () => {
  it("applique remise et TVA camerounaise (19,25 %) en FCFA", () => {
    const r = calculerFacture(
      [
        ligne({ id: "a", quantite: 3, prixUnitaire: 150_000, remise: 0.1, tva: 0.1925 }),
        ligne({ id: "b", quantite: 1, prixUnitaire: 50_000, tva: 0.1925 }),
      ],
      { decimales: 0 },
    );
    expect(r.lignes.map((l) => l.montantHT)).toEqual([405_000, 50_000]);
    expect(r.totalBrutHT).toBe(500_000);
    expect(r.totalRemises).toBe(45_000);
    expect(r.totalHT).toBe(455_000);
    expect(r.tva).toEqual([{ taux: 0.1925, base: 455_000, montant: 87_588 }]);
    expect(r.totalTTC).toBe(542_588);
    expect(r.netAPayer).toBe(542_588);
  });

  it("sépare les taux, arrondit au centime et déduit l'acompte", () => {
    const r = calculerFacture(
      [
        ligne({ id: "a", quantite: 2.5, prixUnitaire: 80, tva: 0.2 }),
        ligne({ id: "b", quantite: 3, prixUnitaire: 12.35, tva: 0.055 }),
        ligne({ id: "c", quantite: 1, prixUnitaire: 10, tva: 0 }),
      ],
      { decimales: 2, acompte: 100 },
    );
    expect(r.totalHT).toBe(247.05);
    expect(r.tva).toEqual([
      { taux: 0.2, base: 200, montant: 40 },
      { taux: 0.055, base: 37.05, montant: 2.04 },
    ]);
    expect(r.totalTTC).toBe(289.09);
    expect(r.acompte).toBe(100);
    expect(r.netAPayer).toBe(189.09);
  });

  it("ignore les valeurs négatives et plafonne l'acompte au TTC", () => {
    const r = calculerFacture([ligne({ quantite: -2, prixUnitaire: 100 }), ligne({ quantite: 1, prixUnitaire: 100, remise: 2 })], { decimales: 0, acompte: 500 });
    expect(r.totalHT).toBe(0);
    expect(r.acompte).toBe(0);
    expect(r.netAPayer).toBe(0);
  });
});

describe("prochainNumero", () => {
  it("suit le plus grand numéro de l'année et du préfixe", () => {
    expect(prochainNumero([], "FAC", 2026)).toBe("FAC-2026-001");
    expect(prochainNumero(["FAC-2026-001", "FAC-2026-009", "FAC-2025-040", "DEV-2026-050", "libre"], "FAC", 2026)).toBe("FAC-2026-010");
  });
});

describe("montant en lettres", () => {
  it("écrit les nombres en français", () => {
    expect(entierEnLettresFr(21)).toBe("vingt et un");
    expect(entierEnLettresFr(71)).toBe("soixante et onze");
    expect(entierEnLettresFr(80)).toBe("quatre-vingts");
    expect(entierEnLettresFr(81)).toBe("quatre-vingt-un");
    expect(entierEnLettresFr(99)).toBe("quatre-vingt-dix-neuf");
    expect(entierEnLettresFr(200)).toBe("deux cents");
    expect(entierEnLettresFr(201)).toBe("deux cent un");
    expect(entierEnLettresFr(1000)).toBe("mille");
    expect(entierEnLettresFr(80_000)).toBe("quatre-vingt mille");
    expect(entierEnLettresFr(200_000)).toBe("deux cent mille");
    expect(entierEnLettresFr(542_588)).toBe("cinq cent quarante-deux mille cinq cent quatre-vingt-huit");
    expect(entierEnLettresFr(2_000_000)).toBe("deux millions");
    expect(entierEnLettresFr(1_080_000_000)).toBe("un milliard quatre-vingts millions");
  });

  it("écrit les nombres en anglais", () => {
    expect(entierEnLettresEn(0)).toBe("zero");
    expect(entierEnLettresEn(542_588)).toBe("five hundred forty-two thousand five hundred eighty-eight");
    expect(entierEnLettresEn(2_000_013)).toBe("two million thirteen");
  });

  it("ajoute la devise et les centimes", () => {
    expect(montantEnLettres(542_588, "FCFA", "fr")).toBe("Cinq cent quarante-deux mille cinq cent quatre-vingt-huit francs CFA");
    expect(montantEnLettres(189.09, "€", "fr")).toBe("Cent quatre-vingt-neuf euros et neuf centimes");
    expect(montantEnLettres(1.5, "$", "en")).toBe("One US dollar and fifty cents");
    expect(montantEnLettres(2_000_000, "FCFA", "fr")).toBe("Deux millions de francs CFA");
  });
});

describe("état des factures", async () => {
  const { estEtatFacturesValide, etatFacturesInitial, nouvelleFacture, plusJours } = await import("./etat");
  it("valide l'exemple et refuse une sauvegarde de bulletins", () => {
    expect(estEtatFacturesValide(etatFacturesInitial())).toBe(true);
    expect(estEtatFacturesValide(JSON.parse(JSON.stringify(etatFacturesInitial("en"))))).toBe(true);
    expect(estEtatFacturesValide({ version: 1, salaries: [] })).toBe(false);
  });
  it("numérote la facture suivante et fixe l'échéance à 30 jours", () => {
    const e = etatFacturesInitial();
    const f = nouvelleFacture(e);
    expect(f.numero).toBe(`FAC-${f.date.slice(0, 4)}-002`);
    expect(f.echeance).toBe(plusJours(f.date, 30));
    expect(plusJours("2026-12-15", 30)).toBe("2027-01-14");
  });
});
