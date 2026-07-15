# Valet — Parking Partners

A valet parking management app. Valets receive vehicles, track them through
`RECEIVED → PARKED → REQUESTED → READY → CLOSED`, and multiple devices at the
same location stay in sync in realtime via Supabase.

See `CLAUDE.md` for the full product spec and conventions.

## Tech stack

- Expo (React Native) + TypeScript, Expo Router (file-based routing, `src/app`)
- Supabase (Postgres, Auth, Realtime, Storage)
- TanStack React Query for server state
- Zod for form validation
- EAS Build/Submit for TestFlight → App Store distribution

## Project structure

```
src/
  app/            Screens (Expo Router)
    (auth)/       Sign-in
    (app)/        Authenticated app: tabs, ticket detail, menu screens
  components/     Shared UI components
  hooks/          useAuth, useTickets, useLocations, realtime subscriptions
  lib/            Supabase client, queries, transitionTicket, validation
  constants/      Theme tokens, vehicle dropdown options
supabase/
  migrations/     SQL schema (locations, profiles, tickets, RLS, storage)
```

## 1. Prerequisites

- Node.js 20+
- An Expo account (for EAS Build later)
- A free [Supabase](https://supabase.com) project
- Xcode (for iOS Simulator) or the Expo Go app on your phone

## 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com/dashboard).
2. Open the SQL editor and run `supabase/migrations/0001_init.sql`. This creates:
   - `locations`, `profiles`, `tickets` tables with the `ticket_status` enum
   - RLS policies allowing any signed-in valet to read/write (tightened later)
   - Realtime enabled on `tickets`
   - A public `ticket-photos` storage bucket
   - A trigger that auto-creates a `profiles` row when a user signs up
3. Add at least one location so valets have somewhere to be assigned:
   ```sql
   insert into public.locations (name) values ('Main Street Garage');
   ```
4. Create your first valet user: **Authentication → Users → Add user** in the
   Supabase dashboard (email + password). A matching `profiles` row is created
   automatically by the trigger.
5. Assign that profile to a location:
   ```sql
   update public.profiles
   set location_id = (select id from public.locations limit 1),
       role = 'manager'
   where id = '<the user id from step 4>';
   ```

## 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in `SUPABASE_URL` and `SUPABASE_ANON_KEY` from **Project Settings → API**
in the Supabase dashboard. `.env` is git-ignored — never commit real keys.

## 4. Install and run

```bash
npm install
npm start
```

Then press `i` for iOS Simulator, `a` for Android, or scan the QR code with
Expo Go. Sign in with the user you created in step 2.

## 5. Building for TestFlight / App Store

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform ios     # internal test build
eas build --profile production --platform ios  # store-ready build
eas submit --platform ios
```

Set `SUPABASE_URL` / `SUPABASE_ANON_KEY` as EAS environment variables
(`eas env:create`) so production builds pick up the right project.

## Conventions

- All ticket status changes go through `transitionTicket()` in `src/lib/tickets.ts`
  — never update `status` directly. This is the seam where SMS (Twilio) hooks
  will attach later.
- Realtime updates are scoped per `location_id` via `useRealtimeTickets`.
- Payments, SMS, the guest-facing page, printing, and reporting dashboards are
  intentionally out of scope for this phase (see `CLAUDE.md`).
