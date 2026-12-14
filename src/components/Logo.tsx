/** Logo : feuille de paie blanche sur carré violet, coin plié et ligne « net » en jaune. */
export function LogoMarque({ className = "h-8 w-8", anime = false }: { className?: string; anime?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} ${anime ? "logo-anime" : ""}`} role="img" aria-label="Bulletin de Paie">
      <rect width="48" height="48" rx="13" fill="#5b21b6" />
      <path className="logo-feuille" d="M15 9h13.5L36 16.5V37a2.5 2.5 0 0 1-2.5 2.5h-18.5A2.5 2.5 0 0 1 12.5 37V11.5A2.5 2.5 0 0 1 15 9z" fill="#fff" />
      <path className="logo-coin" d="M28.5 9v5.5a2 2 0 0 0 2 2H36z" fill="#facc15" />
      <rect className="logo-l1" x="17" y="21" width="10" height="2.6" rx="1.3" fill="#c4b5fd" />
      <rect className="logo-l2" x="17" y="26" width="14.5" height="2.6" rx="1.3" fill="#c4b5fd" />
      <rect className="logo-net" x="17" y="31.5" width="14.5" height="3.6" rx="1.8" fill="#facc15" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <LogoMarque />
      <span className="font-display whitespace-nowrap text-base font-semibold leading-none tracking-tight text-neutral-900 min-[360px]:text-lg">
        Bulletin de <span className="text-[#5b21b6] dark:text-[#a78bfa]">Paie</span>
      </span>
    </span>
  );
}
