// Enregistre la vidéo de démo à partir de la scène /demo/animation.
// Usage : npm run build && npx next start -p 3123, puis
//   node scripts/enregistrer-demo.mjs [http://localhost:3123]
// Nécessite playwright (Chromium) et ffmpeg. Produit public/demo/demo-bulletin.mp4 et public/demo/affiche.jpg.
// Les images viennent du screencast Chrome (CDP), avec leurs horodatages, puis ffmpeg les assemble.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv[2] ?? "http://localhost:3123";
const dossier = mkdtempSync(join(tmpdir(), "demo-"));
const sortie = "public/demo";
mkdirSync(sortie, { recursive: true });

const navigateur = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await navigateur.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await page.goto(`${base}/demo/animation?enregistrement=1`);

const cdp = await page.context().newCDPSession(page);
const images = [];
cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
  const fichier = join(dossier, `${String(images.length).padStart(5, "0")}.jpg`);
  writeFileSync(fichier, Buffer.from(data, "base64"));
  images.push({ fichier, t: metadata.timestamp });
  await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
await page.waitForFunction(() => window.__fin === true, null, { timeout: 180_000, polling: 200 });
const fin = Date.now() / 1000;
const chapitres = await page.evaluate(() => window.__chapitres);
await cdp.send("Page.stopScreencast");
await navigateur.close();

// Liste ffconcat : chaque image dure jusqu'à la suivante.
let liste = "ffconcat version 1.0\n";
images.forEach((im, i) => {
  // La dernière image tient jusqu'à la fin de la scène (l'écran final ne bouge plus).
  const duree = i + 1 < images.length ? images[i + 1].t - im.t : Math.max(fin - im.t, 0.5);
  liste += `file '${im.fichier}'\nduration ${Math.max(duree, 0.001).toFixed(4)}\n`;
});
liste += `file '${images.at(-1).fichier}'\n`;
const fichierListe = join(dossier, "liste.txt");
writeFileSync(fichierListe, liste);

const mp4 = join(sortie, "demo-bulletin.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", fichierListe, "-vf", "fps=30,scale=1280:720", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "slow", "-movflags", "+faststart", "-an", mp4], { stdio: "inherit" });
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "14", "-i", mp4, "-frames:v", "1", "-q:v", "3", join(sortie, "affiche.jpg")], { stdio: "inherit" });
const debut = images[0].t;
console.log(`${images.length} images, ${(images.at(-1).t - debut).toFixed(1)} s`);
console.log(JSON.stringify(chapitres));
