"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { WHATSAPP } from "@/content/site";

/*
  /form: agendamento em 3 passos (contato, empresa, horário), no estilo de formulário de qualificação.
  Sem backend por enquanto: ao escolher o horário, monta a mensagem com todos os dados e abre o WhatsApp
  da Opus Nex. Para gravar os leads (planilha, CRM, e-mail), basta trocar a função `submit`.
*/

const SEGMENTOS = ["Serviços", "Comércio e varejo", "Indústria", "Saúde", "Educação", "Tecnologia", "Agência ou marketing", "Imobiliário", "Alimentação", "Outro"];
const CARGOS = ["Sócio ou Fundador", "Diretor Executivo", "Gerente", "Analista"];
const FATURAMENTO = ["Ainda não faturo", "Até R$500 mil/ano", "R$500 mil a R$1 milhão/ano", "R$1 a R$5 milhões/ano", "R$5 a R$10 milhões/ano", "R$10 a R$50 milhões/ano", "R$50 a R$100 milhões/ano", "Acima de R$100 milhões/ano"];
const HORAS = Array.from({ length: 13 }, (_, i) => 8 + i); // 08:00 a 20:00
const DIAS_UTEIS_A_FRENTE = 4; // quantos dias úteis ficam disponíveis, contando hoje
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

type Data = { nome: string; whatsapp: string; email: string; empresa: string; segmento: string; cargo: string; faturamento: string };
const empty: Data = { nome: "", whatsapp: "", email: "", empresa: "", segmento: "", cargo: "", faturamento: "" };

const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const pad = (n: number) => String(n).padStart(2, "0");

function Logo() {
  return (
    <svg width={44} height={30} viewBox="120 140 1080 720" aria-hidden="true">
      <circle cx="418" cy="500" r="229" fill="none" stroke="#F8FAFC" strokeWidth="86" /><path d="M604 215a43 43 0 0 1 86 0V500h-86z" fill="#F8FAFC" /><path d="M640 190L1007 645 1007 790 690 355 690 215z" fill="#F8FAFC" /><rect x="1007" y="250" width="86" height="540" fill="#F8FAFC" /><rect x="935" y="169" width="228" height="43" fill="#F8FAFC" /><rect x="962" y="233" width="176" height="43" fill="#F8FAFC" /><rect x="964" y="726" width="174" height="44" fill="#F8FAFC" /><rect x="938" y="790" width="227" height="43" fill="#F8FAFC" /><circle cx="649" cy="500" r="38" fill="#00C2FF" />
    </svg>
  );
}

const inputCls = "h-[60px] w-full rounded-2xl border border-[#e3e6ec] bg-white px-5 text-[17px] text-[#0b0d12] outline-none transition-[border-color,box-shadow] placeholder:text-[#9aa1ad] focus:border-[#00c2ff] focus:shadow-[0_0_0_4px_rgba(0,194,255,.15)]";
const labelCls = "mb-2.5 block text-[13px] font-medium uppercase tracking-[.04em] text-[#5b6372]";
const btnCls = "h-[62px] w-full rounded-2xl bg-[#0b0d12] text-[17px] font-medium text-white transition-[background-color,opacity] hover:bg-[#181c24] disabled:cursor-not-allowed disabled:opacity-40";

