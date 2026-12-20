import type { Metadata } from "next";
import type { ReactNode } from "react";
import { dictionnaire, estLangue } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = dictionnaire(estLangue(lang) ? lang : "fr").facture;
  return { title: t.metaTitre, description: t.metaDescription };
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
