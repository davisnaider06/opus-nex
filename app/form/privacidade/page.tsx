export const metadata = { title: "Opus Nex | Política de Privacidade" };

// Texto base de privacidade (LGPD). Revisar com os dados oficiais da empresa antes de publicar.
export default function Privacidade() {
  return (
    <main className="mx-auto max-w-[720px] px-5 py-14 text-[16px] leading-relaxed text-[#3b4250] sm:px-8">
      <a href="/form" className="text-[15px] underline underline-offset-4">Voltar ao formulário</a>
      <h1 className="mt-6 text-[32px] font-semibold tracking-[-0.02em] text-[#0b0d12]">Política de Privacidade e Termo de Consentimento</h1>
      <p className="mt-6">Ao enviar o formulário de agendamento, você autoriza a Opus Nex a usar os dados informados (nome, WhatsApp, e-mail, empresa, segmento, cargo e faixa de faturamento) para entrar em contato, preparar e realizar a apresentação solicitada.</p>
      <h2 className="mt-8 text-[20px] font-semibold text-[#0b0d12]">Como usamos os seus dados</h2>
      <p className="mt-3">Os dados servem apenas para o contato comercial sobre a apresentação e propostas relacionadas. Não vendemos nem compartilhamos as suas informações com terceiros para fins de marketing.</p>
      <h2 className="mt-8 text-[20px] font-semibold text-[#0b0d12]">Seus direitos</h2>
      <p className="mt-3">Conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir a qualquer momento o acesso, a correção ou a exclusão dos seus dados, e revogar este consentimento, falando com a gente pelo WhatsApp do site.</p>
    </main>
  );
}
