"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { V7 } from "@/content/v7";

/*
  Calculadora de economia com gráficos que respondem aos controles.
  Modelo (estimativa, explicado na própria seção):
    horas repetitivas/mês = pessoas × horas por semana × 4,33
    horas devolvidas      = horas repetitivas × % automatizável
    economia/mês          = horas devolvidas × custo da hora
    12 meses              = rampa de implantação (40%, 70%, depois 100%)
*/
const SPLIT = [0.35, 0.25, 0.2, 0.2]; // atendimento, dados, relatórios, cobrança
const RAMP = [0.4, 0.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];

type Vals = { people: number; hours: number; cost: number; pct: number };

function Slider({ id, label, value, min, max, step = 1, fmt, onChange }: {
  id: string; label: string; value: number; min: number; max: number; step?: number; fmt: (v: number) => string; onChange: (v: number) => void;
}) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] text-pure/70">{label}</label>
        <span className="mono text-[15px] text-white">{fmt(value)}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="rng"
        style={{ backgroundImage: `linear-gradient(90deg,#00c2ff ${p}%,transparent ${p}%)` }} />
    </div>
  );
}

export default function Roi({ t, lang }: { t: V7; lang: "pt" | "en" }) {
  const r = t.roi;
  const [v, setV] = useState<Vals>({ people: 5, hours: 10, cost: 45, pct: 70 });
  const target = useMemo(() => {
    const rep = v.people * v.hours * 4.33;
    const saved = rep * (v.pct / 100);
    const money = saved * v.cost;
    return { rep, saved, money, year: RAMP.reduce((a, k) => a + k * money, 0), fte: saved / 176 };
  }, [v]);

  // valores exibidos animam até o alvo
  const [shown, setShown] = useState(target);
  const tw = useRef({ ...target });
  useEffect(() => {
    const tween = gsap.to(tw.current, { ...target, duration: 0.7, ease: "power3.out", onUpdate: () => setShown({ ...tw.current }) });
    return () => { tween.kill(); };
  }, [target]);

  const nf = (n: number, d = 0) => n.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
  const money = (n: number) => `${r.currency} ${nf(n)}`;

  // gráfico de barras: horas antes x depois por tipo de tarefa
  const bars = SPLIT.map((k, i) => ({ label: r.tasks[i], before: shown.rep * k, after: (shown.rep - shown.saved) * k }));
  const maxBar = Math.max(1, ...bars.map((b) => b.before));

  // gráfico de área: economia acumulada em 12 meses
  const W = 520, H = 200, P = 12;
  let acc = 0;
  const cum = RAMP.map((k) => (acc += k * shown.money));
  const maxCum = Math.max(1, cum[11]);
  const pts = cum.map((c, i) => [P + (i / 11) * (W - P * 2), H - P - (c / maxCum) * (H - P * 2.5)]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W - P} ${H - P} L${P} ${H - P} Z`;

  // anel: % automatizável
  const R = 52, C = 2 * Math.PI * R;
  const ring = C * (1 - v.pct / 100);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* Controles */}
      <div className="glass flex flex-col gap-7 rounded-2xl p-6 md:p-8">
        <div>
          <p className="mb-1 mono text-[11px] uppercase tracking-[.12em] text-tech">{r.inputsTitle}</p>
          <p className="text-[14px] text-pure/70">{r.inputsSub}</p>
        </div>
        <Slider id="roi-people" label={r.people} value={v.people} min={1} max={50} fmt={(n) => `${n}`} onChange={(n) => setV({ ...v, people: n })} />
        <Slider id="roi-hours" label={r.hours} value={v.hours} min={1} max={30} fmt={(n) => `${n}h`} onChange={(n) => setV({ ...v, hours: n })} />
        <Slider id="roi-cost" label={r.cost} value={v.cost} min={15} max={200} step={5} fmt={(n) => money(n)} onChange={(n) => setV({ ...v, cost: n })} />
        <Slider id="roi-pct" label={r.pct} value={v.pct} min={20} max={90} step={5} fmt={(n) => `${n}%`} onChange={(n) => setV({ ...v, pct: n })} />
        <p className="mt-auto mono text-[10px] leading-relaxed text-tech">{r.note}</p>
      </div>

      {/* Painel */}
      <div className="flex flex-col gap-4">
        {/* Números principais */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            [r.kSaved, `${nf(shown.saved)}h`, r.kSavedSub],
            [r.kMonth, money(shown.money), r.kMonthSub],
            [r.kYear, money(shown.year), r.kYearSub],
            [r.kFte, nf(shown.fte, 1), r.kFteSub],
          ].map(([k, val, sub], i) => (
            <div key={k} className={`rounded-2xl p-4 ${i === 1 ? "border border-cyan/50 bg-cyan/[.06]" : "glass"}`}>
              <p className="mb-2 mono text-[10px] uppercase tracking-[.1em] text-tech">{k}</p>
              <p className={`whitespace-nowrap text-[clamp(18px,1.7vw,26px)] font-semibold leading-none tracking-tight ${i === 1 ? "text-cyan" : ""}`}>{val}</p>
              <p className="mt-2 text-[11px] text-tech">{sub}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {/* Barras */}
          <div className="glass rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[14px] font-medium">{r.barsTitle}</p>
              <div className="flex gap-3 mono text-[10px] text-tech">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#2a3140]" />{r.before}</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-cyan" />{r.after}</span>
              </div>
            </div>
            <div className="mt-8 flex h-[170px] items-end gap-4">
              {bars.map((b) => (
                <div key={b.label} className="flex h-full flex-1 flex-col justify-end">
                  <div className="flex flex-1 items-end justify-center gap-1.5">
                    <div className="relative w-1/2 max-w-[22px] rounded-t-md bg-[#2a3140]" style={{ height: `${(b.before / maxBar) * 100}%` }}>
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 mono text-[10px] text-tech">{nf(b.before)}</span>
                    </div>
                    <div className="relative w-1/2 max-w-[22px] rounded-t-md bg-cyan shadow-[0_0_18px_rgba(0,194,255,.4)]" style={{ height: `${Math.max(2, (b.after / maxBar) * 100)}%` }}>
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 mono text-[10px] text-cyan">{nf(b.after)}</span>
                    </div>
                  </div>
                  <p className="mt-2 truncate text-center text-[11px] text-tech">{b.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 mono text-[10px] text-tech">{r.barsUnit}</p>
          </div>

          {/* Anel */}
          <div className="glass flex flex-col items-center justify-center rounded-2xl p-5 text-center">
            <p className="mb-3 text-[14px] font-medium">{r.ringTitle}</p>
            <div className="relative h-[140px] w-[140px]">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r={R} fill="none" stroke="#1a1f2a" strokeWidth="10" />
                <circle cx="60" cy="60" r={R} fill="none" stroke="#00c2ff" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={ring} style={{ transition: "stroke-dashoffset .7s cubic-bezier(.16,1,.3,1)", filter: "drop-shadow(0 0 6px rgba(0,194,255,.6))" }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[30px] font-semibold tracking-tight">{v.pct}%</span>
            </div>
            <p className="mt-3 text-[12px] text-tech">{nf(shown.saved)}h {r.ringOf} {nf(shown.rep)}h</p>
          </div>
        </div>

        {/* Área: acumulado */}
        <div className="glass rounded-2xl p-5">
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="text-[14px] font-medium">{r.areaTitle}</p>
            <p className="mono text-[12px] text-cyan">{money(cum[11])}</p>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${r.areaTitle}: ${money(cum[11])}`}>
            <defs>
              <linearGradient id="roi-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#00c2ff" stopOpacity=".35" />
                <stop offset="100%" stopColor="#00c2ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1={P} x2={W - P} y1={P + g * (H - P * 2.5)} y2={P + g * (H - P * 2.5)} stroke="#1a1f2a" strokeDasharray="3 5" />
            ))}
            <path d={area} fill="url(#roi-fill)" />
            <path d={line} fill="none" stroke="#00c2ff" strokeWidth="2.2" style={{ filter: "drop-shadow(0 0 6px rgba(0,194,255,.5))" }} />
            {pts.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i === 11 ? 4.5 : 2.5} fill={i === 11 ? "#00c2ff" : "#05060a"} stroke="#00c2ff" strokeWidth="1.5" />
            ))}
          </svg>
          <div className="mt-1 flex justify-between mono text-[10px] text-tech">
            {r.months.map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
