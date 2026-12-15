import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "../globals.css";
import { Chargement } from "@/components/Chargement";
import { FournisseurLangue } from "@/components/Langue";
import { LANGUES, dictionnaire, estLangue } from "@/lib/i18n";
import { SCRIPT_THEME } from "@/lib/theme-site";
import { URL_SITE } from "@/lib/site";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const texte = Geist({ variable: "--font-geist", subsets: ["latin"] });

export function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const t = dictionnaire(estLangue(lang) ? lang : "fr").meta;
  return {
    metadataBase: new URL(URL_SITE),
    title: t.titre,
    description: t.description,
    openGraph: { title: t.titre, description: t.ogDescription, locale: lang === "en" ? "en_GB" : "fr_FR", type: "website", siteName: "Bulletin de Paie", images: [{ url: "/og.png", width: 1200, height: 630, alt: t.titre }] },
    twitter: { card: "summary_large_image", title: t.titre, description: t.ogDescription, images: ["/og.png"] },
    alternates: { languages: { fr: "/", en: "/en" } },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  return (
    <html lang={lang} suppressHydrationWarning style={{ "--depart": "1.25s" } as React.CSSProperties} className={`${display.variable} ${texte.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_THEME }} />
      </head>
      <body className="min-h-full">
        <FournisseurLangue langue={lang}>
          <Chargement texte={dictionnaire(lang).chargement.texte} />
          {children}
        </FournisseurLangue>
      </body>
    </html>
  );
}
