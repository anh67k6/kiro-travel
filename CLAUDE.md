# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project-specific instruction

- Expo SDK behavior has changed across versions. Before changing Expo or Router code, read the exact SDK 55 docs: https://docs.expo.dev/versions/v55.0.0/
- Do not add Claude or AI co-author / attribution trailers to git commit messages unless the user explicitly asks for them.

## Common commands

- Install dependencies: `npm install`
- Start Expo dev server: `npx expo start`
- Run iOS simulator: `npm run ios`
- Run Android emulator: `npm run android`
- Run web dev build: `npm run web`
- Lint: `npm run lint`
- Type-check: `npm run typecheck`
- Run all tests: `npm run test`
- Run a single test file: `npx vitest run src/lib/expenses/simplifyDebts.test.ts`
- Build a web export for route/layout smoke testing: `npx expo export --platform web`

## Important repo notes

- Expo Router root is `src/app` rather than the default `app` directory.
- `package.json` still contains `npm run reset-project`, but the referenced `scripts/reset-project.js` is not present in the repo. Do not rely on that script.
- Supabase schema and RLS live in `supabase/migrations/202605170001_init_mvp.sql`. If app errors mention missing tables or RLS policies, check whether that migration has been applied to the active Supabase project.

## High-level architecture

### App shell and routing

- The app boots through Expo Router (`expo-router/entry`) and mounts global providers in `src/app/_layout.tsx`.
- Route groups are split into:
  - `(auth)` for sign-in/sign-up
  - `(tabs)` for the main authenticated shell
  - `trip/[tripId]` for trip-scoped modules
- `src/app/index.tsx` is the entry gate. It decides between:
  - config/setup notice if Supabase env is missing
  - loading state while session restores
  - redirect to `/(tabs)/trips` when authenticated
  - redirect to `/(auth)/sign-in` otherwise

### Providers and session flow

- `src/providers/app-providers.tsx` composes:
  - `SafeAreaProvider`
  - `QueryClientProvider`
  - `SessionProvider`
- `src/features/auth/session-provider.tsx` is the global auth/session source of truth.
  - Restores the Supabase session on app start
  - Subscribes to auth state changes
  - Exposes `session`, `isLoading`, `isConfigured`, and `signOut()`
  - Calls `ensureProfile()` when a user session appears
- Route guards live in layout files:
  - `src/app/(auth)/_layout.tsx` redirects authenticated users away from auth screens
  - `src/app/(tabs)/_layout.tsx` and `src/app/trip/[tripId]/_layout.tsx` redirect guests back to sign-in

### Supabase integration

- Runtime env parsing is centralized in `src/lib/env.ts`.
- The typed Supabase client singleton is in `src/lib/supabase/client.ts`.
  - Uses AsyncStorage-backed auth persistence for React Native
- Table typing is defined in `src/types/database.ts`.
- The only migration currently in the repo is `supabase/migrations/202605170001_init_mvp.sql`, which creates:
  - `profiles`
  - `trips`
  - `trip_members`
  - `gallery_items`
  - `todos`
  - `itinerary_items`
  - `expenses`
  - `expense_participants`
- That migration also contains:
  - profile creation trigger from `auth.users`
  - automatic owner membership insertion on trip creation
  - member/owner helper functions for RLS
  - storage bucket and policies for trip gallery uploads

### Data layer pattern

- Network/data access is organized by feature under `src/features/*/api.ts`.
- Screens generally keep React Query hooks local and call thin feature APIs for reads/writes.
- Typical screen flow is:
  1. read route params
  2. `useQuery(...)` for fetches
  3. `useMutation(...)` for writes
  4. invalidate related query keys on success
- Important feature modules:
  - `src/features/auth/api.ts`
  - `src/features/trips/api.ts`
  - `src/features/todos/api.ts`
  - `src/features/itinerary/api.ts`
  - `src/features/gallery/api.ts`
  - `src/features/expenses/api.ts`

### Trip workspace structure

- `src/app/(tabs)/trips.tsx` is the main entry after login. It creates trips and lists the current user’s trips.
- `src/app/trip/[tripId]/index.tsx` is the overview hub for one trip.
- Trip submodules are split by responsibility:
  - `members.tsx` — manual member add by email
  - `gallery.tsx` — Supabase Storage-backed photo uploads and shared album
  - `todos.tsx` — shared preparation checklist with assignee selection
  - `itinerary.tsx` — shared activity timeline
  - `expenses.tsx` — expense ledger and settlements

### Expense logic

- The expense settlement algorithm is client-side in `src/lib/expenses/simplifyDebts.ts`.
- Expense UI reads raw expenses plus `expense_participants`, then computes simplified settlements in the screen layer.
- Existing tests only cover this utility at `src/lib/expenses/simplifyDebts.test.ts`.

### UI system

- Shared primitives live in `src/components/`:
  - `screen.tsx`
  - `section-card.tsx`
  - `text-field.tsx`
  - `primary-button.tsx`
- The current visual language is a light, card-based “premium travel” style inspired by `images/demo.png`.
- New user-facing screens should generally reuse the shared primitives and their `light` variants instead of reintroducing the older dark palette.
