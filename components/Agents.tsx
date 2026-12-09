"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import type { V7 } from "@/content/v7";

type Agent = V7["agents"]["items"][number];

/*
  Seção dos agentes: 3 cards de vidro com o mascote flutuando.
  Cada mascote tem um jeito próprio de se mexer (CSS), e ao abrir o card ele faz uma "pose"
  (pulo e giro com GSAP) enquanto o painel com o texto entra.
*/
export default function Agents({ t, title, waLink }: { t: V7["agents"]; title: ReactNode; waLink: (msg: string) => string }) {
  const [open, setOpen] = useState<Agent | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", k);
    const tl = gsap.timeline();
    if (panel.current) tl.fromTo(panel.current, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, 0);
    if (hero.current)
      tl.fromTo(hero.current, { y: 80, rotate: -12, scale: 0.7, opacity: 0 }, { y: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.8)" }, 0.05)
        .to(hero.current, { keyframes: [{ y: -34, rotate: 8, duration: 0.28, ease: "power2.out" }, { y: 0, rotate: -4, duration: 0.3, ease: "bounce.out" }, { rotate: 0, duration: 0.25 }] }, 0.9);
    panel.current?.querySelectorAll(".ag-in").forEach((el, i) => gsap.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.25 + i * 0.06 }));
    return () => { removeEventListener("keydown", k); tl.kill(); };
  }, [open]);

  return (
    <div className="mx-auto max-w-[1300px]">
      <div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="mono chip fade mb-5 text-[11px] uppercase tracking-[.22em] text-pure/80"><span className="dot-cyan" />{t.tag}</p>
          <h2 className="head text-[clamp(36px,4.4vw,70px)] leading-[0.98]">{title}</h2>
        </div>
        <p className="fade text-[16px] leading-relaxed text-pure/70">{t.sub}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {t.items.map((a, i) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setOpen(a)}
            className="agent-card glass shine group relative flex min-h-[460px] flex-col overflow-hidden rounded-[28px] p-6 text-left transition-[border-color,box-shadow] duration-500 hover:shadow-[0_30px_90px_rgba(0,0,0,.45)]"
            style={{ ["--ag" as string]: a.color }}
          >
            {/* brilho da cor do agente atrás do mascote */}
            <span className="pointer-events-none absolute left-1/2 top-[38%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[60px] transition-opacity duration-500 group-hover:opacity-60" style={{ backgroundColor: a.color }} />
            <div className="flex items-center justify-between">
              <span className="mono text-[12px] text-pure/60">0{i + 1}</span>
              <span className="mono rounded-full border border-white/15 px-3 py-1 text-[10.5px] uppercase tracking-[.16em] text-pure/75">{a.role}</span>
            </div>
            <div className="relative flex flex-1 items-center justify-center py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt={a.name} className={`mascot mascot-${a.id} h-[250px] w-auto drop-shadow-[0_30px_40px_rgba(0,0,0,.55)] transition-transform duration-500 group-hover:-translate-y-3 group-hover:scale-105`} loading="lazy" />
              <span className="mascot-shadow absolute bottom-3 left-1/2 h-3 w-28 -translate-x-1/2 rounded-full bg-black/50 blur-md" />
            </div>
            <h3 className="head text-[34px] leading-none">{a.name}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-pure/65">{a.short}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium text-pure">
              {t.open}
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-[var(--ag)]">↗</span>
            </span>
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={open.name} onClick={() => setOpen(null)}>
          <div ref={panel} onClick={(e) => e.stopPropagation()} className="glass relative grid w-full max-w-[980px] items-center gap-6 overflow-hidden rounded-[32px] p-6 md:grid-cols-[0.9fr_1.1fr] md:p-10">
            <span className="pointer-events-none absolute -left-20 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full opacity-40 blur-[90px]" style={{ backgroundColor: open.color }} />
            <div className="relative flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={hero} src={open.img} alt={open.name} className={`mascot mascot-${open.id} h-[min(42vh,380px)] w-auto drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]`} />
            </div>
            <div className="relative">
              <p className="ag-in mono text-[11px] uppercase tracking-[.22em]" style={{ color: open.color }}>{open.role}</p>
              <h3 className="ag-in head mt-3 text-[clamp(40px,5vw,64px)] leading-none">{open.name}</h3>
              <p className="ag-in mt-5 text-[16px] leading-relaxed text-pure/80">{open.text}</p>
              <ul className="mt-6 grid gap-2.5">
                {open.points.map((p) => (
                  <li key={p} className="ag-in flex items-start gap-3 text-[14.5px] text-pure/85">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: open.color, boxShadow: `0 0 10px ${open.color}` }} />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="ag-in mt-8 flex flex-wrap gap-3">
                <a href={waLink(`Olá! Quero saber mais sobre o agente ${open.name} da Opus Nex.`)} target="_blank" rel="noopener" className="rounded-full bg-pure px-7 py-3.5 text-[14px] font-semibold text-ink transition-shadow hover:shadow-[0_0_40px_rgba(0,194,255,.6)]">{t.cta}</a>
                <button onClick={() => setOpen(null)} className="rounded-full border border-white/20 bg-white/[.05] px-7 py-3.5 text-[14px] font-medium text-pure transition-colors hover:border-cyan">{t.close}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
