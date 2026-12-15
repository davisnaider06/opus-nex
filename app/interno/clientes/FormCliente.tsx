"use client";

import { useActionState, useState, type ReactNode } from "react";
import { salvarCliente, type Estado } from "./acoes";
import { DIAS, PRODUTOS, STATUS, fichaFormVazia, slugDe, type ClienteForm, type FichaForm } from "@/lib/interno/ficha";

const campo = "mt-1 block w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-base text-pure outline-none focus:border-cyan";
const rotulo = "block text-sm text-tech";

function Secao({ titulo, children, sub }: { titulo: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-graphite p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {sub && <p className="mt-1 text-sm text-tech">{sub}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Erro({ msg }: { msg?: string }) {
  return msg ? <span className="mt-1 block text-sm text-red-400">{msg}</span> : null;
}

export function FormCliente({ inicial, novo }: { inicial: ClienteForm; novo: boolean }) {
  const [f, setF] = useState<ClienteForm>(inicial);
  const [slugManual, setSlugManual] = useState(!novo);
  const [estado, enviar, enviando] = useActionState<Estado, FormData>(salvarCliente, { id: inicial.id });
  const e = estado.erros ?? {};

  const set = <K extends keyof ClienteForm>(k: K, v: ClienteForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const setFicha = <K extends keyof FichaForm>(k: K, v: FichaForm[K]) =>
    setF((x) => (x.ficha ? { ...x, ficha: { ...x.ficha, [k]: v } } : x));
  const ficha = f.ficha;

  const texto = (k: "nome" | "nicho" | "responsavel_nome" | "responsavel_whatsapp" | "responsavel_email" | "documento" | "setup" | "mensal" | "dia_vencimento", label: string, extra: Record<string, string> = {}) => (
    <label className={rotulo}>
      {label}
      <input
        className={campo}
        value={f[k]}
        onChange={(ev) => {
          const v = ev.target.value;
          if (k === "nome" && !slugManual) setF((x) => ({ ...x, nome: v, slug: slugDe(v) }));
          else set(k, v);
        }}
        {...extra}
      />
      <Erro msg={e[k]} />
    </label>
  );

  return (
    <form action={enviar} className="mx-auto grid max-w-4xl gap-6 px-4 py-8">
      <input type="hidden" name="dados" value={JSON.stringify(f)} />
      <input type="hidden" name="id" value={estado.id ?? ""} />

      <Secao titulo="Negócio e responsável">
        {texto("nome", "Nome do negócio *", { required: "true", placeholder: "Barbearia do Zé" })}
        <label className={rotulo}>
          Identificador (não muda depois) *
          <input
            className={campo}
            value={f.slug}
            disabled={!novo}
            onChange={(ev) => { setSlugManual(true); set("slug", ev.target.value.toLowerCase()); }}
            placeholder="barbearia-do-ze"
          />
          <Erro msg={e.slug} />
        </label>
        {texto("nicho", "Nicho", { placeholder: "barbearia, clínica, estética…" })}
        {texto("documento", "CPF ou CNPJ", { inputMode: "numeric" })}
        {texto("responsavel_nome", "Nome do responsável *")}
        {texto("responsavel_whatsapp", "WhatsApp do responsável *", { inputMode: "tel", placeholder: "5512999998888" })}
        {texto("responsavel_email", "E-mail do responsável", { type: "email" })}
      </Secao>

      <Secao titulo="Contrato">
        <fieldset className="sm:col-span-2">
          <legend className={rotulo}>O que foi contratado</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRODUTOS.map(([v, nome]) => {
              const marcado = f.produtos.includes(v);
              return (
                <label key={v} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${marcado ? "border-cyan bg-cyan/10" : "border-line"}`}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={marcado}
                    onChange={() => {
                      const produtos = marcado ? f.produtos.filter((p) => p !== v) : [...f.produtos, v];
                      setF((x) => ({
                        ...x,
                        produtos,
                        // Secretaria ligada/desligada liga/desliga a ficha do agente.
                        ficha: v === "secretaria" ? (marcado ? null : x.ficha ?? fichaFormVazia()) : x.ficha,
                      }));
                    }}
                  />
                  {nome}
                </label>
              );
            })}
          </div>
        </fieldset>
        {texto("setup", "Implantação (R$)", { inputMode: "decimal", placeholder: "3.000,00" })}
        {texto("mensal", "Mensalidade (R$)", { inputMode: "decimal", placeholder: "297,00" })}
        {texto("dia_vencimento", "Dia de vencimento (1 a 28)", { inputMode: "numeric" })}
        <label className={rotulo}>
          Fechado em *
          <input type="date" className={campo} value={f.fechado_em} onChange={(ev) => set("fechado_em", ev.target.value)} />
          <Erro msg={e.fechado_em} />
        </label>
        <label className={rotulo}>
          Status
          <select className={campo} value={f.status} onChange={(ev) => set("status", ev.target.value)}>
            {STATUS.map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
          </select>
        </label>
        <label className={`${rotulo} sm:col-span-2`}>
          Observações
          <textarea className={campo} rows={3} value={f.observacoes} onChange={(ev) => set("observacoes", ev.target.value)} />
        </label>
      </Secao>

      {ficha && (
        <>
          <Secao titulo="Secretária no WhatsApp" sub="O que o agente vai usar para atender. Pode salvar incompleto e publicar depois.">
            <label className={rotulo}>
              Nome da secretária
              <input className={campo} value={ficha.agent_name} onChange={(ev) => setFicha("agent_name", ev.target.value)} />
            </label>
            <label className={rotulo}>
              WhatsApp de quem atende quando o bot transfere
              <input className={campo} inputMode="tel" placeholder="5512999998888" value={ficha.owner_whatsapp} onChange={(ev) => setFicha("owner_whatsapp", ev.target.value)} />
            </label>
            <label className={rotulo}>
              Provedor do número
              <select className={campo} value={ficha.channel} onChange={(ev) => setFicha("channel", ev.target.value as FichaForm["channel"])}>
                <option value="twilio">Twilio</option>
                <option value="meta">Meta (Cloud API)</option>
              </select>
            </label>
            {ficha.channel === "twilio" ? (
              <label className={rotulo}>
                Número do agente no Twilio
                <input className={campo} inputMode="tel" placeholder="5512999998888" value={ficha.twilio_from} onChange={(ev) => setFicha("twilio_from", ev.target.value)} />
              </label>
            ) : (
              <label className={rotulo}>
                Phone Number ID (Meta)
                <input className={campo} inputMode="numeric" value={ficha.whatsapp_phone_number_id} onChange={(ev) => setFicha("whatsapp_phone_number_id", ev.target.value)} />
              </label>
            )}
            <label className={`${rotulo} sm:col-span-2`}>
              Jeito de falar
              <input className={campo} placeholder="formal, trata por senhor/senhora, sem emoji" value={ficha.tone} onChange={(ev) => setFicha("tone", ev.target.value)} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ficha.scheduling} onChange={(ev) => setFicha("scheduling", ev.target.checked)} />
              O agente agenda horários
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ficha.health} onChange={(ev) => setFicha("health", ev.target.checked)} />
              Área da saúde (regras de sintoma e urgência)
            </label>
          </Secao>

          <section className="rounded-2xl border border-line bg-graphite p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Horário de funcionamento</h2>
            <div className="mt-4 grid gap-2">
              {ficha.dias.map((d, i) => {
                const setDia = (patch: Partial<typeof d>) => setFicha("dias", ficha.dias.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                const hora = (k: "abre1" | "fecha1" | "abre2" | "fecha2") => (
                  <input type="time" aria-label={`${DIAS[i]} ${k}`} disabled={!d.aberto} className="rounded-lg border border-line bg-ink px-2 py-1.5 text-pure disabled:opacity-30" value={d[k]} onChange={(ev) => setDia({ [k]: ev.target.value })} />
                );
                return (
                  <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
                    <label className="flex w-28 items-center gap-2">
                      <input type="checkbox" checked={d.aberto} onChange={(ev) => setDia({ aberto: ev.target.checked })} />
                      {DIAS[i]}
                    </label>
                    {hora("abre1")}<span className="text-tech">às</span>{hora("fecha1")}
                    <span className="px-1 text-tech">e</span>
                    {hora("abre2")}<span className="text-tech">às</span>{hora("fecha2")}
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-tech">O segundo turno é opcional (deixe vazio se não fecha para almoço).</p>
          </section>

          {ficha.scheduling && (
            <section className="rounded-2xl border border-line bg-graphite p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Serviços e profissionais</h2>
              <div className="mt-4 grid gap-2">
                <div className="grid grid-cols-[1fr_6rem_7rem_2rem] gap-2 text-xs text-tech">
                  <span>Serviço</span><span>Minutos</span><span>Preço (R$)</span><span />
                </div>
                {ficha.services.map((s, i) => {
                  const setS = (patch: Partial<typeof s>) => setFicha("services", ficha.services.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                  return (
                    <div key={i} className="grid grid-cols-[1fr_6rem_7rem_2rem] gap-2">
                      <input aria-label="Serviço" className={campo + " mt-0"} value={s.name} onChange={(ev) => setS({ name: ev.target.value })} placeholder="Corte" />
                      <input aria-label="Minutos" className={campo + " mt-0"} inputMode="numeric" value={s.duration_min} onChange={(ev) => setS({ duration_min: ev.target.value })} />
                      <input aria-label="Preço" className={campo + " mt-0"} inputMode="decimal" value={s.preco} onChange={(ev) => setS({ preco: ev.target.value })} placeholder="sob consulta" />
                      <button type="button" aria-label="Remover serviço" className="text-tech hover:text-red-400" onClick={() => setFicha("services", ficha.services.filter((_, j) => j !== i))}>×</button>
                    </div>
                  );
                })}
                <button type="button" className="btn-ghost mt-1 w-fit rounded-lg px-3 py-1.5 text-sm" onClick={() => setFicha("services", [...ficha.services, { name: "", duration_min: "30", preco: "" }])}>
                  + serviço
                </button>
              </div>
              <label className={`${rotulo} mt-5`}>
                Profissionais (um por linha)
                <textarea className={campo} rows={3} value={ficha.professionals} onChange={(ev) => setFicha("professionals", ev.target.value)} />
              </label>
              <label className={`${rotulo} mt-4`}>
                Perguntar antes de agendar (um por linha)
                <textarea className={campo} rows={2} placeholder={"convênio\ndata de nascimento"} value={ficha.booking_fields} onChange={(ev) => setFicha("booking_fields", ev.target.value)} />
              </label>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-graphite p-5 sm:p-6">
            <h2 className="text-lg font-semibold">O que o agente sabe</h2>
            <label className={`${rotulo} mt-4`}>
              Base de conhecimento: endereço, pagamento, políticas, perguntas frequentes. O agente só afirma o que estiver aqui.
              <textarea className={campo} rows={8} value={ficha.knowledge_base} onChange={(ev) => setFicha("knowledge_base", ev.target.value)} />
            </label>
            <label className={`${rotulo} mt-4`}>
              Assuntos que vão direto para humano (um por linha)
              <textarea className={campo} rows={2} placeholder="orçamento de pacote" value={ficha.handoff_topics} onChange={(ev) => setFicha("handoff_topics", ev.target.value)} />
            </label>
            <label className={`${rotulo} mt-4`}>
              Regras e exceções
              <textarea className={campo} rows={2} placeholder="não fazemos orçamento por foto" value={ficha.extra_rules} onChange={(ev) => setFicha("extra_rules", ev.target.value)} />
            </label>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-tech">Avançado</summary>
              <div className="mt-3 grid gap-4 sm:grid-cols-4">
                {([
                  ["slot_step_min", "Grade (min)"],
                  ["min_notice_min", "Antecedência (min)"],
                  ["booking_horizon_days", "Até quantos dias"],
                  ["handoff_timeout_min", "Volta ao bot (min)"],
                ] as const).map(([k, label]) => (
                  <label key={k} className={rotulo}>
                    {label}
                    <input className={campo} inputMode="numeric" value={ficha[k]} onChange={(ev) => setFicha(k, ev.target.value)} />
                  </label>
                ))}
              </div>
            </details>
          </section>
        </>
      )}

      {(estado.aviso || estado.issues?.length) && (
        <div role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-4 text-sm">
          {estado.aviso && <p>{estado.aviso}</p>}
          {!!estado.issues?.length && (
            <ul className="mt-2 list-disc pl-5">
              {estado.issues.map((i, n) => <li key={n}><code>{i.campo || "ficha"}</code>: {i.erro}</li>)}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="submit" disabled={enviando} className="btn-ghost rounded-lg px-5 py-3 font-semibold disabled:opacity-50">
          Salvar
        </button>
        {ficha && (
          <button type="submit" name="publicar" value="1" disabled={enviando} className="btn-pure rounded-lg px-5 py-3 font-semibold disabled:opacity-50">
            {enviando ? "Enviando…" : "Salvar e publicar no agente"}
          </button>
        )}
      </div>
    </form>
  );
}
