"use client";
import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, WHATSAPP, PHONES, EMAIL, INSTAGRAM, INSTAGRAM_HANDLE, fmtPhone, text, type Lang } from "@/content/site";
import Roi from "./Roi";
import Agents from "./Agents";
import { v7 } from "@/content/v7";
import { isSwipe } from "@/lib/motion";

const Cosmos = dynamic(() => import("./Cosmos"), { ssr: false });
const wa = (m: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;

function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 1.5} height={size} viewBox="120 140 1080 720" aria-hidden="true">
      <circle cx="418" cy="500" r="229" fill="none" stroke="#F8FAFC" strokeWidth="86"/><path d="M604 215a43 43 0 0 1 86 0V500h-86z" fill="#F8FAFC"/><path d="M640 190L1007 645 1007 790 690 355 690 215z" fill="#F8FAFC"/><rect x="1007" y="250" width="86" height="540" fill="#F8FAFC"/><rect x="935" y="169" width="228" height="43" fill="#F8FAFC"/><rect x="962" y="233" width="176" height="43" fill="#F8FAFC"/><rect x="964" y="726" width="174" height="44" fill="#F8FAFC"/><rect x="938" y="790" width="227" height="43" fill="#F8FAFC"/><circle cx="649" cy="500" r="38" fill="#00C2FF"/>
    </svg>
  );
}

