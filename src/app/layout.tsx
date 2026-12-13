import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const texte = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bulletin de Paie · Cameroun",
  description:
    "Générateur open source de bulletins de paie camerounais (CNPS, IRPP, CAC, CFC, RAV, TDL), éditable et imprimable en PDF.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${display.variable} ${texte.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
