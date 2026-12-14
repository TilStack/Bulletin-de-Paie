/** Script lancé avant l'affichage : applique le thème choisi (ou celui du système) sans flash. */
export const SCRIPT_THEME = `try{var t=localStorage.getItem("theme");if(t!=="clair"&&t!=="sombre")t=matchMedia("(prefers-color-scheme: dark)").matches?"sombre":"clair";if(t==="sombre")document.documentElement.classList.add("dark")}catch(e){}`;
