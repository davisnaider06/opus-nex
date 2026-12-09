import type { Lang } from "./site";

// Landing page do RevOps (projeto da Opus Nex). Textos sem travessão.
const pt = {
  meta: { title: "RevOps | Sistema operacional de receita", description: "CRM, projetos, financeiro e PDV em uma só plataforma. Veja em tempo real quanto cada cliente e cada contrato deixa de lucro." },
  back: "Opus Nex",
  nav: { cta: "Pedir demonstração" },
  hero: {
    tag: "SaaS · Feito pela Opus Nex",
    title: ["O sistema operacional", "*da sua receita"],
    sub: "Venda, entrega e financeiro conectados. O RevOps mostra em tempo real se cada contrato está dando lucro ou prejuízo, sem planilha e sem achismo.",
    cta: "Pedir demonstração",
    cta2: "Ver recursos",
  },
  kpis: [
    { k: "Receita do mês", v: "R$ 48.200", d: "+12%" },
    { k: "Margem média", v: "38%", d: "+4 pts" },
    { k: "Projetos ativos", v: "14", d: "3 em risco" },
  ],
  modes: {
    tag: "Dois modos, uma plataforma",
    title: ["Serviço ou comércio,", "*o RevOps se adapta"],
    items: [
      { name: "Modo Serviços", text: "Para agências, consultorias e prestadores. Do lead ao contrato, do contrato à entrega, com a margem de cada projeto sempre à vista.", points: ["CRM em quadro kanban", "Projetos com Raio-X de orçamento", "Portal do cliente sem login"] },
      { name: "Modo Comércio", text: "Para lojas e varejo. Caixa, catálogo e estoque no mesmo lugar, conversando com o financeiro em tempo real.", points: ["PDV e controle de caixa", "Catálogo e estoque", "Vendas direto no extrato"] },
    ],
  },
  features: {
    tag: "Recursos",
    title: ["Tudo o que a operação", "*precisa enxergar"],
    items: [
      { t: "Dashboard inteligente", d: "Receitas, despesas e lucro com filtros por período e gráficos interativos." },
      { t: "CRM em kanban", d: "Acompanhe cada oportunidade do primeiro contato até o fechamento." },
      { t: "Raio-X de projetos", d: "Burn rate e margem de contribuição de cada projeto, atualizados a cada lançamento." },
      { t: "Controle financeiro", d: "Extrato completo de entradas e saídas, ligado a clientes e projetos." },
      { t: "Portal do cliente", d: "Um link público onde o cliente acompanha o status do projeto, sem precisar de login." },
      { t: "Gestão de clientes", d: "Cadastro completo com o histórico de projetos e pagamentos." },
      { t: "PDV e estoque", d: "Caixa, catálogo e estoque para quem vende produto no balcão." },
      { t: "Segurança multiempresa", d: "Dados isolados por organização, login com JWT e recuperação de senha por e-mail." },
    ],
  },
  stack: { tag: "Tecnologia", items: ["Next.js", "TypeScript", "Tailwind", "shadcn/ui", "Recharts", "Fastify", "Prisma", "PostgreSQL", "Zod", "JWT", "Resend"] },
  final: {
    title: ["Pare de descobrir o prejuízo", "*no fim do mês"],
    sub: "Mostramos o RevOps funcionando com os dados do seu tipo de negócio, em uma conversa rápida.",
    cta: "Pedir demonstração no WhatsApp",
    msg: "Olá! Vi o RevOps no site da Opus Nex e quero uma demonstração.",
    rights: "Um produto Opus Nex.",
  },
  mock: { pipeline: "Pipeline", cols: ["Lead", "Proposta", "Fechado"], chart: "Lucro por projeto" },
};

const en: typeof pt = {
  meta: { title: "RevOps | Revenue operating system", description: "CRM, projects, finance and POS in one platform. See in real time how much profit each client and each contract brings." },
  back: "Opus Nex",
  nav: { cta: "Request a demo" },
  hero: {
    tag: "SaaS · Built by Opus Nex",
    title: ["The operating system", "*for your revenue"],
    sub: "Sales, delivery and finance connected. RevOps shows in real time whether each contract is making or losing money, without spreadsheets or guesswork.",
    cta: "Request a demo",
    cta2: "See features",
  },
  kpis: [
    { k: "Monthly revenue", v: "R$ 48,200", d: "+12%" },
    { k: "Average margin", v: "38%", d: "+4 pts" },
    { k: "Active projects", v: "14", d: "3 at risk" },
  ],
  modes: {
    tag: "Two modes, one platform",
    title: ["Services or retail,", "*RevOps adapts"],
    items: [
      { name: "Services mode", text: "For agencies, consultancies and service providers. From lead to contract and from contract to delivery, with every project's margin always in sight.", points: ["Kanban CRM", "Project budget X-ray", "Client portal with no login"] },
      { name: "Retail mode", text: "For stores and retail. Checkout, catalog and stock in one place, talking to finance in real time.", points: ["POS and cash control", "Catalog and stock", "Sales straight into the ledger"] },
    ],
  },
  features: {
    tag: "Features",
    title: ["Everything your operation", "*needs to see"],
    items: [
      { t: "Smart dashboard", d: "Revenue, expenses and profit with period filters and interactive charts." },
      { t: "Kanban CRM", d: "Track every opportunity from first contact to closing." },
      { t: "Project X-ray", d: "Burn rate and contribution margin for each project, updated with every entry." },
      { t: "Financial control", d: "A full ledger of income and expenses, linked to clients and projects." },
      { t: "Client portal", d: "A public link where clients follow the project status, with no login." },
      { t: "Client management", d: "Full records with project and payment history." },
      { t: "POS and stock", d: "Checkout, catalog and stock for businesses that sell products." },
      { t: "Multi-tenant security", d: "Data isolated per organization, JWT login and password recovery by e-mail." },
    ],
  },
  stack: { tag: "Technology", items: pt.stack.items },
  final: {
    title: ["Stop finding losses", "*at the end of the month"],
    sub: "We show RevOps running with data from your type of business, in a quick call.",
    cta: "Request a demo on WhatsApp",
    msg: "Hi! I saw RevOps on the Opus Nex website and I'd like a demo.",
    rights: "An Opus Nex product.",
  },
  mock: { pipeline: "Pipeline", cols: ["Lead", "Proposal", "Won"], chart: "Profit per project" },
};

export const revops: Record<Lang, typeof pt> = { pt, en };
export type RevopsText = typeof pt;
