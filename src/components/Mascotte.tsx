/**
 * Bulli, la mascotte : une fiche de paie souriante qui salue et tient une pièce.
 * Illustration dans public/mascotte/bulli.webp (prompts de génération : docs/mascotte.md).
 */
export function Mascotte({ className = "h-40 w-40", anime = true }: { className?: string; anime?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/mascotte/bulli.webp"
      alt="Bulli, la mascotte de Bulletin de Paie"
      width={589}
      height={640}
      draggable={false}
      className={`select-none object-contain ${anime ? "mascotte-flotte" : ""} ${className}`}
    />
  );
}
