-- Plataforma interna da Opus: usuarios, sessoes e clientes fechados.
-- A ficha do agente de WhatsApp continua morando no opus-agents; aqui fica o rascunho
-- (cliente.ficha) e quando ela foi publicada la.

CREATE TABLE usuario (
  id            serial PRIMARY KEY,
  login         text NOT NULL UNIQUE CHECK (login ~ '^[a-z0-9._-]+$'),
  nome          text NOT NULL,
  senha_hash    text NOT NULL,
  ativo         boolean NOT NULL DEFAULT true,
  falhas        int NOT NULL DEFAULT 0,          -- tentativas erradas seguidas
  bloqueado_ate timestamptz,                     -- trava por 15 min apos 5 erros
  criado_em     timestamptz NOT NULL DEFAULT now()
);

-- So o hash do token fica no banco: quem ler o banco nao consegue se passar por ninguem.
CREATE TABLE sessao (
  token_hash text PRIMARY KEY,
  usuario_id int NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  expira_em  timestamptz NOT NULL,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessao_usuario ON sessao (usuario_id);

CREATE TABLE cliente (
  id                   serial PRIMARY KEY,
  slug                 text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  nome                 text NOT NULL,
  nicho                text NOT NULL DEFAULT '',
  responsavel_nome     text NOT NULL,
  responsavel_whatsapp text NOT NULL CHECK (responsavel_whatsapp ~ '^[0-9]{12,13}$'),
  responsavel_email    text NOT NULL DEFAULT '',
  documento            text NOT NULL DEFAULT '',  -- CPF ou CNPJ, so digitos
  produtos             text[] NOT NULL DEFAULT '{}',
  setup_centavos       int CHECK (setup_centavos >= 0),
  mensal_centavos      int CHECK (mensal_centavos >= 0),
  dia_vencimento       int CHECK (dia_vencimento BETWEEN 1 AND 28),
  fechado_em           date NOT NULL DEFAULT current_date,
  status               text NOT NULL DEFAULT 'fechado'
                       CHECK (status IN ('fechado', 'implantando', 'no_ar', 'pausado', 'cancelado')),
  observacoes          text NOT NULL DEFAULT '',
  ficha                jsonb,                      -- rascunho da ficha do agente (formato do opus-agents)
  ficha_publicada_em   timestamptz,
  criado_por           int NOT NULL REFERENCES usuario(id),
  atualizado_por       int NOT NULL REFERENCES usuario(id),
  criado_em            timestamptz NOT NULL DEFAULT now(),
  atualizado_em        timestamptz NOT NULL DEFAULT now()
);
