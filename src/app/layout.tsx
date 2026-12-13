import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bulletin de Paie · Cameroun",
  description:
    "Générateur open source de bulletins de paie camerounais (CNPS, IRPP, CAC, CFC, RAV, TDL), éditable et imprimable en PDF.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
