# Wayfarer — reservation management

A full stack reservation app for cultural sites, built with React, Express, MongoDB, and Socket.IO. Visitors can register, browse sessions, book up to ten tickets, and cancel their own reservations. Administrators get a live capacity dashboard.

## Run with Docker

Requirements: Docker Desktop with Compose enabled.

```sh
docker compose up --build
```

Open the frontend at <http://localhost:5173>. The API is at <http://localhost:5000/api/health>. Compose starts MongoDB as a single node replica set, waits for it to become healthy, then starts the API and React app. The API seeds three cultural sites and a week of sessions when the database is empty.

Default local administrator: `admin@example.com` / `AdminPass123!`. Override `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` in the environment before starting Compose. The defaults are for local assessment use only. The database volume persists across restarts; `docker compose down -v` removes it and its reservations.

## Run locally

1. Start MongoDB as a replica set. For example, use the `mongo` service from `docker-compose.yml`.
2. In `backend`, create a `.env` file with `MONGODB_URI=mongodb://localhost:27017/reservations?replicaSet=rs0`, a long random `JWT_SECRET`, `CLIENT_ORIGIN=http://localhost:5173`, and optionally `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
3. Run `npm ci` and `npm run dev` in `backend`.
4. Run `npm ci` and `npm run dev` in `frontend`.

The seed can be run again with `npm run seed` from `backend`. It only creates the sample sites and slots when the sites collection is empty and creates the admin account when that email does not exist.

## Architecture

- **Inventory and reservations:** `TimeSlot` stores a capacity and remaining count; `Reservation` records the owner, quantity, status, and reference. An index prevents duplicate site/date/time sessions.
- **Concurrency:** booking and cancellation use MongoDB ACID transactions. Booking conditionally decrements inventory with a single `findOneAndUpdate` filter requiring `available >= quantity`, then creates the reservation in the same transaction. MongoDB's write conflict handling and transaction retry behavior serialize competing updates; the conditional predicate prevents inventory from going negative. Cancellation restores inventory and marks the reservation cancelled in one transaction. The replica set is required for transactions.
- **Live updates:** after a committed booking, cancellation, or admin slot creation, the API emits `capacity:update` over Socket.IO. The React app updates its booking choices and admin table without refreshing.
- **API separation:** public routes expose sites and the availability required to book. `/api/admin/capacity` and admin creation routes require an administrator token.

The source is split by responsibility. Backend models live in `backend/src/models`, request handlers in `controllers`, URL definitions in `routes`, inventory transactions in `services/bookingService.js`, and auth/role checks in `middleware`. The React app uses `context` for session state, `services/api.js` for HTTP requests, `socket/socket.js` for live events, reusable booking components, and separate booking, login, registration, and admin pages.

## Security remediation

1. **Race conditions / TOCTOU:** availability is not trusted from a prior read. The write predicate checks and decrements inventory atomically, and the decrement and reservation insert commit together. Cancellation is likewise transactional, preventing inventory changes without the corresponding reservation state change.
2. **IDOR:** cancellation queries for a confirmed reservation whose owner matches the authenticated user's ID. A user cannot cancel another user's reservation by changing the path ID. Administrators can cancel any reservation.
3. **JWT tampering and privilege escalation:** tokens are signed with the server-only `JWT_SECRET`, have an issuer, audience, and expiry, and are verified with the HS256 algorithm allowlist. The API loads the account from MongoDB and checks the verified role against the current account role; registration ignores any requested role. Admin routes return 403 for regular users.

Additional safeguards include password hashing with bcrypt, request validation, login/register rate limiting, Helmet security headers, a JSON body size limit, and restrictive CORS origins.

## API outline

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create a visitor account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/sites` | Public | List destinations |
| GET | `/api/capacity?date=YYYY-MM-DD` | Public | List bookable sessions |
| POST | `/api/reservations` | Signed in | Reserve 1–10 tickets |
| GET | `/api/reservations` | Signed in | List own reservations (all for admins) |
| DELETE | `/api/reservations/:id` | Owner or admin | Cancel and restore tickets |
| GET | `/api/admin/capacity` | Admin | Full capacity dashboard data |
| POST | `/api/admin/sites`, `/api/admin/slots` | Admin | Add destinations and sessions |

Send authenticated requests with `Authorization: Bearer <token>`. Socket.IO emits `capacity:update` with the updated time slot.
