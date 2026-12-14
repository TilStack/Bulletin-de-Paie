import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as creer } from "./route";
import { POST as verifier } from "./verifier/route";
import { lireJeton } from "@/lib/jeton";

const req = (url: string, corps: unknown) => new Request(url, { method: "POST", body: JSON.stringify(corps), headers: { "Content-Type": "application/json" } });

describe("API paiement Notch Pay", () => {
  beforeEach(() => {
    vi.stubEnv("NOTCHPAY_PUBLIC_KEY", "pk_test");
    vi.stubEnv("PREMIUM_SECRET", "secret");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("refuse tant que les clés ne sont pas configurées", async () => {
    vi.stubEnv("NOTCHPAY_PUBLIC_KEY", "");
    expect((await creer(req("https://x.test/api/paiement", { quantite: 1, telephone: "677000000" }))).status).toBe(503);
  });

  it("crée un paiement au bon montant et renvoie l'URL Notch Pay", async () => {
    const f = vi.fn(async () => Response.json({ authorization_url: "https://pay.notchpay.co/abc" }, { status: 201 }));
    vi.stubGlobal("fetch", f);
    const rep = await creer(req("https://x.test/api/paiement", { quantite: 3, telephone: "+237 677 00 00 00" }));
    expect(rep.status).toBe(200);
    expect((await rep.json()).url).toBe("https://pay.notchpay.co/abc");
    const corps = JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(corps).toMatchObject({ amount: 3, currency: "USD", phone: "+237677000000", callback: "https://x.test/creer" });
  });

  it("ne donne un jeton que pour un paiement complet au bon montant", async () => {
    const ref = "bp-2-abc123-def456";
    const tx = (t: object) => vi.stubGlobal("fetch", vi.fn(async () => Response.json({ transaction: { reference: ref, currency: "USD", ...t } })));

    tx({ status: "pending", amount: 2 });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);

    tx({ status: "complete", amount: 1 });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);

    tx({ status: "complete", amount: 900, currency: "XAF" });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(402);

    tx({ status: "complete", amount: 1200, currency: "XAF" });
    expect((await verifier(req("https://x.test/v", { reference: ref }))).status).toBe(200);

    tx({ status: "complete", amount: 2 });
    const rep = await verifier(req("https://x.test/v", { reference: ref }));
    const d = await rep.json();
    expect(rep.status).toBe(200);
    expect(lireJeton(d.jeton, "secret")).toEqual({ reference: ref, quantite: 2 });
  });
});
