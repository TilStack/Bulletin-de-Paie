/** Langues de l'interface. Le français est servi sans préfixe (/creer), l'anglais sous /en (/en/creer). */
export const LANGUES = ["fr", "en"] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_PAR_DEFAUT: Langue = "fr";
export const COOKIE_LANGUE = "langue";

export const estLangue = (x: unknown): x is Langue => x === "fr" || x === "en";

/** Chemin public d'une page dans une langue : chemin("en", "/creer") → "/en/creer". */
export function chemin(langue: Langue, page: string): string {
  const p = page.startsWith("/") ? page : `/${page}`;
  if (langue === LANGUE_PAR_DEFAUT) return p;
  return p === "/" ? `/${langue}` : `/${langue}${p}`;
}

/** Retire le préfixe de langue d'un chemin : "/en/creer" → "/creer". */
export function sansLangue(chemin: string): string {
  const m = /^\/(fr|en)(?=\/|$)/.exec(chemin);
  if (!m) return chemin || "/";
  return chemin.slice(m[0].length) || "/";
}

/** Langue préférée d'après l'en-tête Accept-Language (français par défaut). */
export function langueNavigateur(acceptLanguage: string | null | undefined): Langue {
  if (!acceptLanguage) return LANGUE_PAR_DEFAUT;
  const preferees = acceptLanguage
    .split(",")
    .map((partie) => {
      const [code, ...params] = partie.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { code: code.toLowerCase().slice(0, 2), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((x) => estLangue(x.code))
    .sort((a, b) => b.q - a.q);
  return (preferees[0]?.code as Langue | undefined) ?? LANGUE_PAR_DEFAUT;
}

export const localeDe = (l: Langue) => (l === "en" ? "en-GB" : "fr-FR");
