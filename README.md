# memos-jpg

## Desenvolvimento

```bash
yarn install
yarn dev
```

Abra [http://localhost:3000](http://localhost:3000). A página inicial fica em `src/app/(public)/page.tsx`.

## Scripts

- `yarn dev`: servidor de desenvolvimento
- `yarn build`: build de produção
- `yarn start`: serve o build de produção
- `yarn lint`: ESLint
- `yarn test`: testes rápidos
- `yarn test:e2e`: testes no navegador, com Docker
- `yarn typecheck`: tipos do TypeScript

## Arquitetura

| Pasta              | Responsabilidade                         |
| ------------------ | ---------------------------------------- |
| `src/app`          | Páginas, layouts e endpoints             |
| `src/components`   | Interface e interação                    |
| `src/actions`      | Receber operações e verificar permissões |
| `src/services`     | Regras de negócio                        |
| `src/repositories` | Consultas e persistência no banco        |
| `src/schemas`      | Validação dos dados                      |
| `src/lib`          | Integração com serviços externos         |
| `src/hooks`        | Comportamento reutilizado na interface   |
| `src/data`         | Constantes e regras compartilhadas       |
| `src/types`        | Contratos TypeScript, por domínio        |
| `workers/photos`   | Worker que entrega as fotografias        |

Componentes não declaram `interface` nem `type`: os tipos ficam em `src/types`, e o ESLint recusa o contrário. Importações só de tipo usam `import type`.

As migrations ficam em `supabase/migrations`.

O fluxo de upload está descrito em [docs/photo-uploads.md](docs/photo-uploads.md), o Worker das fotografias em [docs/photos-worker.md](docs/photos-worker.md), os testes em [docs/tests.md](docs/tests.md), e as variáveis de ambiente em `.env.example`.
