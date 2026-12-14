import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as creer } from "./route";
import { POST as verifier } from "./verifier/route";
import { POST as restaurer } from "../licence/route";
import { lireLicence, signerLicence } from "@/lib/licence-serveur";
import { MODELES_PREMIUM, ajouterLicence, modeleDeReference } from "@/lib/licence";
import { modeles } from "@/components/modeles";

const req = (url: string, corps: unknown) => new Request(url, { method: "POST", body: JSON.stringify(corps), headers: { "Content-Type": "application/json" } });

describe("Licences de modèles premium", () => {
  beforeEach(() => {
    vi.stubEnv("NOTCHPAY_PUBLIC_KEY", "pk_test");
    vi.stubEnv("PREMIUM_SECRET", "secret");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("liste exactement les modèles premium", () => {
    expect([...MODELES_PREMIUM].sort()).toEqual(modeles.filter((m) => m.premium).map((m) => m.id).sort());
  });

  it("refuse tant que les clés ne sont pas configurées", async () => {
    vi.stubEnv("NOTCHPAY_PUBLIC_KEY", "");
    expect((await creer(req("https://x.test/api/paiement", { modele: "prestige", telephone: "677000000" }))).status).toBe(503);
  });

  it("refuse un modèle gratuit ou inconnu", async () => {
    expect((await creer(req("https://x.test/api/paiement", { modele: "classique", telephone: "677000000" }))).status).toBe(400);
  });

  it("crée un paiement au prix d'un modèle et renvoie l'URL Notch Pay", async () => {
    const f = vi.fn(async () => Response.json({ authorization_url: "https://pay.notchpay.co/abc" }, { status: 201 }));
    vi.stubGlobal("fetch", f);
    const rep = await creer(req("https://x.test/api/paiement", { modele: "prestige", nom: "Prestige", telephone: "+237 677 00 00 00" }));
    expect(rep.status).toBe(200);
    const { url, reference } = await rep.json();
    expect(url).toBe("https://pay.notchpay.co/abc");
    expect(modeleDeReference(reference)).toBe("prestige");
    const corps = JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(corps).toMatchObject({ amount: 5, currency: "USD", phone: "+237677000000", callback: "https://x.test/creer" });
  });

  it("ne donne un code que pour un paiement complet au bon montant", async () => {
    const ref = "bp-moderne-abc123-def456";
    const tx = (t: object) => vi.stubGlobal("fetch", vi.fn(async () => Response.json({ transaction: { reference: ref, currency: "USD", ...t } })));

    tx({ status: "pending", amount: 5 });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);
    tx({ status: "complete", amount: 2 });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);
    tx({ status: "complete", amount: 2000, currency: "XAF" });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);
    tx({ status: "complete", amount: 3000, currency: "XAF" });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(200);

    tx({ status: "complete", amount: 5 });
    const d = await (await verifier(req("https://x.test/v", { reference: ref }))).json();
    expect(d.modele).toBe("moderne");
    expect(d.code).toMatch(/^MOD-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    expect(lireLicence(d.code, "secret")).toEqual({ modele: "moderne", code: d.code });
  });

  it("restaure une licence depuis le code ou la référence, refuse un code falsifié", async () => {
    const ref = "bp-elegance-abc123-def456";
    const code = signerLicence(ref, "secret");
    expect(await (await restaurer(req("https://x.test/l", { code }))).json()).toEqual({ modele: "elegance", code });

    // saisie tolérante : minuscules, sans tirets, O pour 0
    expect(await (await restaurer(req("https://x.test/l", { code: ` ${code.toLowerCase().replace(/-/g, "").replace(/0/g, "o")} ` }))).json()).toEqual({ modele: "elegance", code });
    const faux = code.replace("ELE", "PRE");
    expect((await restaurer(req("https://x.test/l", { code: faux }))).status).toBe(400);
    expect(lireLicence(signerLicence(ref, "autre"), "secret")).toBeNull();

    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ transaction: { status: "complete", amount: 5, currency: "USD" } })));
    expect(await (await restaurer(req("https://x.test/l", { code: ref }))).json()).toEqual({ modele: "elegance", code });
  });

  it("ne duplique pas une licence déjà enregistrée", () => {
    const l = { modele: "moderne" as const, code: "x" };
    expect(ajouterLicence(ajouterLicence([], l), { ...l, code: "y" })).toEqual([l]);
  });
});
