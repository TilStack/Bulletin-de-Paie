"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bulletin } from "@/components/Bulletin";
import { Editeur } from "@/components/Editeur";
import { calculerPour } from "@/lib/bulletin";
import { CLE_STOCKAGE, estEtatValide, etatInitial, nouveauSalarie, nouvelId, type EtatApp } from "@/lib/etat";
import { fcfa } from "@/lib/format";

const bouton =
  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-300";

export default function Page() {
  const [etat, setEtat] = useState<EtatApp | null>(null);
  const [impression, setImpression] = useState<"un" | "tous">("un");
  const fichier = useRef<HTMLInputElement>(null);

  // Chargement depuis le navigateur, après hydratation.
  useEffect(() => {
    let initial = etatInitial();
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (brut) {
        const lu: unknown = JSON.parse(brut);
        if (estEtatValide(lu)) initial = lu;
      }
    } catch {
      /* stockage illisible : on repart de l'exemple */
    }
    setEtat(initial); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    if (etat) localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  }, [etat]);

  useEffect(() => {
    const fin = () => setImpression("un");
    window.addEventListener("afterprint", fin);
    return () => window.removeEventListener("afterprint", fin);
  }, []);

  const resultats = useMemo(() => {
    if (!etat) return new Map();
    return new Map(etat.salaries.map((s) => [s.id, calculerPour(etat, s)]));
  }, [etat]);

  if (!etat) return <main className="grid min-h-screen place-items-center text-violet-800">Chargement…</main>;

  const maj = (f: (e: EtatApp) => EtatApp) => setEtat((e) => (e ? f(e) : e));
  const salarie = etat.salaries.find((s) => s.id === etat.selection) ?? etat.salaries[0];
  const resultat = resultats.get(salarie.id)!;
  // Toute modification du formulaire régénère l'aperçu et efface les retouches manuelles.
  const cleApercu = JSON.stringify([etat.employeur, etat.periode, salarie]);

  const imprimer = (mode: "un" | "tous") => {
    setImpression(mode);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  const exporter = () => {
    const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `paie-${etat.periode.mois}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importer = async (f: File) => {
    try {
      const lu: unknown = JSON.parse(await f.text());
      if (!estEtatValide(lu)) throw new Error();
      setEtat(lu);
    } catch {
      window.alert("Fichier invalide : ce n'est pas une sauvegarde de Bulletin de Paie.");
    }
  };

  const ajouterSalarie = () => {
    const s = nouveauSalarie();
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const dupliquerSalarie = () => {
    const s = { ...structuredClone(salarie), id: nouvelId(), nom: `${salarie.nom} (copie)` };
    maj((e) => ({ ...e, salaries: [...e.salaries, s], selection: s.id }));
  };

  const supprimerSalarie = () => {
    if (etat.salaries.length === 1) return;
    if (!window.confirm(`Supprimer ${salarie.nom} ?`)) return;
    maj((e) => {
      const reste = e.salaries.filter((s) => s.id !== salarie.id);
      return { ...e, salaries: reste, selection: reste[0].id };
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-violet-50">
      <header className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-3 bg-violet-900 px-5 py-3 text-white shadow">
        <div className="mr-auto flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-yellow-400 font-black text-violet-900">B</span>
          <div className="leading-tight">
            <h1 className="font-bold">Bulletin de Paie</h1>
            <p className="text-[11px] text-violet-200">Cameroun · CNPS · IRPP · open source</p>
          </div>
        </div>
        <button className={`${bouton} bg-yellow-400 text-violet-950 hover:bg-yellow-300`} onClick={() => imprimer("un")}>
          Imprimer / PDF
        </button>
        <button className={`${bouton} bg-violet-700 hover:bg-violet-600`} onClick={() => imprimer("tous")} title="Un bulletin par page, sans les retouches manuelles">
          Imprimer tous ({etat.salaries.length})
        </button>
        <button className={`${bouton} hover:bg-violet-800`} onClick={exporter}>Exporter</button>
        <button className={`${bouton} hover:bg-violet-800`} onClick={() => fichier.current?.click()}>Importer</button>
        <input
          ref={fichier}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importer(f);
            e.target.value = "";
          }}
        />
        <button
          className={`${bouton} text-violet-300 hover:bg-violet-800 hover:text-white`}
          onClick={() => window.confirm("Effacer toutes les données et repartir de l'exemple ?") && setEtat(etatInitial())}
        >
          Réinitialiser
        </button>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="no-print w-full shrink-0 space-y-4 border-violet-200 p-4 lg:h-[calc(100vh-56px)] lg:w-[440px] lg:overflow-y-auto lg:border-r">
          <div className="rounded-lg border border-violet-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-violet-900">Salariés</h2>
              <div className="flex gap-1 text-xs">
                <button className="rounded px-2 py-1 text-violet-800 hover:bg-yellow-100" onClick={ajouterSalarie}>+ Ajouter</button>
                <button className="rounded px-2 py-1 text-violet-800 hover:bg-yellow-100" onClick={dupliquerSalarie}>Dupliquer</button>
                <button className="rounded px-2 py-1 text-violet-400 hover:bg-violet-100 disabled:opacity-40" disabled={etat.salaries.length === 1} onClick={supprimerSalarie}>Supprimer</button>
              </div>
            </div>
            <ul className="max-h-48 space-y-1 overflow-y-auto">
              {etat.salaries.map((s) => (
                <li key={s.id}>
                  <button
                    className={`flex w-full justify-between rounded-md px-2 py-1.5 text-left text-sm ${s.id === salarie.id ? "bg-violet-800 text-white" : "hover:bg-violet-100"}`}
                    onClick={() => maj((e) => ({ ...e, selection: s.id }))}
                  >
                    <span className="truncate">{s.nom}</span>
                    <span className={s.id === salarie.id ? "text-yellow-300" : "text-violet-500"}>{fcfa(resultats.get(s.id)?.netAPayer ?? 0)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <Editeur etat={etat} maj={maj} />
        </aside>

        <main className="flex-1 overflow-auto p-4 lg:h-[calc(100vh-56px)] lg:p-8">
          {resultat.avertissements.length > 0 && (
            <div className="no-print mx-auto mb-4 max-w-[210mm] rounded-md border border-yellow-400 bg-yellow-50 px-4 py-2 text-sm text-yellow-900">
              {resultat.avertissements.map((a: string) => <p key={a}>{a}</p>)}
            </div>
          )}
          <p className="no-print mx-auto mb-3 max-w-[210mm] text-xs text-violet-700">
            Astuce : cliquez sur n&apos;importe quel texte du bulletin pour le retoucher avant d&apos;imprimer. Une modification dans le formulaire régénère le bulletin.
          </p>
          <div className={impression === "tous" ? "hidden" : ""}>
            <Bulletin key={cleApercu} employeur={etat.employeur} periode={etat.periode} salarie={salarie} resultat={resultat} />
          </div>
          {impression === "tous" && (
            <div className="hidden print:block">
              {etat.salaries.map((s) => (
                <div key={s.id} className="saut-page">
                  <Bulletin employeur={etat.employeur} periode={etat.periode} salarie={s} resultat={resultats.get(s.id)!} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
