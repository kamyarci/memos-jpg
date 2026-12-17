# Worker das fotografias

Entrega as fotografias do bucket público por um endereço `workers.dev`, para que o bucket deixe de ficar aberto em `r2.dev`. O código fica em `workers/photos`.

**Situação:** implementado, ainda não publicado.

## Regras

- Só aceita `GET /photos/{id}.webp`. Qualquer outro endereço ou método é recusado sem ler o R2.
- Cada requisição faz no máximo uma leitura no R2 (Classe B), sem nova tentativa em caso de erro.
- O navegador guarda a fotografia por 30 dias. Isso vale também para as fotografias antigas, que não têm esse cabeçalho no R2.
- O cache do Worker fica desligado. Ele não economiza do limite diário, e uma fotografia apagada poderia continuar aparecendo.

## Limites

O plano Workers Free aceita 100 mil requisições por dia, somando todos os Workers da conta. São no máximo 3,1 milhões de leituras por mês, abaixo dos 10 milhões grátis do R2.

Ao passar do limite, as fotografias param de carregar e voltam às 21h de Brasília (meia-noite UTC). Não há cobrança.

Essa garantia depende de três condições:

- A conta continua no Workers Free.
- O `r2.dev` do bucket está desligado.
- O bucket não tem outro endereço público.

## Publicação

Os comandos usam o Wrangler sem instalar nada no projeto.

1. Confira se o plano da conta é o Workers Free.
2. Entre na conta: `npx wrangler@4 login`.
3. Confira o pacote sem publicar: `npx wrangler@4 deploy --dry-run -c workers/photos/wrangler.jsonc`.
4. Publique: `npx wrangler@4 deploy -c workers/photos/wrangler.jsonc`.
5. Abra uma fotografia pelo endereço novo.
6. Mude `NEXT_PUBLIC_PHOTOS_URL` para o endereço do Worker, sem `/photos` no final, e faça um novo deploy do site.
7. Confira a galeria, o archive e o admin.
8. Só então desligue o acesso `r2.dev` no bucket `memos-public`.

**Para voltar atrás:** ligue o `r2.dev`, restaure o endereço antigo em `NEXT_PUBLIC_PHOTOS_URL` e faça um novo deploy. O banco guarda só o caminho do arquivo, então nada muda nos registros.
