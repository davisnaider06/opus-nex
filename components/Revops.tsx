"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WHATSAPP, type Lang } from "@/content/site";
import { revops } from "@/content/revops";
import { isSwipe, prefersReduced } from "@/lib/motion";

const wa = (m: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
const ACC = "#8f7bff"; // roxo do RevOps, com o ciano da Opus Nex como apoio

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((raw) => {
        const accent = raw.startsWith("*"), l = accent ? raw.slice(1) : raw;
        return (
          <span key={l} className="-mb-[0.16em] block overflow-hidden pb-[0.22em]">
            {l.split(" ").map((w, i) => (
              <span key={i} className={`w inline-block pb-[0.2em] -mb-[0.2em] ${accent ? "grad-cyan" : "grad"}`}>{w}{" "}</span>
            ))}
          </span>
        );
      })}
    </>
  );
}

export default function Revops({ lang }: { lang: Lang }) {
  const t = revops[lang];
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = prefersReduced();
    const lenis = isSwipe() ? null : new Lenis({ lerp: 0.08 });
    const raf = (tm: number) => lenis?.raf(tm * 1000);
    if (lenis) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0); }
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.from(".hero .w", { yPercent: 120, opacity: 0, filter: "blur(12px)", duration: 1.4, ease: "expo.out", stagger: 0.05, delay: 0.2 });
      gsap.from(".hero .fade", { opacity: 0, y: 24, duration: 1.1, ease: "power3.out", stagger: 0.08, delay: 0.6 });
      gsap.from(".mock", { y: 120, opacity: 0, rotateX: 18, duration: 1.6, ease: "expo.out", delay: 0.5 });
      // o painel inclina e sobe com o scroll, como uma tela entrando em foco
      gsap.to(".mock", { rotateX: 0, scale: 1.04, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".bar").forEach((b, i) => gsap.from(b, { scaleY: 0, duration: 1.2, ease: "expo.out", delay: 0.9 + i * 0.06 }));
      gsap.utils.toArray<HTMLElement>(".sec").forEach((sec) => {
        gsap.from(sec.querySelectorAll(".w"), { yPercent: 120, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out", stagger: 0.045, scrollTrigger: { trigger: sec, start: "top 75%" } });
        gsap.from(sec.querySelectorAll(".rise"), { y: 70, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: sec, start: "top 70%" } });
      });
    }, root);
    return () => { ctx.revert(); if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); } };
  }, []);

  const btnPri = "inline-block rounded-full bg-pure px-7 py-3.5 text-[14px] font-semibold text-ink transition-shadow hover:shadow-[0_0_40px_rgba(143,123,255,.6)]";
  const btnSec = "inline-block rounded-full border border-white/20 bg-white/[.05] px-7 py-3.5 text-[14px] font-medium text-pure backdrop-blur-md transition-colors hover:border-[#8f7bff]";
  const chip = "mono chip text-[11px] uppercase tracking-[.22em] text-pure/80";

  return (
    <div ref={root} className="relative min-h-screen overflow-hidden bg-[#06070c] text-pure">
      {/* fundo: grade em perspectiva + brilhos */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[620px] w-[620px] rounded-full opacity-40 blur-[140px]" style={{ backgroundColor: ACC }} />
        <div className="absolute -right-40 top-[30%] h-[520px] w-[520px] rounded-full bg-cyan opacity-20 blur-[140px]" />
        <div className="absolute inset-0 opacity-[.18]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)", backgroundSize: "64px 64px", maskImage: "radial-gradient(ellipse at 50% 30%, #000 20%, transparent 75%)" }} />
      </div>

      <header className="fixed inset-x-0 top-5 z-50 flex justify-center px-4">
        <nav className="flex items-center gap-4 rounded-full border border-white/10 bg-[#0b0d12]/60 p-1.5 pl-5 backdrop-blur-xl">
          <a href={`/${lang}`} className="text-[13px] text-pure/70 transition-colors hover:text-pure">← {t.back}</a>
          <span className="head text-[17px]">Rev<span style={{ color: ACC }}>Ops</span></span>
          <a href={wa(t.final.msg)} target="_blank" rel="noopener" className="whitespace-nowrap rounded-full bg-pure px-4 py-2 text-[13px] font-medium text-ink">{t.nav.cta}</a>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero relative px-6 pb-16 pt-36 text-center md:px-12">
        <p className={`${chip} fade mb-7`}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: ACC }} />{t.hero.tag}</p>
        <h1 className="head mx-auto max-w-[16ch] text-[clamp(42px,6.4vw,100px)] leading-[0.98]"><Lines lines={t.hero.title} /></h1>
        <p className="fade mx-auto mt-6 max-w-[38rem] text-[17px] leading-relaxed text-pure/75">{t.hero.sub}</p>
        <div className="fade mt-8 flex justify-center gap-3">
          <a href={wa(t.final.msg)} target="_blank" rel="noopener" className={btnPri}>{t.hero.cta}</a>
          <a href="#recursos" className={btnSec}>{t.hero.cta2}</a>
        </div>

        {/* painel ilustrativo do produto */}
        <div className="mx-auto mt-16 max-w-[1100px]" style={{ perspective: "1400px" }}>
          <div className="mock glass rounded-[28px] p-4 text-left md:p-6" style={{ transformOrigin: "50% 0%", transform: "rotateX(14deg)" }}>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-white/20" /><span className="h-3 w-3 rounded-full bg-white/20" /><span className="h-3 w-3 rounded-full bg-white/20" />
              <span className="mono ml-3 text-[11px] text-tech">app.revops / dashboard</span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {t.kpis.map((k) => (
                <div key={k.k} className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
                  <p className="text-[12px] text-pure/60">{k.k}</p>
                  <p className="head mt-1 text-[30px]">{k.v}</p>
                  <p className="mono text-[11px]" style={{ color: ACC }}>{k.d}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-[1.3fr_1fr]">
              <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
                <p className="mb-4 text-[12px] text-pure/60">{t.mock.chart}</p>
                <div className="flex h-[150px] items-end gap-2">
                  {[62, 80, 45, 92, 70, 38, 85, 58, 96, 74].map((h, i) => (
                    <span key={i} className="bar flex-1 origin-bottom rounded-t-md" style={{ height: `${h}%`, backgroundImage: `linear-gradient(180deg, ${i % 3 === 2 ? "#00c2ff" : ACC}, transparent)` }} />
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
                <p className="mb-3 text-[12px] text-pure/60">{t.mock.pipeline}</p>
                <div className="grid grid-cols-3 gap-2">
                  {t.mock.cols.map((c, ci) => (
                    <div key={c}>
                      <p className="mono mb-2 text-[10px] uppercase text-tech">{c}</p>
                      {Array.from({ length: 3 - ci }, (_, k) => <div key={k} className="mb-1.5 h-9 rounded-lg border border-white/10 bg-white/[.05]" style={k === 0 ? { borderColor: `${ACC}88` } : undefined} />)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODOS */}
      <section className="sec relative px-6 py-24 md:px-12">
        <div className="mx-auto max-w-[1200px]">
          <p className={`${chip} rise mb-5`}>{t.modes.tag}</p>
          <h2 className="head text-[clamp(34px,4.4vw,68px)] leading-[0.98]"><Lines lines={t.modes.title} /></h2>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {t.modes.items.map((m, i) => (
              <article key={m.name} className="rise glass shine rounded-[28px] p-8">
                <span className="mono text-[12px]" style={{ color: i ? "#00c2ff" : ACC }}>0{i + 1}</span>
                <h3 className="head mt-6 text-[32px]">{m.name}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-pure/70">{m.text}</p>
                <ul className="mt-6 grid gap-2">
                  {m.points.map((p) => <li key={p} className="flex items-center gap-3 text-[14.5px] text-pure/85"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: i ? "#00c2ff" : ACC }} />{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="sec relative px-6 py-24 md:px-12">
        <div className="mx-auto max-w-[1200px]">
          <p className={`${chip} rise mb-5`}>{t.features.tag}</p>
          <h2 className="head text-[clamp(34px,4.4vw,68px)] leading-[0.98]"><Lines lines={t.features.title} /></h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.features.items.map((f, i) => (
              <div key={f.t} className="rise glass rounded-3xl p-6 transition-colors duration-500 hover:border-[#8f7bff]/60">
                <span className="mono text-[12px] text-tech">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="head mt-8 text-[21px] leading-tight">{f.t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-pure/65">{f.d}</p>
              </div>
            ))}
          </div>
          <div className="rise mt-14 flex flex-wrap items-center gap-3">
            <span className="mono mr-2 text-[11px] uppercase tracking-[.2em] text-tech">{t.stack.tag}</span>
            {t.stack.items.map((s) => <span key={s} className="mono rounded-full border border-white/12 px-3 py-1.5 text-[12px] text-pure/75">{s}</span>)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="sec relative px-6 pb-16 pt-24 text-center md:px-12">
        <h2 className="head mx-auto max-w-[18ch] text-[clamp(36px,5vw,80px)] leading-[0.98]"><Lines lines={t.final.title} /></h2>
        <p className="rise mx-auto mt-6 max-w-[32rem] text-[16px] text-pure/70">{t.final.sub}</p>
        <div className="rise mt-8"><a href={wa(t.final.msg)} target="_blank" rel="noopener" className={btnPri}>{t.final.cta}</a></div>
        <p className="mono mt-20 text-[11px] text-tech">© {new Date().getFullYear()} RevOps. {t.final.rights}</p>
      </section>
    </div>
  );
}
