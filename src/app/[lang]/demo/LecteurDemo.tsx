"use client";

import { useEffect, useRef, useState } from "react";
import { tempsChapitres } from "./chapitres";
import { useLangue } from "@/components/Langue";

const minute = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** Lecteur de la vidéo de démo, avec chapitres cliquables qui suivent la lecture. */
export function LecteurDemo() {
  const { t } = useLangue();
  const chapitres = t.demo.chapitres.map((c, i) => ({ ...c, n: i + 1, t: tempsChapitres[i] }));
  const video = useRef<HTMLVideoElement>(null);
  const [temps, setTemps] = useState(0);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const maj = () => setTemps(v.currentTime);
    v.addEventListener("timeupdate", maj);
    return () => v.removeEventListener("timeupdate", maj);
  }, []);

  const actif = [...chapitres].reverse().find((c) => temps >= c.t)?.n;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-2xl border border-neutral-200 surface-sombre sm:rounded-3xl shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)]">
        <video
          ref={video}
          className="aspect-video w-full"
          src="/demo/demo-bulletin.mp4"
          poster="/demo/affiche.jpg"
          controls
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        >
          {t.demo.videoIndisponible}
        </video>
      </div>

      <ol className="grid content-start gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
        {chapitres.map((c) => (
          <li key={c.n}>
            <button
              type="button"
              onClick={() => {
                if (!video.current) return;
                video.current.currentTime = c.t;
                void video.current.play();
              }}
              className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition ${actif === c.n ? "bg-[var(--b-teinte)] text-neutral-950 ring-1 ring-[var(--b-ligne)]" : "text-neutral-600 hover:bg-neutral-50"}`}
            >
              <span className={`font-display grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${actif === c.n ? "bg-[var(--b-primaire)] text-[var(--b-sur-primaire)]" : "bg-neutral-100 text-neutral-500"}`}>{c.n}</span>
              <span className="flex-1 leading-snug">{c.titre}</span>
              <span className="tabular-nums text-xs text-neutral-400">{minute(c.t)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
