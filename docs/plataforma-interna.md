# Plataforma interna (/interno)

Área da equipe da Opus: cadastro de clientes fechados e calculadora de margem. Fora do menu, do sitemap e do `/pt` `/en`.

## Como está montada

- **Tela e API:** rotas do próprio Next (Server Components + Server Actions) na Vercel. Sem serviço novo.
- **Banco:** Postgres no Neon, separado do banco do agente. Tabelas em `db/migrations/` (`usuario`, `sessao`, `cliente`).
- **Ficha da secretária do WhatsApp:** mora no opus-agents. O formulário guarda um rascunho em `cliente.ficha` e, em "Salvar e publicar", grava pela API `PUT /admin/fichas/:slug` do agente (contrato em `docs/ficha.md` do opus-agents). Quem valida a ficha é o agente; os erros voltam campo a campo para a tela.
- **Login:** usuário e senha por pessoa, senha com scrypt (`node:crypto`), sessão no banco (cookie guarda um token aleatório; o banco guarda só o hash). 5 senhas erradas travam o usuário por 15 min.

O repositório é público: nenhum segredo no código.

## Variáveis na Vercel

| Variável | O que é |
| --- | --- |
| `DATABASE_URL` | URL **pooled** do banco da plataforma no Neon (`...-pooler...`) |
| `AGENTS_API_URL` | `https://opus-agents.onrender.com` |
| `AGENTS_ADMIN_TOKEN` | o mesmo `ADMIN_TOKEN` do serviço no Render |

`INTERNO_SENHA` deixou de ser usada e pode ser apagada depois do deploy.

## Primeira vez (no seu computador)

```bash
export DATABASE_URL='postgres://...'   # mesma URL da Vercel
npm run db:migrar                      # cria as tabelas
npm run usuario -- davi "Davi"         # pede a senha (mín. 10 caracteres)
npm run usuario -- olavo "Olavo"
```

`npm run usuario` também troca a senha de quem já existe e derruba as sessões abertas dele.

## Cliente gravado aqui não vai em SEED_TENANTS

Se o slug estiver em `SEED_TENANTS` no Render, o próximo deploy do agente sobrescreve a ficha com o arquivo `tenants/<slug>.json`.
