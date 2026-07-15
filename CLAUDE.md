# CLAUDE.md — Valet App

## Project Overview

A valet parking management app for iOS. Valets use it to receive vehicles, track them through their lifecycle, and mark them ready for pickup. This is a client project.

**Current phase: barebones core structure only.** We are building the skeleton of the app with the full workflow functioning locally. Payments (will eventually link via Square) and SMS notifications (Twilio, pending carrier approval) are explicitly OUT of scope right now — but the architecture should leave clean seams for both.

**Hard requirement:** this must ship to the Apple App Store eventually. All choices must be App Store–compatible from day one.

## Tech Stack

- **Framework:** Expo (React Native) with TypeScript — managed workflow
- **Navigation:** Expo Router (file-based routing)
- **Backend:** Supabase (Postgres, Auth, Realtime) — realtime sync so multiple valet devices see the same state instantly
- **State:** React Query (TanStack Query) for server state; keep client state minimal
- **Builds/Distribution:** EAS Build + EAS Submit → TestFlight → App Store
- **Styling:** React Native StyleSheet or NativeWind — pick one and stay consistent

## Core Domain Model

The entire app revolves around a vehicle ticket moving through four states:

```
RECEIVED → PARKED → REQUESTED → READY → (CLOSED)
```

### Tables (Supabase)

**locations**
- id, name, created_at

**profiles** (valets/attendants, extends Supabase auth.users)
- id, full_name, role (attendant | manager), location_id

**tickets**
- id (uuid)
- ticket_number (text, required — manual entry or barcode scan)
- status (enum: received | parked | requested | ready | closed)
- mobile_number (text, optional — future SMS hook)
- license_plate (text, optional)
- make, vehicle_type, color (text, optional — dropdown selections)
- damage_noted (boolean) + damage_notes (text)
- photo_urls (text[] — Supabase Storage)
- location_id (fk)
- received_by (fk profiles)
- received_at, parked_at, requested_at, ready_at, closed_at (timestamps — set on each transition, never overwritten; these power reporting later)

## App Structure (Screens)

Four-tab primary navigation mirroring the workflow:

1. **Receive** — ticket intake form: ticket number (required, with barcode scan button via expo-camera), mobile number, license plate, Make/Type/Color dropdowns, Add Photos, Damage toggle. "Park" button transitions ticket to PARKED.
2. **Parked** — list of parked tickets. Search + sort (newest/oldest). Tap ticket → detail view → "Request" action.
3. **Requested** — list of requested tickets. Action: "Mark Ready."
4. **Ready** — list of ready tickets. Action: "Close/Complete" (car picked up).

Plus:
- **Hamburger menu:** Search (global ticket search), Change Location, Report (stub for now), Settings, Sign out
- **Auth:** Supabase email/password sign-in; each session tied to a location
- Empty states for every list ("No Parked Cars", etc.)

## Conventions

- TypeScript strict mode; no `any`
- All status transitions go through a single `transitionTicket(id, newStatus)` function — never update `status` directly from components. This is where SMS hooks will attach later.
- Realtime: subscribe to `tickets` changes filtered by `location_id`; lists update live across devices
- Keep components small; screens in `app/`, shared components in `components/`, Supabase client and queries in `lib/`
- Use Zod to validate the intake form
- Never commit Supabase keys; use `.env` + `app.config.ts` env handling

## Out of Scope (do not build yet)

- Payments/tips (future: Square link on guest-facing page)
- SMS notifications (future: Twilio; `mobile_number` field is captured now so data is ready)
- Guest-facing web page
- Printer support, reporting dashboards, multi-role permissions

## Definition of Done (this phase)

A valet can sign in, receive a car with photos, and move it Receive → Parked → Requested → Ready → Closed, with two phones on the same location seeing changes in realtime. Runs in Expo Go and builds cleanly with EAS.
