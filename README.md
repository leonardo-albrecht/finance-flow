# FinanceFlow

Personal finance app for Android and iOS, built with React Native and Expo.

> **Status:** in development. Authentication, accounts, categories, transactions, the monthly summary and budgets are in place.

## Features

- Email and password authentication (implemented)
- Accounts and categories (implemented)
- Income and expense tracking (implemented)
- Monthly summary and filters (implemented)
- Budgets per category (implemented)

## Screenshots

Taken on an Android phone, with sample data. The app's interface is in Portuguese.

| Summary                                                                                                                            | Transactions                                                                                          | Budgets                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/summary.png" width="260" alt="Monthly summary with balance, income, expenses and spending by category"> | <img src="docs/screenshots/transactions.png" width="260" alt="Transaction list with a filter button"> | <img src="docs/screenshots/budgets.png" width="260" alt="Budget shown as exceeded, in words and with a red bar"> |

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
    (app)/        accounts, categories, transaction and budget forms
  features/       auth, accounts, categories, transactions, dashboard and budgets: api, hooks, components and schemas
  lib/            Supabase client, encrypted session storage, env validation
  components/ui/  shared accessible components
  theme/          colors, spacing, typography
  __tests__/      navigation tests
supabase/
  migrations/     schema, Row Level Security and triggers
  tests/          pgTAP tests
```

- Routes only compose screens; logic lives in `src/features/<name>`, which expose an `index.ts`.
- There is no custom backend: the app talks to Supabase, and Row Level Security does authorization.
- Server data is cached by TanStack Query; Zustand holds only the selected month and filters. Both
  are cleared on sign out.
- Monthly totals and balances are computed in the database by `SECURITY INVOKER` functions.
- The transaction list uses keyset pagination, so new rows do not shift pages.

## Accessibility

Controls have roles and labels, touch targets are at least 48 points, errors are announced, and
meaning never depends on color alone. Theme and category colors are tested against WCAG AA contrast.
It has not yet been checked with TalkBack or VoiceOver on a device.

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
