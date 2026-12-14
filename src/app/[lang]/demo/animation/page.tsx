import type { Metadata } from "next";
import { Scene } from "./Scene";

export const metadata: Metadata = {
  title: "Démo animée · Bulletin de Paie",
  robots: { index: false },
};

/** Scène 1280 × 720 de la démo, sans écran de chargement (sert à enregistrer la vidéo). */
export default function Page() {
  return (
    <main className="papier grid min-h-screen place-items-center bg-neutral-900">
      <style>{".splash{display:none!important}"}</style>
      <Scene />
    </main>
  );
}
