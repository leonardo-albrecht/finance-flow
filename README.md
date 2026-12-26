# FinanceFlow

Personal finance app for Android and iOS, built with React Native and Expo.

> **Status:** in development. The project foundation is in place; the features below are planned.

## Planned features

- Email and password authentication
- Accounts and categories
- Income and expense tracking
- Monthly summary and filters
- Budgets per category

Screenshots will be added once the screens exist.

## Tech stack

In use: React Native, Expo SDK 58, Expo Router, TypeScript (strict), Jest, React Native Testing
Library, ESLint, Prettier and GitHub Actions.

Planned: Supabase, TanStack Query, Zustand, React Hook Form and Zod.

## Getting started

Requirements: Node.js 22 and a device with Expo Go (SDK 58) or an emulator.

```bash
git clone https://github.com/leonardo-albrecht/finance-flow.git
cd finance-flow
npm ci
npm start
```

No environment variables are needed yet.

## Architecture

```text
src/
  app/          Expo Router routes (screen composition only)
  __tests__/    app-level tests
```

Feature modules (`src/features/<name>`), shared UI (`src/components/ui`) and database migrations
(`supabase/`) are added as each stage needs them. The app will talk to Supabase directly, with
authorization enforced in the database through Row Level Security.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
```

## License

[MIT](LICENSE)