/* título com máscara por linha (cada linha sobe de dentro de um overflow hidden) */
function Lines({ lines, className = "" }: { lines: string[]; className?: string }) {
  return (
    <span className={className}>
      {lines.map((raw) => {
        const accent = raw.startsWith("*"), l = accent ? raw.slice(1) : raw;
        return (
          <span key={l} className="block overflow-hidden pb-[0.22em] -mb-[0.16em] px-[0.06em] -mx-[0.06em]">
            {l.split(" ").map((w, i) => (
              <span key={i} className={`w inline-block will-change-transform pb-[0.2em] -mb-[0.2em] pr-[0.04em] ${accent ? "grad-cyan" : "grad"}`}>{w}{"\u00a0"}</span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

/* card de vidro com inclinação 3D no mouse e contador */
function GlassCard({ c, className }: { c: { n: string; t: string; d: string }; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`); el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div className={`gcard absolute w-[260px] ${className}`} style={{ transformStyle: "preserve-3d" }}>
      <div ref={ref} onMouseMove={move} onMouseLeave={leave} className="shine pointer-events-auto rounded-2xl border border-white/15 p-5 backdrop-blur-xl transition-transform duration-300 ease-out"
        style={{ backgroundImage: "radial-gradient(circle at var(--mx,30%) var(--my,0%), rgba(0,194,255,.22), transparent 55%), linear-gradient(135deg,rgba(255,255,255,.13),rgba(255,255,255,.02) 60%,rgba(0,194,255,.08))", boxShadow: "inset 0 1px 0 rgba(255,255,255,.28), 0 24px 70px rgba(0,30,80,.5)" }}>
        <div className="flex items-start justify-between">
          <p className="count head text-[44px] leading-none text-cyan [text-shadow:0_0_24px_rgba(0,194,255,.65)]" data-to={c.n}>{c.n}</p>
          <span className="mt-1 h-2 w-2 rounded-full bg-cyan shadow-[0_0_12px_#00c2ff]" />
        </div>
        <p className="mt-4 text-[15px] font-medium">{c.t}</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-pure/65">{c.d}</p>
        <div className="mt-4 h-px w-full bg-gradient-to-r from-cyan/80 via-cyan/20 to-transparent" />
      </div>
    </div>
  );
}

export default function Site({ lang }: { lang: Lang }) {
  const t = v7[lang];
  const works = text[lang].work.items;
  const STACK = ["Next.js", "React", "Three.js", "GSAP", "TypeScript", "Node.js", "PostgreSQL", "Claude", "OpenAI", "n8n", "Vercel", "Stripe", "WhatsApp API", "Tailwind"];
  const root = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const swipe = isSwipe();
    const lenis = swipe ? null : new Lenis({ lerp: 0.08 });
    const raf = (tm: number) => lenis?.raf(tm * 1000);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    /* ---- forma das partículas: cada seção [data-hold=k] segura a forma k; os espaços entre elas fazem a transição ---- */
    let anchors: { k: number; a: number; b: number }[] = [];
    const measure = () => {
      const vh = innerHeight;
      anchors = [...document.querySelectorAll<HTMLElement>("[data-hold]")].map((el) => {
        const top = el.getBoundingClientRect().top + scrollY;
        return { k: Number(el.dataset.hold), a: top - vh * 0.15, b: top + el.offsetHeight - vh * 0.85 };
      });
    };
    const shapeAt = (y: number) => {
      if (!anchors.length) return 0;
      if (y <= anchors[0].b) return anchors[0].k;
      for (let i = 0; i < anchors.length - 1; i++) {
        const A = anchors[i], B = anchors[i + 1];
        if (y <= B.a) { const u = (y - A.b) / Math.max(1, B.a - A.b); const e = u * u * (3 - 2 * u); return A.k + (B.k - A.k) * e; }
        if (y <= B.b) return B.k;
      }
      return anchors[anchors.length - 1].k;
    };
    const dims = [...document.querySelectorAll<HTMLElement>("[data-dim]")];
    const tick = () => {
      const s = shapeAt(scrollY);
      const mid = innerHeight * 0.5;
      (window as unknown as { __dim?: number }).__dim = dims.some((el) => { const r = el.getBoundingClientRect(); return r.top < mid + innerHeight * 0.3 && r.bottom > mid - innerHeight * 0.3; }) ? 1 : 0;
      window.__s = s;
      // clarão branco na passagem buraco negro → galáxia
      if (flash.current) flash.current.style.opacity = String(Math.max(0, 1 - Math.abs(s - 3.5) * 9) * 0.85);
    };
    const glow = document.querySelector<HTMLElement>(".cursor-glow");
    const g = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
    const onMove = (e: PointerEvent) => { g.tx = e.clientX; g.ty = e.clientY; };
    addEventListener("pointermove", onMove);
    const rail = [...document.querySelectorAll<HTMLElement>(".rail-i")];
    const extra = () => {
      g.x += (g.tx - g.x) * 0.08; g.y += (g.ty - g.y) * 0.08;
      if (glow) glow.style.transform = `translate(${g.x}px, ${g.y}px)`;
      const a = Math.round(window.__s ?? 0);
      rail.forEach((el, i) => el.classList.toggle("on", i === a));
    };
    gsap.ticker.add(extra);
    measure(); tick();
    gsap.ticker.add(tick);
    // no celular a barra do navegador some/aparece ao rolar e dispara resize só de altura:
    // recalcular o scroll nessa hora fazia a página pular. Só recalcula quando a largura muda.
    let lastW = innerWidth;
    const onResize = () => { if (swipe && innerWidth === lastW) return; lastW = innerWidth; measure(); ScrollTrigger.refresh(); };
    addEventListener("resize", onResize);

    const ctx = gsap.context(() => {
      // portfólio: pin + trilho horizontal, com leve inclinação pela velocidade
      const track = document.querySelector<HTMLElement>(".wtrack");
      if (track && !swipe) {
        const dist = () => track.scrollWidth - innerWidth + 48;
        const skew = gsap.quickTo(".wcard", "skewX", { duration: 0.5, ease: "power3.out" });
        gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".work", pin: true, scrub: 1, start: "top top", end: () => "+=" + dist() * 1.1, invalidateOnRefresh: true,
          onUpdate: (st) => skew(gsap.utils.clamp(-6, 6, st.getVelocity() / -400)) } });
        gsap.from(".wcard", { y: 120, opacity: 0, rotate: 3, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".work", start: "top 70%" } });
        gsap.from(".work .w", { yPercent: 120, opacity: 0, filter: "blur(12px)", duration: 1.3, ease: "expo.out", stagger: 0.045, scrollTrigger: { trigger: ".work", start: "top 70%" } });
      }
      gsap.fromTo(".agent-card", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out", stagger: 0.1, immediateRender: false, scrollTrigger: { trigger: ".agent-card", start: "top 85%" } });
      gsap.fromTo(".svc", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.1, immediateRender: false, scrollTrigger: { trigger: ".svc", start: "top 85%" } });
      // hero: entrada no load (linhas sobem + desfoque), depois some com o scroll
      gsap.from(".hero .w", { yPercent: 120, opacity: 0, filter: "blur(14px)", rotateX: -60, duration: 1.6, ease: "expo.out", stagger: 0.06, delay: 0.5 });
      gsap.from(".hero .fade", { opacity: 0, y: 20, duration: 1.2, ease: "power3.out", stagger: 0.1, delay: 1 });
      gsap.from(".navpill", { y: -30, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.2 });
      gsap.to(".hero .inner", { opacity: 0, y: -80, scale: 0.96, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 30%", scrub: true } });

      // cada painel fixo: texto entra quando a seção chega e sai quando ela vai embora
      gsap.utils.toArray<HTMLElement>(".panel-sec").forEach((sec) => {
        const tl = gsap.timeline({ paused: true });
        tl.from(sec.querySelectorAll(".w"), { yPercent: 120, opacity: 0, filter: "blur(12px)", duration: 1.3, ease: "expo.out", stagger: 0.045 }, 0)
          .from(sec.querySelectorAll(".fade"), { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.08 }, 0.2);
        ScrollTrigger.create({ trigger: sec, start: "top 45%", end: "bottom 60%", onEnter: () => tl.play(), onLeave: () => tl.reverse(), onEnterBack: () => tl.play(), onLeaveBack: () => tl.reverse() });
      });

            document.fonts?.ready.then(() => ScrollTrigger.refresh());
      // contadores numéricos dos cards
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = el.dataset.to || ""; const num = parseInt(to, 10);
        if (String(num).padStart(to.length, "0") !== to) return; // só anima valores puramente numéricos
        const o = { v: 0 };
        gsap.to(o, { v: num, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: ".dna", start: "top 40%" }, onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(to.length, "0"); } });
      });
      // botões magnéticos
      gsap.utils.toArray<HTMLElement>(".mag").forEach((b) => {
        const xTo = gsap.quickTo(b, "x", { duration: 0.6, ease: "power3.out" }), yTo = gsap.quickTo(b, "y", { duration: 0.6, ease: "power3.out" });
        b.addEventListener("mousemove", (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4); });
        b.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
      });
      // cards de vidro da hélice: entram em paralaxe dos lados
      gsap.utils.toArray<HTMLElement>(".gcard").forEach((c, i) => {
        gsap.fromTo(c, { y: 180 + i * 60, opacity: 0, rotateY: i % 2 ? -18 : 18 }, {
          y: -120 - i * 40, opacity: 1, rotateY: 0, ease: "none",
          scrollTrigger: { trigger: ".dna", start: "top 70%", end: "bottom 40%", scrub: 1 },
        });
        gsap.to(c, { opacity: 0, ease: "none", scrollTrigger: { trigger: ".dna", start: "bottom 75%", end: "bottom 45%", scrub: true } });
      });
    }, root);
    ScrollTrigger.addEventListener("refresh", measure);

    return () => { ctx.revert(); ScrollTrigger.removeEventListener("refresh", measure); gsap.ticker.remove(raf); gsap.ticker.remove(tick); gsap.ticker.remove(extra); removeEventListener("pointermove", onMove); removeEventListener("resize", onResize); lenis?.destroy(); };
  }, []);

  const setLang = (l: Lang) => { document.cookie = `lang=${l};path=/;max-age=31536000`; };
  const btnPri = "mag shine inline-block whitespace-nowrap rounded-full bg-pure px-5 sm:px-7 py-3.5 text-[14px] font-semibold text-ink shadow-[0_0_0_rgba(0,194,255,0)] transition-shadow hover:shadow-[0_0_40px_rgba(0,194,255,.6)]";
  const btnSec = "mag inline-block whitespace-nowrap rounded-full border border-white/20 bg-white/[.05] px-5 sm:px-7 py-3.5 text-[14px] font-medium text-pure backdrop-blur-md transition-colors hover:border-cyan hover:bg-cyan/10";
  const tag = "mono chip text-[11px] uppercase tracking-[.22em] text-pure/80";

  return (
    <div ref={root} className="relative">
      <Cosmos />
      <div className="cursor-glow hidden md:block" aria-hidden="true" />
      <nav aria-label="Seções" className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 md:flex">
        {t.rail.map((r, i) => (
          <span key={r} className="rail-i group flex items-center justify-end gap-3 text-[10px] uppercase tracking-[.2em] text-tech/0 transition-colors [&.on]:text-pure/80">
            <span className="mono hidden 2xl:inline">{String(i + 1).padStart(2, "0")} {r}</span>
            <span className="h-px w-4 bg-white/25 transition-all duration-500 group-[.on]:w-10 group-[.on]:bg-cyan group-[.on]:shadow-[0_0_8px_#00c2ff]" />
          </span>
        ))}
      </nav>
      <div ref={flash} className="pointer-events-none fixed inset-0 z-30 bg-[#eaf8ff] opacity-0" />

      {/* nav em pílula centralizada */}
      <header className="navpill fixed inset-x-0 top-5 z-50 flex justify-center px-4">
        <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0b0d12]/55 p-1.5 pl-4 shadow-[0_8px_40px_rgba(0,0,0,.4)] backdrop-blur-xl">
          <a href={`/${lang}`} className="mr-1 flex items-center gap-2 sm:mr-4" aria-label={BRAND}>
            <Mark /><span className="text-[12px] font-semibold tracking-[.2em] max-[359px]:hidden">OPUS<span className="text-cyan">.</span>NEX</span>
          </a>
          <div className="hidden items-center md:flex">
            {t.nav.links.map((l, i) => <a key={l} href={["#servicos", "#agentes", "#projetos", "#contato"][i]} className="rounded-full px-3.5 py-2 text-[13px] text-pure/70 transition-colors hover:bg-white/5 hover:text-pure">{l}</a>)}
          </div>
          <div className="mono mx-2 flex text-[11px]">
            <a href="/pt" hrefLang="pt-BR" onClick={() => setLang("pt")} className={`px-1 ${lang === "pt" ? "text-pure" : "text-tech"}`}>PT</a>
            <a href="/en" hrefLang="en" onClick={() => setLang("en")} className={`px-1 ${lang === "en" ? "text-pure" : "text-tech"}`}>EN</a>
          </div>
          <a href="/form" className="whitespace-nowrap rounded-full bg-pure px-4 py-2 text-[13px] font-medium text-ink transition-shadow hover:shadow-[0_0_24px_rgba(0,194,255,.6)]">{t.nav.cta}</a>
        </nav>
      </header>

      <main className="relative z-20">
        {/* 0 — HERO / esfera */}
        <section data-hold="0" className="hero relative flex h-screen items-center justify-center px-6 text-center swipe:h-auto swipe:min-h-screen swipe:py-24">
          <div className="inner max-w-[54rem]">
            <p className={`${tag} fade mb-7`}><span className="dot-cyan" />{t.hero.tag}</p>
            <h1 className="head text-[clamp(44px,6.6vw,108px)] leading-[0.98]" style={{ perspective: "800px" }}><Lines lines={t.hero.title} /></h1>
            <p className="fade mx-auto mt-6 max-w-[34rem] text-[17px] leading-relaxed text-pure/75">{t.hero.sub}</p>
            <div className="fade mt-8 flex justify-center gap-3">
              <a href="/form" className={btnPri}>{t.hero.cta}</a>
              <a href="#projetos" className={btnSec}>{t.hero.cta2}</a>
            </div>
          </div>
          <div className="fade absolute bottom-8 left-1/2 flex [@media(max-height:760px)]:hidden -translate-x-1/2 flex-col items-center gap-3">
            <span className="mono text-[10px] uppercase tracking-[.25em] text-tech">{t.scroll}</span>
            <span className="relative h-12 w-px overflow-hidden bg-white/10"><span className="scroll-line absolute inset-0 bg-cyan" /></span>
          </div>
        </section>

        <div className="h-[90vh]" aria-hidden="true" />

        {/* 1 — DNA / hélice com cards de vidro */}
        <section data-hold="1" className="dna panel-sec relative h-[230vh]">
          <div className="sticky top-0 flex h-screen items-center px-6 md:px-12" style={{ perspective: "1200px" }}>
            <div className="max-w-[20rem] self-start pt-28 md:self-auto md:pt-0">
              <p className={`${tag} fade mb-5 `}><span className="dot-cyan" />{t.dna.tag}</p>
              <h2 className="head text-[clamp(27px,3.4vw,54px)] leading-[1.02] [filter:drop-shadow(0_2px_16px_rgba(0,0,0,.9))]"><Lines lines={t.dna.title} /></h2>
            </div>
            {t.dna.cards.map((c, i) => (
              <GlassCard key={c.t} c={c} className={["right-[8%] top-[40%] md:top-[20%]", "left-[30%] top-[60%] hidden md:block", "right-[14%] top-[66%] md:top-[62%]"][i]} />
            ))}
          </div>
        </section>

        <div className="h-[80vh]" aria-hidden="true" />

        {/* 2 — CRESCIMENTO / onda */}
        <section data-hold="2" className="panel-sec relative h-[190vh]">
          <div className="sticky top-0 h-screen px-6 pt-[18vh] md:px-12">
            <div className="mx-auto grid max-w-[1300px] gap-10 md:grid-cols-[1.3fr_1fr]">
              <div>
                <p className={`${tag} fade mb-5 `}><span className="dot-cyan" />{t.growth.tag}</p>
                <h2 className="head text-[clamp(38px,5vw,80px)] leading-[0.98]"><Lines lines={t.growth.title} /></h2>
              </div>
              <div className="md:pt-12">
                <p className="fade max-w-[24rem] text-[17px] leading-relaxed text-pure/75">{t.growth.body}</p>
                <div className="fade mt-7 flex flex-wrap gap-3">
                  <a href={wa(t.final.msg)} target="_blank" rel="noopener" className={btnPri}>{t.growth.cta}</a>
                  <a href="#servicos" className={btnSec}>{t.growth.cta2}</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SERVIÇOS */}
        <section id="servicos" data-dim data-hold="2" className="panel-sec relative px-6 py-[14vh] md:px-12">
          <div className="mx-auto max-w-[1300px]">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className={`${tag} fade mb-5`}><span className="dot-cyan" />{t.services.tag}</p>
                <h2 className="head text-[clamp(36px,4.4vw,70px)] leading-[0.98]"><Lines lines={t.services.title} /></h2>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {t.services.items.map((it) => (
                <article key={it.k} className="svc glass shine group relative flex min-h-[300px] flex-col rounded-3xl p-7 transition-[border-color,box-shadow,background-color] duration-500 hover:border-cyan/50 hover:shadow-[0_30px_80px_rgba(0,120,200,.25)]">
                  <div className="flex items-center justify-between">
                    <span className="mono text-[12px] text-cyan">{it.k}</span>
                    <span className="h-9 w-9 rounded-full border border-white/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-cyan group-hover:bg-cyan/10 grid place-items-center text-[14px]">↗</span>
                  </div>
                  <h3 className="head mt-auto text-[26px] leading-tight">{it.t}</h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-pure/65">{it.d}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">{it.tags.map((g) => <span key={g} className="mono rounded-full border border-white/10 px-2.5 py-1 text-[10.5px] text-pure/70">{g}</span>)}</div>
                </article>
              ))}
            </div>
            <div className="mt-14 overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
              <div className="marq flex w-max gap-12">
                {[...STACK, ...STACK].map((x, i) => <span key={i} className="head flex items-center gap-12 whitespace-nowrap text-[22px] text-pure/45">{x}<span className="h-1.5 w-1.5 rounded-full bg-cyan/70" /></span>)}
              </div>
            </div>
          </div>
        </section>

        {/* AGENTES */}
        <section id="agentes" data-hold="2" data-dim className="panel-sec relative px-6 py-[14vh] md:px-12">
          <Agents t={t.agents} title={<Lines lines={t.agents.title} />} waLink={wa} />
        </section>

        {/* PORTFÓLIO: trilho horizontal */}
        <section id="projetos" data-dim data-hold="2" className="work relative h-screen overflow-hidden swipe:h-auto swipe:py-[14vh]">
          <div className="flex h-full flex-col justify-center">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6 px-6 md:px-12">
              <div>
                <p className={`${tag} mb-5`}><span className="dot-cyan" />{t.work.tag}</p>
                <h2 className="head text-[clamp(36px,4.4vw,70px)] leading-[0.98]"><Lines lines={t.work.title} /></h2>
              </div>
              <p className="max-w-[22rem] text-[15px] text-pure/65">{t.work.sub}</p>
            </div>
            <div className="wtrack flex w-max gap-6 pl-6 pr-[10vw] md:pl-12 swipe:w-full swipe:snap-x swipe:snap-mandatory swipe:scroll-px-6 swipe:overflow-x-auto swipe:pr-6 swipe:[scrollbar-width:none]">
              {works.map((w, i) => (
                <a key={w.name} href={w.url} {...(w.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="wcard group block w-[min(78vw,460px)] shrink-0 swipe:snap-start">
                  <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-white/12" style={{ backgroundColor: w.hues[2] }}>
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `radial-gradient(circle at 25% 30%, ${w.hues[0]}, transparent 55%), radial-gradient(circle at 80% 75%, ${w.hues[1]}aa, transparent 50%), radial-gradient(circle at 60% 20%, #ffffff33, transparent 30%)` }} />
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
                    <div className="absolute inset-x-6 top-6 flex justify-between mono text-[11px] text-white/80"><span>{String(i + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}</span><span>{w.year}</span></div>
                    <p className="head absolute bottom-6 left-6 right-6 text-[clamp(30px,3vw,46px)] leading-[0.95] text-white [text-shadow:0_4px_30px_rgba(0,0,0,.35)]">{w.name}</p>
                    <span className="absolute right-6 top-14 grid h-11 w-11 scale-75 place-items-center rounded-full bg-white text-ink opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">↗</span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <p className="text-[15px] text-pure/85">{w.kind}</p>
                    <div className="flex shrink-0 gap-1.5">{w.tags.slice(0, 2).map((g) => <span key={g} className="mono rounded-full border border-white/10 px-2.5 py-1 text-[10.5px] text-pure/65">{g}</span>)}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* CALCULADORA */}
        <section data-dim id="calc" data-hold="2" className="panel-sec relative px-6 py-[14vh] md:px-12">
          <div className="mx-auto max-w-[1300px]">
            <div className="mb-10 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
              <div>
                <p className={`${tag} fade mb-5`}><span className="dot-cyan" />{t.roi.tag}</p>
                <h2 className="head text-[clamp(36px,4.4vw,70px)] leading-[0.98]"><Lines lines={t.roi.title} /></h2>
              </div>
              <p className="fade text-[16px] leading-relaxed text-pure/70">{t.roi.sub}</p>
            </div>
            <div className="fade"><Roi t={t} lang={lang} /></div>
          </div>
        </section>

        <div className="h-[70vh]" aria-hidden="true" />

        {/* 3 — BURACO NEGRO */}
        <section data-hold="3" className="panel-sec relative h-[170vh]">
          <div className="sticky top-0 flex h-screen items-end justify-center px-6 pb-[12vh] text-center">
            <div>
              <p className={`${tag} fade mb-4`}>{t.hole.tag}</p>
              <p className="head max-w-[44rem] text-[clamp(26px,2.8vw,44px)] leading-[1.08]"><Lines lines={[t.hole.line]} /></p>
            </div>
          </div>
        </section>

        <div className="h-[60vh]" aria-hidden="true" />

        {/* 4 — GALÁXIA / CTA final */}
        <section id="contato" data-hold="4" className="panel-sec relative h-[150vh] swipe:h-auto">
          <div className="sticky top-0 flex h-screen flex-col items-center px-6 pt-[17vh] text-center swipe:relative swipe:h-auto swipe:min-h-screen swipe:pt-28">
            <p className={`${tag} fade mb-5`}><span className="dot-cyan" />{t.final.tag}</p>
            <h2 className="head text-[clamp(40px,5.4vw,88px)] leading-[0.98]"><Lines lines={t.final.title} /></h2>
            <div className="mt-auto pb-[17vh] swipe:pt-[24vh] swipe:pb-12">
              <p className="fade mx-auto max-w-[30rem] text-[16px] leading-relaxed text-pure/75">{t.final.sub}</p>
              <div className="fade mt-6 flex justify-center gap-3">
                <a href="/form" className={btnPri}>{t.final.cta}</a>
                <a href={`mailto:${EMAIL}`} className={btnSec}>{t.final.cta2}</a>
              </div>
            </div>
            <footer className="absolute inset-x-0 bottom-0 border-t border-white/10 swipe:relative swipe:-mx-6 swipe:self-stretch px-6 py-5 text-left md:px-12">
              <div className="mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-4">
                <span className="flex items-center gap-2"><Mark /><span className="text-[12px] font-semibold tracking-[.2em]">OPUS<span className="text-cyan">.</span>NEX</span></span>
                <p className="mono text-[11px] uppercase tracking-[.2em] text-tech">{t.final.slogan}</p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-tech">
                  {PHONES.map((n) => (
                    <a key={n} href={`https://wa.me/${n}?text=${encodeURIComponent(t.final.msg)}`} target="_blank" rel="noopener" className="hover:text-pure">WhatsApp {fmtPhone(n)}</a>
                  ))}
                  <a href={INSTAGRAM} target="_blank" rel="noopener" className="hover:text-pure">{INSTAGRAM_HANDLE}</a>
                  <a href={`mailto:${EMAIL}`} className="hover:text-pure">{EMAIL}</a>
                  <a href={`/${lang}/privacidade`} className="hover:text-pure">{lang === "en" ? "Privacy" : "Privacidade"}</a>
                </div>
              </div>
              <p className="mono mx-auto mt-2 max-w-[1300px] text-[11px] text-tech">© {new Date().getFullYear()} {BRAND}. {t.final.rights}</p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
