import { notFound } from "next/navigation";

/** Toute adresse inconnue affiche la page 404 de la langue courante. */
export default function Reste() {
  notFound();
}
