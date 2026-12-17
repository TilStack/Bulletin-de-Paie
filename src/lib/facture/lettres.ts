/** Montant en toutes lettres, en français (orthographe traditionnelle) ou en anglais. */

const UNITES_FR = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
const DIZAINES_FR = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante"];

/** 0 à 99. */
function deuxChiffresFr(n: number): string {
  if (n <= 16) return UNITES_FR[n];
  if (n < 20) return `dix-${UNITES_FR[n - 10]}`;
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d === 7 || d === 9) {
    const base = d === 7 ? "soixante" : "quatre-vingt";
    if (d === 7 && u === 1) return "soixante et onze";
    return `${base}-${deuxChiffresFr(10 + u)}`;
  }
  if (d === 8) return u === 0 ? "quatre-vingts" : `quatre-vingt-${UNITES_FR[u]}`;
  if (u === 0) return DIZAINES_FR[d];
  if (u === 1) return `${DIZAINES_FR[d]} et un`;
  return `${DIZAINES_FR[d]}-${UNITES_FR[u]}`;
}

/** 0 à 999. `final` : le groupe termine le nombre (accord de « cents » et « quatre-vingts »). */
function troisChiffresFr(n: number, final: boolean): string {
  const c = Math.floor(n / 100);
  const r = n % 100;
  let reste = r ? deuxChiffresFr(r) : "";
  if (!final && reste === "quatre-vingts") reste = "quatre-vingt";
  if (c === 0) return reste;
  const cent = c === 1 ? "cent" : `${UNITES_FR[c]} cent${r === 0 && final ? "s" : ""}`;
  return reste ? `${cent} ${reste}` : cent;
}

export function entierEnLettresFr(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "zéro";
  const groupes: [number, string, string][] = [
    [1e9, "milliard", "milliards"],
    [1e6, "million", "millions"],
  ];
  const mots: string[] = [];
  for (const [valeur, sing, plur] of groupes) {
    const q = Math.floor(n / valeur);
    if (q) {
      mots.push(`${troisChiffresFr(q, true)} ${q > 1 ? plur : sing}`);
      n %= valeur;
    }
  }
  const milliers = Math.floor(n / 1000);
  if (milliers) mots.push(milliers === 1 ? "mille" : `${troisChiffresFr(milliers, false)} mille`);
  const reste = n % 1000;
  if (reste) mots.push(troisChiffresFr(reste, true));
  return mots.join(" ");
}

const UNITES_EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const DIZAINES_EN = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function troisChiffresEn(n: number): string {
  const c = Math.floor(n / 100);
  const r = n % 100;
  const reste = r < 20 ? (r ? UNITES_EN[r] : "") : `${DIZAINES_EN[Math.floor(r / 10)]}${r % 10 ? `-${UNITES_EN[r % 10]}` : ""}`;
  if (!c) return reste;
  return `${UNITES_EN[c]} hundred${reste ? ` ${reste}` : ""}`;
}

export function entierEnLettresEn(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "zero";
  const mots: string[] = [];
  for (const [valeur, nom] of [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"]] as const) {
    const q = Math.floor(n / valeur);
    if (q) {
      mots.push(`${troisChiffresEn(q)} ${nom}`);
      n %= valeur;
    }
  }
  if (n) mots.push(troisChiffresEn(n));
  return mots.join(" ");
}

/** Nom de la devise en toutes lettres, au pluriel ; à défaut, le symbole tel quel. */
function nomDevise(devise: string, langue: "fr" | "en"): string {
  const d = devise.trim().toUpperCase();
  if (/^(F\s?CFA|FCFA|XAF|XOF)/.test(d) || d.includes("CFA")) return langue === "fr" ? "francs CFA" : "CFA francs";
  if (d === "€" || d === "EUR") return "euros";
  if (d === "$" || d === "USD") return langue === "fr" ? "dollars" : "US dollars";
  if (d === "£" || d === "GBP") return langue === "fr" ? "livres sterling" : "pounds sterling";
  if (d === "CHF") return langue === "fr" ? "francs suisses" : "Swiss francs";
  if (d === "CAD") return langue === "fr" ? "dollars canadiens" : "Canadian dollars";
  return devise.trim();
}

/** « Deux cent cinquante mille francs CFA », « One hundred euros and 50 cents ». */
export function montantEnLettres(montant: number, devise: string, langue: "fr" | "en"): string {
  const entier = Math.floor(Math.abs(montant) + 1e-9);
  const centimes = Math.round((Math.abs(montant) - entier) * 100);
  const enLettres = langue === "fr" ? entierEnLettresFr : entierEnLettresEn;
  let nom = nomDevise(devise, langue);
  if (entier <= 1) nom = nom.replace(/(\p{L})s\b/gu, "$1"); // un euro, one dollar
  // « deux millions de francs CFA »
  const de = langue === "fr" && entier >= 1e6 && entier % 1e6 === 0 ? "de " : "";
  let texte = `${enLettres(entier)} ${de}${nom}`;
  if (centimes) texte += langue === "fr" ? ` et ${enLettres(centimes)} centime${centimes > 1 ? "s" : ""}` : ` and ${enLettres(centimes)} cent${centimes > 1 ? "s" : ""}`;
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