function Select({ value, onChange, placeholder, options, id }: { value: string; onChange: (v: string) => void; placeholder: string; options: string[]; id: string }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} appearance-none pr-12 ${value ? "" : "text-[#0b0d12]"}`}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <svg className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2" width="12" height="18" viewBox="0 0 12 18" aria-hidden="true"><path d="M2 6l4-4 4 4M2 12l4 4 4-4" fill="none" stroke="#0b0d12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}

export default function LeadForm() {
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Data>(empty);
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [day, setDay] = useState<Date | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = new Date();
    setNow(n);
    setMonth(new Date(n.getFullYear(), n.getMonth(), 1));
    setDay(n);
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  // cada passo entra deslizando
  useEffect(() => {
    if (!body.current) return;
    gsap.fromTo(body.current.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.05 });
    window.scrollTo({ top: 0 });
  }, [step, done]);

  const set = (k: keyof Data) => (v: string) => setD((p) => ({ ...p, [k]: k === "whatsapp" ? maskPhone(v) : v }));
  const first = d.nome.trim().split(/\s+/)[0] || "";

  const v1 = { nome: d.nome.trim().split(/\s+/).length >= 2, whatsapp: d.whatsapp.replace(/\D/g, "").length >= 10, email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim()) };
  const ok1 = v1.nome && v1.whatsapp && v1.email;
  const ok2 = d.empresa.trim().length > 1 && d.segmento && d.cargo && d.faturamento;

  // dias disponíveis: hoje (se ainda houver horário) + próximos dias úteis
  const available = useMemo(() => {
    if (!now) return [] as Date[];
    const list: Date[] = [];
    const c = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    while (list.length < DIAS_UTEIS_A_FRENTE) {
      const wd = c.getDay();
      const isToday = sameDay(c, now);
      if (wd !== 0 && wd !== 6 && (!isToday || now.getHours() < HORAS[HORAS.length - 1])) list.push(new Date(c));
      c.setDate(c.getDate() + 1);
    }
    return list;
  }, [now]);
  useEffect(() => { if (available.length && (!day || !available.some((a) => sameDay(a, day)))) setDay(available[0]); }, [available, day]);

  const next = () => { setTouched(true); if ((step === 1 && ok1) || (step === 2 && ok2)) { setTouched(false); setStep(step + 1); } };

  const submit = (hour: number) => {
    if (!day) return;
    const when = `${SEMANA[day.getDay()]}, ${pad(day.getDate())}/${pad(day.getMonth() + 1)} às ${pad(hour)}:00`;
    const msg = [
      "Olá! Quero agendar uma apresentação com a Opus Nex.",
      "",
      `Nome: ${d.nome.trim()}`,
      `WhatsApp: ${d.whatsapp}`,
      `E-mail: ${d.email.trim()}`,
      `Empresa: ${d.empresa.trim()}`,
      `Segmento: ${d.segmento}`,
      `Cargo: ${d.cargo}`,
      `Faturamento: ${d.faturamento}`,
      `Horário escolhido: ${when} (Brasília)`,
    ].join("\n");
    setDone(when);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  // calendário do mês
  const grid = useMemo(() => {
    if (!month) return [] as (Date | null)[];
    const startPad = month.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(startPad).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const isAvail = (x: Date) => available.some((a) => sameDay(a, x));
  const hourOk = (h: number) => !day || !now || !sameDay(day, now) || h > now.getHours();
  const canPrev = month && now && (month.getFullYear() > now.getFullYear() || month.getMonth() > now.getMonth());
  const lastAvail = available[available.length - 1];
  const canNext = month && lastAvail && (lastAvail.getFullYear() > month.getFullYear() || lastAvail.getMonth() > month.getMonth());

  const progress = done ? 5 : step === 1 ? 2 : step === 2 ? 3 : 4; // bolinhas preenchidas (de 5)
  const err = (show: boolean, text: string) => (touched && show ? <p className="mt-2 text-[13px] text-[#e5484d]">{text}</p> : null);

  return (
    <div className="flex min-h-[100svh] flex-col">
      {/* topo escuro com a marca e o progresso */}
      <header className="sticky top-0 z-10 bg-[#0b0d12] shadow-[0_6px_24px_rgba(0,0,0,.18)]">
        <div className="mx-auto flex max-w-[720px] items-center gap-3 px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="Opus Nex">
            <Logo />
            <span className="hidden text-[13px] font-medium tracking-[.32em] text-white/90 min-[360px]:inline sm:text-[15px] sm:tracking-[.42em]">OPUS NEX</span>
          </a>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className="flex items-center">
                  {i > 0 && <span className={`h-[2px] w-3 transition-colors duration-500 ${i < progress ? "bg-white" : "bg-white/30"}`} />}
                  <span className={`h-2.5 w-2.5 rounded-full border-2 transition-colors duration-500 ${i < progress ? "border-white bg-white" : "border-white/40 bg-transparent"}`} />
                </span>
              ))}
            </div>
            <p className="flex items-baseline gap-1.5 text-white"><span className="text-[30px] font-semibold leading-none">{done ? 3 : step}</span><span className="text-[14px] text-white/50">de 3</span></p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[720px] flex-1 px-5 pb-16 pt-10 sm:px-8">
        <div ref={body} key={done ? "done" : step}>
          {done ? (
            <>
              <div className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-[#00c2ff]/12 text-[30px] text-[#00a9e0]">✓</div>
              <h1 className="text-[clamp(28px,6vw,34px)] font-semibold leading-tight tracking-[-0.02em]">Tudo certo, {first}!</h1>
              <p className="mt-3 text-[18px] leading-relaxed text-[#5b6372]">Abrimos o WhatsApp com os seus dados e o horário <b className="text-[#0b0d12]">{done}</b>. É só enviar a mensagem para confirmar.</p>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener" className={`${btnCls} mt-8 grid place-items-center`}>Abrir o WhatsApp de novo</a>
              <a href="/" className="mt-4 block text-center text-[15px] text-[#5b6372] underline underline-offset-4">Voltar para o site</a>
            </>
          ) : step === 1 ? (
            <>
              <h1 className="text-[clamp(28px,6vw,34px)] font-semibold leading-tight tracking-[-0.02em]">Veja como aplicar IA no seu negócio</h1>
              <p className="mt-2 text-[18px] leading-relaxed text-[#5b6372]">Agende uma apresentação e veja o que faz sentido para a sua empresa.</p>
              <form className="mt-9 grid gap-7" onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
                <div>
                  <label htmlFor="nome" className={labelCls}>Nome completo</label>
                  <input id="nome" autoComplete="name" value={d.nome} onChange={(e) => set("nome")(e.target.value)} placeholder="Digite seu nome e sobrenome" className={inputCls} />
                  {err(!v1.nome, "Digite nome e sobrenome.")}
                </div>
                <div>
                  <label htmlFor="whatsapp" className={labelCls}>WhatsApp</label>
                  <input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={d.whatsapp} onChange={(e) => set("whatsapp")(e.target.value)} placeholder="(11) 98765-4321" className={inputCls} />
                  {err(!v1.whatsapp, "Digite um WhatsApp com DDD.")}
                </div>
                <div>
                  <label htmlFor="email" className={labelCls}>E-mail</label>
                  <input id="email" type="email" inputMode="email" autoComplete="email" value={d.email} onChange={(e) => set("email")(e.target.value)} placeholder="seu@email.com.br" className={inputCls} />
                  {err(!v1.email, "Digite um e-mail válido.")}
                </div>
                <button type="submit" className={btnCls}>Continuar</button>
              </form>
            </>
          ) : step === 2 ? (
            <>
              <h1 className="text-[clamp(28px,6vw,34px)] font-semibold leading-tight tracking-[-0.02em]">Boa, {first}!</h1>
              <p className="mt-2 text-[18px] leading-relaxed text-[#5b6372]">Agora me conta sobre a sua empresa.</p>
              <form className="mt-9 grid gap-7" onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
                <div>
                  <label htmlFor="empresa" className={labelCls}>Nome da empresa</label>
                  <input id="empresa" autoComplete="organization" value={d.empresa} onChange={(e) => set("empresa")(e.target.value)} placeholder="Como se chama a sua empresa?" className={inputCls} />
                  {err(d.empresa.trim().length < 2, "Digite o nome da empresa.")}
                </div>
                <div>
                  <label htmlFor="segmento" className={labelCls}>Segmento</label>
                  <Select id="segmento" value={d.segmento} onChange={set("segmento")} placeholder="Selecione o segmento" options={SEGMENTOS} />
                  {err(!d.segmento, "Escolha o segmento.")}
                </div>
                <div>
                  <label htmlFor="cargo" className={labelCls}>Seu cargo</label>
                  <Select id="cargo" value={d.cargo} onChange={set("cargo")} placeholder="Selecione o seu cargo" options={CARGOS} />
                  {err(!d.cargo, "Escolha o seu cargo.")}
                </div>
                <div>
                  <label htmlFor="faturamento" className={labelCls}>Faturamento anual da empresa</label>
                  <Select id="faturamento" value={d.faturamento} onChange={set("faturamento")} placeholder="Selecione a faixa" options={FATURAMENTO} />
                  {err(!d.faturamento, "Escolha a faixa de faturamento.")}
                </div>
                <button type="submit" className={btnCls}>Ver horários disponíveis</button>
                <button type="button" onClick={() => setStep(1)} className="-mt-2 text-[15px] text-[#5b6372] underline underline-offset-4">Voltar</button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-[clamp(28px,6vw,34px)] font-semibold leading-tight tracking-[-0.02em]">Escolha o melhor horário</h1>
              <p className="mt-2 text-[18px] leading-relaxed text-[#5b6372]">A apresentação dura cerca de 30 minutos, por videochamada.</p>
              <div className="mt-8 rounded-[28px] border border-[#e3e6ec] p-4 sm:p-6">
                {now && (
                  <p className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-[#e3e6ec] px-4 py-2 text-[15px] text-[#3b4250]">
                    <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M7 15s5-4.6 5-8.5A5 5 0 0 0 2 6.5C2 10.4 7 15 7 15z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="7" cy="6.5" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                    Hoje é {SEMANA[now.getDay()]}, {pad(now.getHours())}:{pad(now.getMinutes())}
                  </p>
                )}
                {month && (
                  <>
                    <div className="mb-5 flex items-center justify-between">
                      <button type="button" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid h-12 w-12 place-items-center rounded-full bg-[#eef0f4] text-[20px] disabled:opacity-40" aria-label="Mês anterior">‹</button>
                      <p className="text-[22px] font-medium">{MESES[month.getMonth()]} {month.getFullYear()}</p>
                      <button type="button" disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid h-12 w-12 place-items-center rounded-full bg-[#eef0f4] text-[20px] disabled:opacity-40" aria-label="Próximo mês">›</button>
                    </div>
                    <div className="rounded-3xl border border-[#e3e6ec] p-3 sm:p-5">
                      <div className="grid grid-cols-7 text-center text-[15px] text-[#3b4250]">
                        {["D", "S", "T", "Q", "Q", "S", "S"].map((w, i) => <span key={i} className="py-2">{w}</span>)}
                      </div>
                      <div className="grid grid-cols-7 gap-y-1 text-center">
                        {grid.map((x, i) => {
                          if (!x) return <span key={i} />;
                          const av = isAvail(x), sel = day && sameDay(x, day);
                          return (
                            <span key={i} className="grid place-items-center py-1">
                              <button
                                type="button"
                                disabled={!av}
                                onClick={() => setDay(x)}
                                className={`grid h-12 w-12 place-items-center rounded-full text-[18px] transition-all duration-300 ${sel ? "scale-110 bg-[#0b0d12] text-white shadow-[0_6px_18px_rgba(11,13,18,.35)] ring-4 ring-[#e3e6ec]" : av ? "text-[#0b0d12] hover:bg-[#eef0f4]" : "text-[#c3c8d1]"}`}
                                aria-pressed={!!sel}
                              >
                                {x.getDate()}
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
                {day && (
                  <>
                    <p className="mt-7 text-[17px] text-[#5b6372]">Horários para {day.getDate()} de {MESES[day.getMonth()].toLowerCase()}, {SEMANA[day.getDay()]}</p>
                    <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#e3e6ec] px-3 py-1 text-[14px] text-[#5b6372]">
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7 3.5V7l2.3 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                      Horário de Brasília
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {HORAS.filter(hourOk).map((h) => (
                        <button key={h} type="button" onClick={() => submit(h)} className="h-[58px] rounded-2xl border border-[#e3e6ec] text-[18px] transition-colors hover:border-[#0b0d12] hover:bg-[#0b0d12] hover:text-white">
                          {pad(h)}:00
                        </button>
                      ))}
                    </div>
                    <p className="mt-6 text-center text-[16px] text-[#5b6372]">Toque em um horário para agendar</p>
                  </>
                )}
              </div>
              <button type="button" onClick={() => setStep(2)} className="mt-6 w-full text-[15px] text-[#5b6372] underline underline-offset-4">Voltar</button>
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-[#eef0f4] px-5 py-6 text-center text-[14px] leading-relaxed text-[#9aa1ad]">
        Ao continuar, você concorda com
        <br />
        a <a href="/form/privacidade" className="underline underline-offset-2">Política de Privacidade</a> e o <a href="/form/privacidade" className="underline underline-offset-2">Termo de Consentimento</a>.
      </footer>
    </div>
  );
}
