# Upload de fotografias

## Fluxo

1. O navegador pede autorização em `POST /api/uploads/prepare`, com tipo e tamanho do arquivo.
2. O servidor confere o espaço, reserva o tamanho do arquivo, gera um id e devolve uma URL assinada, válida por 5 minutos.
3. O navegador envia o original direto para `uploads/{id}`, no bucket privado.
4. O navegador chama `POST /api/uploads/complete` com o id e os metadados opcionais.
5. O servidor valida e otimiza a imagem, grava `photos/{id}.webp` no bucket público, cria o registro no banco, apaga o original e ajusta a reserva.
6. A galeria e o archive são revalidados, e a fotografia já aparece no site.

## Decisões

- **O cliente nunca informa uma storage key.** Ele só conhece o id, e o servidor monta o caminho a partir dele.
- **A assinatura inclui tipo e tamanho.** O R2 recusa um arquivo diferente do autorizado.
- **O conteúdo é conferido de novo no servidor.** O Sharp lê o formato real, sem confiar na extensão nem no tipo declarado.
- **Limites:** JPEG, PNG ou WebP, até 40 MB e 100 megapixels, com no mínimo 200px em cada lado.
- **Otimização:** WebP com qualidade 85 e até 2048px no maior lado, sem ampliar, sem nitidez e sem redução de ruído. A imagem é convertida para sRGB, e EXIF, GPS e perfil ICC são removidos. A qualidade fica em `src/services/image.service.ts`.
- **O id do upload vira o id da foto.** Repetir o `complete` devolve a mesma foto em vez de duplicar.
- **Cada fotografia existe em um só lugar.** O bucket privado guarda apenas uploads temporários, e o público guarda a imagem final.
- **Toda fotografia salva é pública.** Não há rascunho nem etapa de publicação.
- **O armazenamento exibido no admin** é a soma de todos os objetos dos dois buckets, incluindo temporários. O token do R2 precisa permitir listar objetos.

## Limite de 9 GB

O R2 oferece 10 GB grátis e cobra o que passar. O site recusa novos uploads antes disso, em 9 GB.

- **O que conta:** todos os arquivos dos dois buckets, incluindo temporários, mais as reservas dos uploads em andamento.
- **Quanto cada upload reserva:** o tamanho do original mais 3 MB para a imagem final. Uma imagem otimizada maior que isso é recusada.
- **Uploads simultâneos:** a função `reserve_upload` atende um pedido por vez no banco, então dois uploads não usam o mesmo espaço.
- **Fim da reserva:** ao terminar, ela passa a valer só o tamanho final e some em 5 minutos. Se o upload for abandonado, some em 6 horas.
- **Arredonda para mais:** um temporário que já chegou ao R2 conta no bucket e na reserva até o upload terminar.
- **Medição na hora:** cada pedido mede os buckets de novo, sem usar o cache do indicador do admin.
- **Sem medição, sem upload:** se o R2 não responder, o envio é recusado.

Cada upload faz 2 listagens no R2 (Classe A), mais 1 a cada 1.000 arquivos. Os limites ficam em `src/data/storage-limits.ts`.

## Falhas

| Situação                           | Resultado                                                      |
| ---------------------------------- | -------------------------------------------------------------- |
| Arquivo inválido                   | O temporário é apagado e nada é salvo                          |
| Erro ao gravar o WebP ou no banco  | O WebP é apagado e o original fica, para tentar de novo        |
| Resposta perdida ou envio repetido | A foto já criada é devolvida                                   |
| Aba fechada no meio                | O temporário fica em `uploads/` até a regra de lifecycle       |
| Banco fora do ar sem confirmação   | O WebP é mantido, e tentar de novo reaproveita o mesmo arquivo |
| Fechar a aba durante o envio       | O navegador pede confirmação antes de sair                     |
| R2 sem resposta                    | A chamada falha em até 15 s e é repetida uma vez               |
| Limite de 9 GB atingido            | O envio é recusado antes de o arquivo sair do navegador        |
| Falha ao medir o armazenamento     | O admin funciona normalmente e mostra `storage unavailable`    |

## Exclusão

A ação do admin apaga primeiro o WebP e o original temporário, e por último o registro no banco. Apagar um arquivo que já não existe não é erro no R2, então, se qualquer etapa falhar, a foto continua na grade e basta tentar de novo.

## Limites da hospedagem

O site vai rodar na Vercel Hobby, com 2 GB de memória e 1 vCPU por função, e corpo de requisição de até 4,5 MB.

- O original vai direto para o R2 e não passa pela Vercel, então o limite de 4,5 MB não afeta as fotografias.
- Uma imagem de 100 megapixels usou no máximo 438 MB e cerca de 2 s, medido localmente com um processador.
- O `complete` e a página do admin têm limite de 60 s (`maxDuration`).

## Cache e consumo

- As fotografias vão direto do R2 para o navegador, sem passar pela otimização de imagens da Vercel, porque já são WebP prontos. O `next.config.ts` só permite otimizar `/images`.
- Fotografias novas ficam 30 dias no cache do navegador. As enviadas antes dessa regra não têm esse cabeçalho.
- A home, o archive e os rolls (`/api/gallery/[roll]`) ficam em cache por 1 hora e são refeitos quando o admin envia, edita, ordena ou exclui. Uma mudança feita direto no Supabase pode levar até 1 hora para aparecer.
- As leituras do archive, do admin e das tags são feitas em blocos de 1.000 registros, o limite padrão do Supabase.

## Endereço público das imagens

As imagens usam por enquanto o endereço `r2.dev`. A Cloudflare o indica só para desenvolvimento: ele tem limite de requisições e não usa o cache da Cloudflare. Para trocar por um domínio próprio, conecte o domínio ao bucket público, mude `NEXT_PUBLIC_PHOTOS_URL` e faça um novo deploy. O banco guarda só o caminho do arquivo, então nada muda nos registros.

A alternativa sem domínio próprio é o [Worker das fotografias](photos-worker.md), já implementado e ainda não publicado.

## Administrador

O id do administrador fica em dois lugares: na variável `ADMIN_USER_ID` e na policy da tabela `photos`. Para trocar de administrador, mude os dois juntos. A policy muda com uma nova migration.

## Antes do deploy

- [ ] Origem de produção no CORS do bucket privado.
- [ ] Regra de lifecycle em `uploads/`, só no bucket privado.
- [ ] Todas as variáveis de `.env.example` na Vercel.
- [ ] Migrations aplicadas no Supabase.

## Configuração do bucket privado

CORS (troque ou acrescente a origem de produção no deploy):

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "http://localhost:3001"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3600
  }
]
```

Lifecycle: apagar objetos com o prefixo `uploads/` depois de 1 dia. A regra vale só para o bucket privado, nunca para o público.
