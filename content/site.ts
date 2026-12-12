// Todo o texto do site. Campos [ENTRE COLCHETES] ainda são placeholders.
export const BRAND = "Opus Nex";
// WHATSAPP é o número usado nos botões e no formulário; PHONES aparece no rodapé e na política
export const WHATSAPP = "5512991015266";
export const PHONES = ["5512991015266", "5512982700051"];
export const EMAIL = "opus.nexx@gmail.com";
export const INSTAGRAM = "https://instagram.com/opusnex.ai";
export const INSTAGRAM_HANDLE = "@opusnex.ai";
export const LINKEDIN = "https://linkedin.com/"; // [LINKEDIN DA OPUS NEX] (fora do rodapé até existir)
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://opusnex.com.br";

// 5512991015266 -> (12) 99101-5266
export const fmtPhone = (n: string) => `(${n.slice(2, 4)}) ${n.slice(4, 9)}-${n.slice(9)}`;

export type Lang = "pt" | "en";
export const langs: Lang[] = ["pt", "en"];

// cores de cada card (gradientes iridescentes gerados em CSS enquanto não há imagem do projeto)
export type Work = { name: string; kind: string; year: string; tags: string[]; hues: [string, string, string]; url: string };

const works = (pt: boolean): Work[] => [
  { name: "INSERT", kind: pt ? "Site para produtora com IA" : "Website for an AI studio", year: "2026", tags: ["Next.js", "GSAP", pt ? "Vídeo" : "Video"], hues: ["#2b7bff", "#00e1ff", "#0a0f3d"], url: "https://insertfilm.com" },
  { name: "Tarsis Santana", kind: pt ? "Portfólio imersivo de filmmaker" : "Immersive filmmaker portfolio", year: "2026", tags: ["WebGL", "Scroll", "i18n"], hues: ["#ff8a3d", "#ffd36e", "#3b1206"], url: "https://tarsisstana.com" },
  { name: "iBarber", kind: pt ? "SaaS de agendamento" : "Booking SaaS", year: "2026", tags: ["SaaS", "PWA", pt ? "Pagamentos" : "Payments"], hues: ["#ff3d7f", "#ffb0d0", "#2a0614"], url: "https://evolutech-three.vercel.app/" },
  { name: "RevOps", kind: pt ? "CRM e PDV" : "CRM and POS", year: "2026", tags: ["CRM", "PDV", "Fastify"], hues: ["#7a5cff", "#c9b8ff", "#120a33"], url: pt ? "/pt/revops" : "/en/revops" },
  { name: "Atlas Hub", kind: pt ? "Plataforma de gestão" : "Management platform", year: "2026", tags: ["Dashboard", "Clerk", "Postgres"], hues: ["#c04dff", "#ff8af0", "#1c0533"], url: "https://atlas-ten-smoky.vercel.app/" },
];

const pt = {
  meta: {
    title: `${BRAND} | AI Agency. Experiências digitais inteligentes`,
    description: "Opus Nex é uma AI Agency. Criamos sites imersivos, SaaS e agentes de IA sob medida para negócios de qualquer nicho.",
  },
  nav: { work: "Trabalhos", lab: "Lab", about: "Sobre", contact: "Contato", cta: "Vamos conversar" },
  intro: { hint: "role para entrar" },
  hero: {
    title: ["Intelligent", "Digital", "Experiences"],
    sub: "Somos a Opus Nex, uma AI Agency. Unimos design, código e inteligência artificial para criar sites, sistemas e agentes que fazem o seu negócio crescer.",
    scroll: "role para explorar",
  },
  work: {
    title: "Veja os últimos trabalhos",
    list: "Projetos",
    view: "Ver projeto",
    items: works(true),
  },
  lab: {
    tag: "Opus Nex Lab",
    title: ["Onde testamos", "o que vem depois."],
    body: "Agentes autônomos, interfaces que respondem à voz, automações que aprendem com o uso. Os experimentos do lab viram produto para os nossos clientes.",
    items: ["Agentes autônomos", "IA generativa", "Interfaces vivas", "Automação"],
  },
  final: {
    title: ["Vamos criar", "algo inteligente?"],
    sub: "Conta o que você precisa. A gente responde rápido, com um plano.",
    cta: "Falar no WhatsApp",
    cta2: "Mandar e-mail",
    msg: `Olá! Vim pelo site da ${BRAND} e quero tirar um projeto do papel.`,
    slogan: "Intelligence. Creation. Evolution.",
    rights: "Todos os direitos reservados.",
  },
};

type Dict = typeof pt;

const en: Dict = {
  meta: {
    title: `${BRAND} | AI Agency. Technology that redefines interaction`,
    description: "Opus Nex is an AI Agency. We build immersive websites, SaaS and custom AI agents for businesses in any niche.",
  },
  nav: { work: "Work", lab: "Lab", about: "About", contact: "Contact", cta: "Let's talk" },
  intro: { hint: "scroll to enter" },
  hero: {
    title: ["Intelligent", "Digital", "Experiences"],
    sub: "We are Opus Nex, an AI Agency. We combine design, code and artificial intelligence to build websites, systems and agents that grow your business.",
    scroll: "scroll to explore",
  },
  work: {
    title: "See the latest work",
    list: "Projects",
    view: "View project",
    items: works(false),
  },
  lab: {
    tag: "Opus Nex Lab",
    title: ["Where we test", "what comes next."],
    body: "Autonomous agents, voice-driven interfaces, automations that learn from use. Lab experiments become products for our clients.",
    items: ["Autonomous agents", "Generative AI", "Living interfaces", "Automation"],
  },
  final: {
    title: ["Let's build", "something intelligent?"],
    sub: "Tell us what you need. We reply fast, with a plan.",
    cta: "Message on WhatsApp",
    cta2: "Send an email",
    msg: `Hi! I found ${BRAND}'s website and I want to start a project.`,
    slogan: "Intelligence. Creation. Evolution.",
    rights: "All rights reserved.",
  },
};

export const text: Record<Lang, Dict> = { pt, en };
export type Text = Dict;
