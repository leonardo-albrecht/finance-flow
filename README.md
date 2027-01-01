# FinanceFlow

Personal finance app for Android and iOS, built with React Native and Expo.

> **Status:** in development. Navigation and base UI are in place; the features below are planned.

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
  app/
    (auth)/       sign in, sign up
    (app)/(tabs)/ summary, transactions, budgets, settings
    (app)/        accounts, categories, new transaction
  components/ui/  shared accessible components
  theme/          colors, spacing, typography
  __tests__/      navigation tests
```

Feature modules (`src/features/<name>`) and database migrations (`supabase/`) are added as each stage needs them. The app will talk to Supabase directly, with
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
