import { Mascotte } from "./Mascotte";
import { FinChargement } from "./FinChargement";

/** Écran de chargement affiché à l'ouverture du site (CSS seul, se retire tout seul). */
export function Chargement({ texte }: { texte: string }) {
  return (
    <>
      <div className="splash no-print" aria-hidden>
        <div className="flex flex-col items-center gap-5">
          <Mascotte pose="chargement" prioritaire className="h-32 w-32 drop-shadow-[0_18px_30px_rgba(91,33,182,0.3)]" />
          <p className="font-display text-xl font-semibold tracking-tight text-neutral-900">
            Bulletin de <span className="text-[#5b21b6] dark:text-[#a78bfa]">Paie</span>
          </p>
          <div className="splash-barre"><span /></div>
          <p className="text-xs text-neutral-400">{texte}</p>
        </div>
      </div>
      <FinChargement />
    </>
  );
}
