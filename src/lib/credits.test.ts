import { describe, expect, it } from "vitest";
import { ajouterAchat, consommer, creditsRestants } from "./credits";
import { lireJeton, nouvelleReference, quantiteDeReference, signerJeton } from "./jeton";

describe("crédits premium", () => {
  it("ajoute, déduplique et consomme dans l'ordre", () => {
    let a = ajouterAchat([], { reference: "r1", jeton: "j", quantite: 2 });
    a = ajouterAchat(a, { reference: "r1", jeton: "j", quantite: 2 });
    a = ajouterAchat(a, { reference: "r2", jeton: "j", quantite: 3 });
    expect(creditsRestants(a)).toBe(5);
    const b = consommer(a, 3)!;
    expect(b.map((x) => x.utilises)).toEqual([2, 1]);
    expect(creditsRestants(b)).toBe(2);
    expect(consommer(b, 3)).toBeNull();
  });
});

describe("jeton signé", () => {
  it("valide un jeton intact et rejette un jeton modifié", () => {
    const ref = nouvelleReference(4);
    expect(quantiteDeReference(ref)).toBe(4);
    const j = signerJeton(ref, 4, "secret");
    expect(lireJeton(j, "secret")).toEqual({ reference: ref, quantite: 4 });
    expect(lireJeton(j.replace(".4.", ".40."), "secret")).toBeNull();
    expect(lireJeton(j, "autre")).toBeNull();
  });
  it("refuse une référence étrangère", () => {
    expect(quantiteDeReference("commande-123")).toBeNull();
    expect(quantiteDeReference("bp-0-abc-def")).toBeNull();
  });
});
