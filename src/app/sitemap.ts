import type { MetadataRoute } from "next";
import { chemin } from "@/lib/i18n";
import { URL_SITE } from "@/lib/site";

const pages = ["/", "/creer", "/facture", "/demo", "/mentions-legales", "/cgv", "/confidentialite"];

/** Chaque page existe en français (sans préfixe) et en anglais (/en). */
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: URL_SITE + chemin("fr", p),
    changeFrequency: "monthly",
    priority: p === "/" ? 1 : p === "/creer" || p === "/facture" ? 0.9 : 0.5,
    alternates: { languages: { fr: URL_SITE + chemin("fr", p), en: URL_SITE + chemin("en", p) } },
  }));
}
