import { en } from "./en";
import { fr, type Dictionnaire } from "./fr";
import type { Langue } from "./langues";

export type { Dictionnaire };
export * from "./langues";

const dictionnaires: Record<Langue, Dictionnaire> = { fr, en };
export const dictionnaire = (l: Langue): Dictionnaire => dictionnaires[l];
