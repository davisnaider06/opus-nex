import type { Metadata } from "next";
import { BRAND, EMAIL, PHONES, fmtPhone } from "@/content/site";

// Política de privacidade (LGPD). Também é a URL informada no app da Meta (WhatsApp Business Platform),
// junto com a âncora #exclusao-de-dados para as instruções de exclusão.
const UPDATED = "11 de dezembro de 2026";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "en" ? `${BRAND} | Privacy Policy` : `${BRAND} | Política de Privacidade`;
  const description = "Como a Opus Nex coleta, usa, compartilha e protege dados pessoais.";
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/privacidade`, languages: { "pt-BR": "/pt/privacidade", en: "/en/privacidade" } },
    openGraph: { title, description, url: `/${lang}/privacidade`, type: "website" },
  };
}

type Block = { id?: string; h: string; p?: string[]; li?: string[]; after?: string[] };

const mail = <a href={`mailto:${EMAIL}`} className="text-cyan ulink">{EMAIL}</a>;

const blocks: Block[] = [
  {
    h: "1. Quem somos",
    p: [
      `${BRAND} é uma empresa de tecnologia que cria sites, sistemas e agentes de inteligência artificial para outras empresas.`,
    ],
  },
  {
    h: "2. Em que papel tratamos seus dados",
    li: [
      "Controladora: quando você visita nosso site, fala conosco ou contrata nossos serviços, a Opus Nex decide como seus dados são usados.",
      "Operadora: quando nossos agentes atendem os clientes de uma empresa que nos contratou (por exemplo, uma barbearia que usa nosso atendente no WhatsApp), quem decide sobre esses dados é a empresa contratante. A Opus Nex trata os dados apenas para prestar o serviço, conforme as instruções dela. Pedidos sobre esses dados podem ser feitos à empresa com quem você conversou ou a nós, e nós os encaminharemos.",
    ],
  },
  {
    h: "3. Dados que coletamos",
    li: [
      "Contato e cadastro: nome, telefone, e-mail, empresa, segmento, cargo e faixa de faturamento informados no formulário ou na conversa.",
      "Conversas pelo WhatsApp: número de telefone, nome de perfil, conteúdo das mensagens (texto, áudio, imagens e documentos), data e hora, e informações de agendamento, como serviço, data e profissional escolhidos.",
      "Dados das empresas clientes: informações do negócio usadas para configurar os agentes (serviços, preços, horários, políticas) e dados de acesso às contas conectadas, como a conta do WhatsApp Business.",
      "Dados técnicos: endereço IP, tipo de navegador, páginas acessadas e registros de uso dos nossos sistemas, para segurança e funcionamento.",
    ],
  },
  {
    h: "4. Para que usamos os dados",
    li: [
      "Responder mensagens, tirar dúvidas e fazer, remarcar ou cancelar agendamentos em nome da empresa contratante.",
      "Enviar confirmações e lembretes de agendamento que você pediu ou autorizou.",
      "Transferir a conversa para uma pessoa da equipe quando necessário.",
      "Medir a qualidade do atendimento e gerar relatórios para a empresa contratante.",
      "Prestar suporte, cobrar e cumprir obrigações legais e contratuais.",
      "Proteger nossos sistemas contra fraude e uso indevido.",
    ],
    after: ["Não vendemos dados pessoais. Não usamos o conteúdo das conversas para treinar modelos de inteligência artificial."],
  },
  {
    h: "5. Bases legais",
    p: [
      "Tratamos dados com base na execução de contrato, no cumprimento de obrigação legal, no legítimo interesse (por exemplo, segurança e melhoria do serviço) e, quando exigido, no seu consentimento, como para receber mensagens iniciadas pela empresa.",
    ],
  },
  {
    h: "6. Uso de inteligência artificial",
    p: [
      "As respostas automáticas são geradas por um modelo de inteligência artificial, configurado apenas com as informações do negócio da empresa contratante. O assistente pode errar. Você pode pedir a qualquer momento para falar com uma pessoa, e ele transferirá a conversa.",
    ],
  },
  {
    h: "7. Com quem compartilhamos",
    p: ["Compartilhamos dados apenas com fornecedores necessários para prestar o serviço, sob obrigações de confidencialidade e segurança:"],
    li: [
      "Meta Platforms (WhatsApp Business Platform): transmissão das mensagens.",
      "Anthropic: processamento das mensagens pelo modelo de inteligência artificial que gera as respostas.",
      "Provedores de hospedagem e banco de dados, como Render e Vercel: armazenamento e execução dos nossos sistemas.",
      "A empresa contratante, que recebe as conversas e os agendamentos dos clientes dela.",
      "Autoridades públicas, quando houver obrigação legal ou ordem judicial.",
    ],
  },
  {
    h: "8. Transferência internacional",
    p: [
      "Alguns desses fornecedores processam dados fora do Brasil, principalmente nos Estados Unidos. Essas transferências ocorrem nas hipóteses permitidas pela LGPD, com cláusulas contratuais e medidas de segurança adequadas.",
    ],
  },
  {
    h: "9. Por quanto tempo guardamos",
    p: [
      "Guardamos as conversas e os dados de agendamento enquanto o contrato com a empresa contratante estiver ativo, ou pelo prazo definido por ela, e por até 12 meses depois do fim do contrato, salvo quando a lei exigir prazo maior. Depois disso, os dados são excluídos ou anonimizados.",
    ],
  },
  {
    h: "10. Seus direitos",
    p: [
      "Pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode pedir: confirmação de que tratamos seus dados, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários, portabilidade, informação sobre compartilhamento, revogação do consentimento e eliminação dos dados tratados com base nele. Responderemos em até 15 dias.",
      "Para parar de receber mensagens pelo WhatsApp, responda “PARAR” na conversa ou peça à empresa contratante.",
    ],
  },
  {
    id: "exclusao-de-dados",
    h: "11. Como pedir a exclusão dos seus dados",
    p: [
      "Envie um e-mail com o assunto “Exclusão de dados” e o número de telefone usado nas conversas. Confirmaremos sua identidade e excluiremos os dados em até 15 dias, exceto os que precisarmos guardar por obrigação legal. Enviaremos a confirmação quando a exclusão for concluída.",
    ],
  },
  {
    h: "12. Segurança",
    p: [
      "Usamos conexão criptografada (HTTPS), criptografia de credenciais de acesso, separação dos dados de cada empresa cliente e acesso restrito à equipe. Nenhum sistema é totalmente imune a incidentes; se houver um incidente que possa trazer risco relevante, comunicaremos os afetados e a Autoridade Nacional de Proteção de Dados (ANPD), conforme a lei.",
    ],
  },
  {
    h: "13. Cookies",
    p: ["O site usa um cookie para lembrar o idioma escolhido e pode usar cookies de medição de audiência. Você pode bloqueá-los nas configurações do navegador."],
  },
  {
    h: "14. Alterações",
    p: ["Podemos atualizar esta política. A data da última atualização fica no topo da página. Mudanças relevantes serão comunicadas às empresas clientes."],
  },
];

export default async function Privacidade({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const en = lang === "en";
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#06070c] text-pure">
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div className="absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-cyan opacity-[.16] blur-[140px]" />
        <div className="absolute inset-0 opacity-[.14]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)", backgroundSize: "64px 64px", maskImage: "radial-gradient(ellipse at 50% 0%, #000 15%, transparent 70%)" }} />
      </div>

      <header className="fixed inset-x-0 top-5 z-50 flex justify-center px-4">
        <nav className="flex items-center gap-4 rounded-full border border-white/10 bg-[#0b0d12]/60 py-2 pl-5 pr-5 backdrop-blur-xl">
          <a href={`/${lang}`} className="text-[13px] text-pure/70 transition-colors hover:text-pure">← {en ? "Back" : "Voltar"}</a>
          <span className="text-[12px] font-semibold tracking-[.2em]">OPUS<span className="text-cyan">.</span>NEX</span>
        </nav>
      </header>

      <main className="relative mx-auto max-w-[760px] px-6 pb-24 pt-36">
        <p className="mono chip text-[11px] uppercase tracking-[.22em] text-pure/80"><span className="dot-cyan" />LGPD</p>
        <h1 className="head mt-6 text-[clamp(36px,5vw,64px)] leading-[1.02]"><span className="grad">{en ? "Privacy Policy" : "Política de Privacidade"}</span></h1>
        <p className="mono mt-4 text-[12px] uppercase tracking-[.16em] text-tech">{en ? "Last updated" : "Última atualização"}: {UPDATED}</p>
        {en && <p className="mt-6 text-[15px] text-tech">This policy is published in Portuguese, the language of our operations in Brazil.</p>}

        <p className="mt-8 text-[16px] leading-relaxed text-pure/80">
          Esta política explica como a {BRAND} trata dados pessoais no site e nos agentes de inteligência artificial que oferecemos às empresas clientes, incluindo atendimento pelo WhatsApp. Ela segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).
        </p>

        {blocks.map((b) => (
          <section key={b.h} id={b.id} className="mt-12 scroll-mt-28">
            <h2 className="head text-[22px] text-pure">{b.h}</h2>
            {b.p?.map((t) => <p key={t} className="mt-3 text-[16px] leading-relaxed text-pure/75">{t}</p>)}
            {b.li && (
              <ul className="mt-4 space-y-2.5">
                {b.li.map((t) => (
                  <li key={t} className="flex gap-3 text-[16px] leading-relaxed text-pure/75"><span className="mt-[.7em] h-1 w-1 shrink-0 rounded-full bg-cyan" />{t}</li>
                ))}
              </ul>
            )}
            {b.after?.map((t) => <p key={t} className="mt-4 text-[16px] leading-relaxed text-pure/75">{t}</p>)}
            {(b.id === "exclusao-de-dados" || b.h.startsWith("10")) && <p className="mt-3 text-[16px] text-pure/75">E-mail: {mail}</p>}
          </section>
        ))}

        <section className="glass mt-14 rounded-2xl p-6">
          <h2 className="head text-[20px]">Contato</h2>
          <ul className="mt-3 space-y-1.5 text-[15px] text-pure/75">
            <li>E-mail: {mail}</li>
            {PHONES.map((n) => (
              <li key={n}>WhatsApp: <a href={`https://wa.me/${n}`} target="_blank" rel="noopener" className="text-cyan ulink">{fmtPhone(n)}</a></li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
