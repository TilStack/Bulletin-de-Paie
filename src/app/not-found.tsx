import Link from "next/link";
import { Mascotte } from "@/components/Mascotte";

export default function PageIntrouvable() {
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(60%_60%_at_50%_30%,#f5f3ff,#fff)] px-4 text-center">
      <div className="flex flex-col items-center">
        <Mascotte pose="oups" className="h-48 w-48" />
        <p className="font-display mt-4 text-6xl font-semibold tracking-tight text-[#5b21b6]">404</p>
        <h1 className="font-display mt-2 text-2xl font-semibold text-neutral-950">Oups, cette page n&apos;existe pas</h1>
        <p className="mt-2 max-w-md text-neutral-500">Bulli a cherché partout, sans la trouver. Le lien est peut-être ancien ou mal recopié.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full border border-neutral-200 px-5 py-2.5 font-medium text-neutral-800 hover:border-neutral-400">Accueil</Link>
          <Link href="/creer" className="rounded-full bg-[#5b21b6] px-5 py-2.5 font-semibold text-white hover:opacity-90">Créer un bulletin</Link>
        </div>
      </div>
    </main>
  );
}
