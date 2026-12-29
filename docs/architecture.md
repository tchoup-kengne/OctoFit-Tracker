# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Use shared API helpers and route components in `octofit-tracker/frontend/src`; keep loading, empty, error, and success states accessible in each capability view.
- Logic tier decision: Keep Express route handlers thin and place validation, persistence, aggregation, and recommendation behavior in `octofit-tracker/backend/src/services/octofitService.ts`.
- Data tier decision: Define required Mongoose fields and references in `octofit-tracker/backend/src/models`, and preserve data through deterministic, idempotent seeding in `src/scripts/seed.ts`.
- Activity tracking approach: Validate body IDs before database casting, verify that both referenced user and team exist, compute positive points from activity minutes, and store `occurredAt` when creating the activity.
- Team management approach: Validate a required name and mascot, default missing members to an empty array, and persist submitted team data with valid member references.
- Leaderboard approach: Aggregate `Activity.points` by team, sort totals highest first, and assign a 1-based rank to each team.
- Workout suggestions approach: Find the user by email, infer a focus from recent activity or `fitnessGoal`, select matching workouts, return a reason that explains the match, and respond with a deliberate 4xx for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`; this validates model requirements and idempotent seeded data before logic is implemented.
- API command: `npm run test:api --prefix octofit-tracker/backend`; this validates activity and team contracts, leaderboard ordering, and personalized workout responses after data and service implementation.
- Frontend command: `npm test --prefix octofit-tracker/frontend`; this validates route rendering, loading and empty states, API failures, and user-specific workout requests.
- Backend build command: `npm run build --prefix octofit-tracker/backend`; this verifies that the backend TypeScript implementation and Express integration compile.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`; this verifies that React components, API types, and Vite bundling compile successfully.
