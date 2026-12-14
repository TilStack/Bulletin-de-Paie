/**
 * Bulli, la mascotte : une fiche de paie souriante, en plusieurs poses.
 * Illustrations dans public/mascotte/ (prompts de génération : docs/mascotte.md).
 */
export type Pose = "bulli" | "salut" | "calcul" | "bravo" | "chargement" | "oups" | "premium";

const tailles: Record<Pose, [number, number]> = {
  bulli: [589, 640],
  salut: [517, 560],
  calcul: [417, 560],
  bravo: [550, 560],
  chargement: [546, 560],
  oups: [460, 560],
  premium: [488, 560],
};

const textes: Record<Pose, string> = {
  bulli: "Bulli, la mascotte de Bulletin de Paie",
  salut: "Bulli salue",
  calcul: "Bulli fait ses calculs",
  bravo: "Bulli fait la fête",
  chargement: "Bulli court",
  oups: "Bulli se gratte la tête",
  premium: "Bulli avec une couronne",
};

export function Mascotte({ pose = "bulli", className = "h-40 w-40", anime = true, prioritaire = false }: { pose?: Pose; className?: string; anime?: boolean; prioritaire?: boolean }) {
  const [l, h] = tailles[pose];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/mascotte/${pose}.webp`}
      alt={textes[pose]}
      width={l}
      height={h}
      draggable={false}
      fetchPriority={prioritaire ? "high" : undefined}
      loading={prioritaire ? "eager" : "lazy"}
      className={`select-none object-contain ${anime ? (pose === "chargement" ? "mascotte-court" : "mascotte-flotte") : ""} ${className}`}
    />
  );
}
