"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";

const LARGEUR_A4 = 794;

/**
 * Réduit la feuille A4 pour qu'elle tienne dans la largeur disponible (téléphone, tablette),
 * sans défilement horizontal. À l'impression et dans le PDF, la feuille garde sa taille réelle.
 */
export const AjusteLargeur = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(function AjusteLargeur({ children, className = "" }, ref) {
  const cadre = useRef<HTMLDivElement>(null);
  const interieur = useRef<HTMLDivElement>(null);
  const [echelle, setEchelle] = useState(1);
  useImperativeHandle(ref, () => interieur.current as HTMLDivElement);

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const mesurer = () => setEchelle(Math.min(1, el.clientWidth / LARGEUR_A4));
    mesurer();
    const obs = new ResizeObserver(mesurer);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={cadre} className={className}>
      <div ref={interieur} className="ajuste" style={echelle < 1 ? { zoom: echelle } : undefined}>
        {children}
      </div>
    </div>
  );
});
