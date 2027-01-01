# FinanceFlow

Personal finance app for Android and iOS, built with React Native and Expo.

> **Status:** in development. Authentication, accounts, categories, transactions and the monthly summary are in place; the other features are planned.

## Planned features

- Email and password authentication (implemented)
- Accounts and categories (implemented)
- Income and expense tracking (implemented)
- Monthly summary and filters (implemented)
- Budgets per category

Screenshots will be added once the screens exist.

## Tech stack

In use: Supabase (Postgres and Auth), TanStack Query, Zustand, React Hook Form, Zod, React Native, Expo SDK 58, Expo Router, TypeScript (strict), Jest, React Native Testing
Library, ESLint, Prettier and GitHub Actions.

## Getting started

Requirements: Node.js 22 and a device with Expo Go (SDK 58) or an emulator.

```bash
git clone https://github.com/leonardo-albrecht/finance-flow.git
cd finance-flow
npm ci
cp .env.example .env   # then fill in your Supabase URL and publishable key
npm start
```

The app needs a Supabase project with the migrations applied (`npx supabase link` and
`npx supabase db push`). For the demo setup, "Confirm email" is turned off in the dashboard; keep it
on in production.

## Architecture

```text
src/
  app/
    (auth)/       sign in, sign up
    (app)/(tabs)/ summary, transactions, budgets, settings
    (app)/        accounts, categories, new transaction
  features/       auth, accounts, categories, transactions and dashboard: api, hooks, components and schemas
  lib/            Supabase client, encrypted session storage, env validation
  components/ui/  shared accessible components
  theme/          colors, spacing, typography
  __tests__/      navigation tests
supabase/
  migrations/     schema, Row Level Security and triggers
  tests/          pgTAP tests
```

Feature modules (`src/features/<name>`) are added as each stage needs them. The app will talk to Supabase directly, with
authorization enforced in the database through Row Level Security.

## Session storage

The session is encrypted with AES-256 and stored in AsyncStorage; only the key goes to SecureStore,
which cannot hold large values. This follows Supabase's guidance for Expo.

## Database

Money is stored as integer cents. Every table has Row Level Security, and composite foreign keys
prevent a row from referencing another user's account or category.

Running the database tests locally requires Docker:

```bash
npm run db:start
npm run db:test
npm run db:lint
```

## Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
```

## License

[MIT](LICENSE)
