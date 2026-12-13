/** Capture une ou plusieurs feuilles A4 et les enregistre dans un PDF (une feuille par page). */
export async function telechargerPdf(feuilles: HTMLElement[], nomFichier: string): Promise<void> {
  const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
  (document.activeElement as HTMLElement | null)?.blur();
  await document.fonts.ready;

  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
  for (const [i, feuille] of feuilles.entries()) {
    const image = await toPng(feuille, {
      pixelRatio: 2.5,
      cacheBust: true,
      backgroundColor: "#ffffff",
      style: { boxShadow: "none", margin: "0" },
    });
    const hauteur = Math.min(297, (feuille.offsetHeight / feuille.offsetWidth) * 210);
    if (i > 0) pdf.addPage();
    pdf.addImage(image, "PNG", 0, 0, 210, hauteur, undefined, "FAST");
  }
  pdf.save(nomFichier);
}
