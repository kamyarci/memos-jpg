# Testes

| Comando         | O que testa                                                  | Precisa de |
| --------------- | ------------------------------------------------------------ | ---------- |
| `yarn test`     | Regras, banco em memória e Worker, com serviços simulados    | Nada       |
| `yarn test:e2e` | O site inteiro no navegador, do login à exclusão de uma foto | Docker     |

## Testes de ponta a ponta

### Como rodar

1. Abra o Docker Desktop e espere ele ficar pronto.
2. Na primeira vez, baixe o navegador de teste: `npx playwright install --only-shell chromium`.
3. Rode `yarn test:e2e`. A primeira execução demora mais, porque baixa cerca de 3,4 GB de imagens do Supabase. Elas ficam guardadas no Docker para as próximas vezes.

Para rodar só um arquivo: `yarn test:e2e access`.

Rodar `npx playwright test` direto é recusado, para nunca usar o `.env.local` por engano.

### Ambiente

O comando `tests/e2e/run.mjs` cria tudo, roda os testes e apaga tudo no final, mesmo se algum falhar:

- **Supabase local**, em contêineres, com as migrations do projeto. A configuração fica em `supabase/config.jsonc`.
- **Armazenamento local**, que imita o R2. O Worker das fotografias roda junto, com o código e a configuração reais.
- **Build do site** nas portas `3210`, `8799` e `55321`. O servidor de desenvolvimento não é afetado.

As fotografias são imagens de uma cor só, e as contas são criadas na hora com senhas aleatórias.

### Proteção dos dados reais

- Os valores de teste substituem todas as variáveis do `.env.local`. Se `.env.example` ganhar uma variável nova sem valor de teste, o comando para.
- As variáveis de Supabase, Cloudflare e AWS do computador não são repassadas.
- O comando só aceita um Supabase em `127.0.0.1`.
- Nenhum comando faz login ou publica na Cloudflare, na Vercel ou no Supabase.

`R2_ENDPOINT` existe só para estes testes. Nunca defina essa variável em produção.

### Depois de rodar

O build anterior em `.next` é apagado, porque aponta para o ambiente de teste. Rode `yarn build` antes de `yarn start`.

Se o computador desligar no meio, apague o que sobrou com `npx supabase@3.7.0 stop --no-backup --project-id memos-jpg-e2e`.

Quando um teste falha, a captura de tela e o passo a passo ficam em `test-results`.

### O que não é testado

O armazenamento local confere se o pedido está assinado, mas não valida a assinatura nem o tamanho autorizado. Isso só o R2 real faz.

## GitHub Actions

O arquivo `.github/workflows/ci.yml` roda formatação, lint, tipos e todos os testes em pull requests e na `main`. Ele não usa nenhuma senha.

Para economizar minutos:

- Mudanças só em arquivos `.md` não rodam.
- Um envio novo cancela a execução anterior da mesma branch.
- Tudo roda em uma máquina só, e os testes rápidos vêm antes dos demorados.
- A execução para em 20 minutos.
- Os arquivos de falha são apagados em 3 dias.
