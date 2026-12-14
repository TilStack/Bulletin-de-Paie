import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_LANGUE, chemin, estLangue, langueNavigateur, sansLangue } from "@/lib/i18n/langues";

/**
 * Routage des langues :
 * - /en/… est servi tel quel ;
 * - /fr/… redirige vers l'adresse sans préfixe (le français est la langue par défaut) ;
 * - toute autre adresse est servie en français (réécriture interne vers /fr/…),
 *   sauf si le visiteur a choisi l'anglais (cookie) ou, à défaut de choix, si son navigateur le préfère.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const url = request.nextUrl.clone();
    url.pathname = sansLangue(pathname);
    return NextResponse.redirect(url);
  }

  const choix = request.cookies.get(COOKIE_LANGUE)?.value;
  const langue = estLangue(choix) ? choix : langueNavigateur(request.headers.get("accept-language"));
  if (langue === "en") {
    const url = request.nextUrl.clone();
    url.pathname = chemin("en", pathname);
    url.search = search;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/fr${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Ni l'API, ni les fichiers internes, ni les fichiers publics (tout chemin avec une extension).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
