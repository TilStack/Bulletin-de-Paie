import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import { Chargement } from "@/components/Chargement";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const texte = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://bulletin-de-paie-six.vercel.app"),
  openGraph: { title: "Bulletin de Paie · Cameroun", description: "Bulletins de paie camerounais calculés, éditables et prêts en PDF.", locale: "fr_CM", type: "website" },
  title: "Bulletin de Paie · Cameroun",
  description:
    "Générateur open source de bulletins de paie camerounais (CNPS, IRPP, CAC, CFC, RAV, TDL), éditable et imprimable en PDF.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" style={{ "--depart": "1.25s" } as React.CSSProperties} className={`${display.variable} ${texte.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Chargement />
        {children}
      </body>
    </html>
  );
}
