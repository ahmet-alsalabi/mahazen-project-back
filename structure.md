### 3.3 Backend Structure (CoreHub)

├── prisma/
│   ├── migrations/
│   │   ├── 20260123225020_init/
│   │   │   └── migration.sql
│   │   ├── 20260415231049_edit_on_item/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   ├── schema.prisma
│   └── seed-items.ts
├── src/
│   ├── common/
│   │   ├── filter/
│   │   │   ├── index.ts
│   │   │   └── prisma-exception.filter.ts
│   │   └── index.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   │   ├── auth.dto.ts
│   │   │   │   └── index.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   └── auth.service.ts
│   │   ├── customers/
│   │   │   ├── dto/
│   │   │   │   ├── create-customer.dto.ts
│   │   │   │   └── update-customer.dto.ts
│   │   │   ├── customers.controller.ts
│   │   │   ├── customers.module.ts
│   │   │   └── customers.service.ts
│   │   ├── departments/
│   │   │   ├── departments.controller.ts
│   │   │   ├── departments.module.ts
│   │   │   └── departments.service.ts
│   │   ├── items/
│   │   │   ├── dto/
│   │   │   │   ├── create-item.dto.ts
│   │   │   │   ├── index.ts
│   │   │   │   └── update-item.dto.ts
│   │   │   ├── items.controller.ts
│   │   │   ├── items.module.ts
│   │   │   └── items.service.ts
│   │   ├── reports/
│   │   │   ├── dto/
│   │   │   │   └── inventory-report.dto.ts
│   │   │   ├── reports.controller.ts
│   │   │   ├── reports.module.ts
│   │   │   └── reports.service.ts
│   │   └── transactions/
│   │       ├── dto/
│   │       │   ├── create-transaction.dto.ts
│   │       │   └── update-transaction.dto.ts
│   │       ├── transactions.controller.ts
│   │       ├── transactions.module.ts
│   │       └── transactions.service.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── app.controller.spec.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.mjs
├── nest-cli.json
├── package-lock.json
├── package.json
├── prisma.config.ts
├── README.md
├── tsconfig.build.json
└── tsconfig.json
