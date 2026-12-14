/**
 * Bulli, la mascotte : une fiche de paie souriante, coin plié jaune, qui salue
 * et tient une pièce. Version vectorielle ; une illustration générée peut la
 * remplacer (voir docs/mascotte.md).
 */
export function Mascotte({ className = "h-40 w-40", anime = true }: { className?: string; anime?: boolean }) {
  return (
    <svg viewBox="0 0 200 220" className={`${className} ${anime ? "mascotte-anime" : ""}`} role="img" aria-label="Bulli, la mascotte de Bulletin de Paie">
      <ellipse cx="100" cy="208" rx="52" ry="7" fill="#1e1b4b" opacity="0.12" className="mascotte-ombre" />
      <g className="mascotte-corps">
        {/* Jambes */}
        <rect x="70" y="178" width="13" height="22" rx="6.5" fill="#4c1d95" />
        <rect x="117" y="178" width="13" height="22" rx="6.5" fill="#4c1d95" />
        <ellipse cx="74" cy="201" rx="13" ry="6" fill="#1e1b4b" />
        <ellipse cx="126" cy="201" rx="13" ry="6" fill="#1e1b4b" />

        {/* Bras droit (tient la pièce) */}
        <path d="M158 120 q22 6 24 26" fill="none" stroke="#5b21b6" strokeWidth="9" strokeLinecap="round" />
        <circle cx="183" cy="150" r="15" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
        <path d="M183 141v18m-5-14h7a3.5 3.5 0 0 1 0 7h-4a3.5 3.5 0 0 0 0 7h7" fill="none" stroke="#a16207" strokeWidth="2.4" strokeLinecap="round" />

        {/* Feuille */}
        <path d="M58 18h66l36 36v118a14 14 0 0 1-14 14H58a14 14 0 0 1-14-14V32a14 14 0 0 1 14-14z" fill="#fff" stroke="#5b21b6" strokeWidth="5" strokeLinejoin="round" />
        <path d="M124 18v26a10 10 0 0 0 10 10h26z" fill="#facc15" stroke="#5b21b6" strokeWidth="5" strokeLinejoin="round" />

        {/* Visage */}
        <g className="mascotte-yeux">
          <ellipse cx="82" cy="82" rx="7.5" ry="9.5" fill="#1e1b4b" />
          <ellipse cx="120" cy="82" rx="7.5" ry="9.5" fill="#1e1b4b" />
          <circle cx="84.5" cy="78.5" r="2.6" fill="#fff" />
          <circle cx="122.5" cy="78.5" r="2.6" fill="#fff" />
        </g>
        <circle cx="68" cy="100" r="7" fill="#f9a8d4" opacity="0.7" />
        <circle cx="134" cy="100" r="7" fill="#f9a8d4" opacity="0.7" />
        <path d="M89 101q12 12 24 0" fill="none" stroke="#1e1b4b" strokeWidth="4" strokeLinecap="round" />

        {/* Lignes du bulletin */}
        <rect x="64" y="128" width="44" height="6" rx="3" fill="#ddd6fe" />
        <rect x="64" y="142" width="74" height="6" rx="3" fill="#ddd6fe" />
        <rect x="64" y="157" width="74" height="10" rx="5" fill="#facc15" />

        {/* Bras gauche (salue) */}
        <g className="mascotte-bras">
          <path d="M45 118 q-24 -6 -28 -34" fill="none" stroke="#5b21b6" strokeWidth="9" strokeLinecap="round" />
          <circle cx="17" cy="80" r="9" fill="#fff" stroke="#5b21b6" strokeWidth="4" />
        </g>
      </g>
    </svg>
  );
}
