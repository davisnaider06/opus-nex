"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import type { V7 } from "@/content/v7";

type Agent = V7["agents"]["items"][number];

/*
  Seção dos agentes: 3 cards de vidro com o mascote parado.
  O painel de detalhes abre num portal no <body>, por cima do menu, e nunca passa da altura visível da tela:
  topo e botões ficam fixos e só o texto do meio rola quando não couber.
*/
export default function Agents({ t, title, waLink }: { t: V7["agents"]; title: ReactNode; waLink: (msg: string) => string }) {
  const [open, setOpen] = useState<Agent | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = overlay.current;
    if (!open || !el) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    // a página atrás não rola: só o miolo do painel, e só se tiver o que rolar
    const lock = (e: Event) => {
      const b = body.current;
      if (b && b.contains(e.target as Node) && b.scrollHeight > b.clientHeight) return;
      e.preventDefault();
    };
    addEventListener("keydown", k);
    el.addEventListener("touchmove", lock, { passive: false });
    el.addEventListener("wheel", lock, { passive: false });
    const tw = gsap.fromTo(panel.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
    return () => { removeEventListener("keydown", k); el.removeEventListener("touchmove", lock); el.removeEventListener("wheel", lock); tw.kill(); };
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
            <div className="flex items-center justify-between gap-3">
              <span className="mono text-[12px] text-pure/60">0{i + 1}</span>
              <span className="mono rounded-full border border-white/15 px-3 py-1 text-center text-[10px] uppercase tracking-[.06em] text-pure/75 lg:text-[10.5px] lg:tracking-[.1em]">{a.role}</span>
            </div>
            <div className="relative flex flex-1 items-center justify-center py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt={a.name} className="h-[250px] w-auto max-w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.55)]" loading="lazy" />
              <span className="absolute bottom-3 left-1/2 h-3 w-28 -translate-x-1/2 rounded-full bg-black/50 blur-md" />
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

      {open && createPortal(
        <div ref={overlay} data-lenis-prevent className="fixed inset-x-0 top-0 z-[90] flex h-dvh items-center justify-center bg-black/75 p-3 backdrop-blur-md md:p-6" role="dialog" aria-modal="true" aria-label={open.name} onClick={() => setOpen(null)}>
          <div ref={panel} onClick={(e) => e.stopPropagation()} className="glass relative flex max-h-full w-full max-w-[980px] flex-col overflow-hidden rounded-[24px] bg-[#0b0d12]/80 md:flex-row md:rounded-[32px]">
            <span className="pointer-events-none absolute -left-20 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full opacity-30 blur-[90px]" style={{ backgroundColor: open.color }} />
            <button type="button" onClick={() => setOpen(null)} aria-label={t.close} className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#0b0d12]/70 text-[18px] text-pure transition-colors hover:border-cyan">✕</button>

            {/* mascote grande: tablet deitado e desktop */}
            <div className="relative hidden w-[42%] shrink-0 items-center justify-center p-8 md:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={open.img} alt="" className="h-[min(56dvh,380px)] w-auto max-w-full object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]" />
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center gap-4 p-5 pb-0 pr-16 md:p-8 md:pb-0 md:pr-16">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={open.img} alt="" className="h-[clamp(64px,14dvh,120px)] w-auto shrink-0 object-contain md:hidden" />
                <div className="min-w-0">
                  <p className="mono text-[10.5px] uppercase leading-snug tracking-[.16em] md:text-[11px]" style={{ color: open.color }}>{open.role}</p>
                  <h3 className="head mt-2 text-[clamp(32px,5vw,56px)] leading-none">{open.name}</h3>
                </div>
              </div>
              <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 md:px-8 md:py-6">
                <p className="text-[15px] leading-relaxed text-pure/80 md:text-[16px]">{open.text}</p>
                <ul className="mt-4 grid gap-2 md:mt-6 md:gap-2.5">
                  {open.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-[14px] text-pure/85 md:text-[14.5px]">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: open.color, boxShadow: `0 0 10px ${open.color}` }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="shrink-0 border-t border-white/10 px-5 py-4 md:px-8 md:py-5">
                <a href={waLink(`Olá! Quero saber mais sobre o agente ${open.name} da Opus Nex.`)} target="_blank" rel="noopener" className="block rounded-full bg-pure px-7 py-3.5 text-center text-[14px] font-semibold text-ink transition-shadow hover:shadow-[0_0_40px_rgba(0,194,255,.6)] md:inline-block">{t.cta}</a>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
