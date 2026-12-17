# Upload de fotografias

## Fluxo

1. O navegador pede autorização em `POST /api/uploads/prepare`, com tipo e tamanho do arquivo.
2. O servidor gera um id e devolve uma URL assinada, válida por 5 minutos.
3. O navegador envia o original direto para `uploads/{id}`, no bucket privado.
4. O navegador chama `POST /api/uploads/complete` com o id e os metadados opcionais.
5. O servidor valida e otimiza a imagem, grava `photos/{id}.webp` no bucket público, cria o registro no banco e apaga o original.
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

## Falhas

| Situação                           | Resultado                                                      |
| ---------------------------------- | -------------------------------------------------------------- |
| Arquivo inválido                   | O temporário é apagado e nada é salvo                          |
| Erro ao gravar o WebP ou no banco  | O WebP é apagado e o original fica, para tentar de novo        |
| Resposta perdida ou envio repetido | A foto já criada é devolvida                                   |
| Aba fechada no meio                | O temporário fica em `uploads/` até a regra de lifecycle       |
| Banco fora do ar sem confirmação   | O WebP é mantido, e tentar de novo reaproveita o mesmo arquivo |
| Falha ao medir o armazenamento     | O admin funciona normalmente e mostra `storage unavailable`    |

## Exclusão

A ação do admin apaga primeiro o WebP e o original temporário, e por último o registro no banco. Apagar um arquivo que já não existe não é erro no R2, então, se qualquer etapa falhar, a foto continua na grade e basta tentar de novo.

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
