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
| `src/types`        | Contratos TypeScript                     |

As migrations ficam em `supabase/migrations`.
