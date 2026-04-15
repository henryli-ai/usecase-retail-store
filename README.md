# Taiwan Submarine Cable Intelligence Dashboard

Taiwan Submarine Cable Intelligence Dashboard is a Taiwan-centric submarine cable monitoring MVP built with Next.js 14, TypeScript, Prisma, and deterministic mock adapters. It keeps cable condition separate from end-user internet smoothness, models cable-company relationships as many-to-many, and treats source traceability as a first-class feature.

The repository now supports two runtime modes:

- `database` mode for Prisma + PostgreSQL
- `mock` mode for Vercel-friendly deployments that run entirely from bundled local fixtures

That means the app can be deployed to Vercel without Docker and without requiring a live database when you want a demo or preview environment.

## What the app does

- Shows Taiwan-related submarine cables on a Taiwan-centered map
- Tracks cable incidents and regional performance anomalies
- Surfaces associated companies and role metadata for each cable
- Enriches companies with listing metadata such as exchange and ticker
- Separates cable health from internet smoothness
- Preserves source traceability for cable-company roles, incidents, scores, and supporting records
- Uses deterministic mock/pluggable ingestion adapters so real sources can be added later

## Stack

- Next.js 14 App Router
- TypeScript in strict mode
- Tailwind CSS
- shadcn/ui-style component setup
- Prisma
- PostgreSQL
- Zod
- React Hook Form
- Leaflet / React Leaflet
- Recharts
- date-fns
- clsx
- lucide-react
- Vitest + Testing Library
- Playwright
- ESLint
- Prettier

## Runtime modes

The runtime mode is controlled by `DATA_SOURCE_MODE`.

- `DATA_SOURCE_MODE=database`
  Uses Prisma + PostgreSQL for all pages and APIs.
- `DATA_SOURCE_MODE=mock`
  Uses bundled JSON fixtures plus deterministic metric generation. This mode is ideal for Vercel preview/demo deployments.
- `DATA_SOURCE_MODE=auto`
  Default behavior.
  If `DATABASE_URL` exists, the app uses database mode.
  If `DATABASE_URL` is missing and `MOCK_DATA_ENABLED=true`, the app falls back to mock mode.

## Repository structure

- `app/` Next.js routes and API handlers
- `components/` reusable UI and operational widgets
- `lib/` shared helpers and Prisma client
- `server/domain/` deterministic scoring and normalization rules
- `server/repositories/` Prisma access layer
- `server/services/` orchestration and DTO mapping
- `server/runtime/` runtime data-source switching and mock runtime store
- `server/ingestion/` pluggable adapters
- `server/jobs/` local job entrypoints
- `server/data/fixtures/` bundled local JSON fixtures
- `prisma/` schema and SQL migration
- `scripts/` seed and local job runners
- `tests/` unit, component, integration, and smoke e2e tests

## Node version

- Node `22.x` is the supported runtime for this project.
- `package.json` includes `engines.node = 22.x` for Vercel compatibility.

## Local setup with PostgreSQL

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL locally.
   You can use Docker:

   ```bash
   docker compose up -d
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Generate Prisma client and apply the migration:

   ```bash
   npm run prisma:generate
   npm run prisma:deploy
   ```

5. Seed the mock dataset into PostgreSQL:

   ```bash
   npm run db:seed
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

## Local setup without PostgreSQL

If you only need the UI, APIs, and mock data flows:

1. Copy `.env.example` to `.env`.
2. Remove `DATABASE_URL` or leave it blank.
3. Set:

   ```env
   DATA_SOURCE_MODE=mock
   MOCK_DATA_ENABLED=true
   ```

4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

This path does not require Docker or PostgreSQL.

## Deploying to Vercel

### Recommended demo / preview deployment

Use mock runtime mode.

Set these Vercel environment variables:

```env
DATA_SOURCE_MODE=mock
MOCK_DATA_ENABLED=true
NEXT_PUBLIC_APP_NAME=Taiwan Submarine Cable Intelligence Dashboard
NEXT_PUBLIC_MAP_DEFAULT_LAT=23.7
NEXT_PUBLIC_MAP_DEFAULT_LNG=121.0
NEXT_PUBLIC_MAP_DEFAULT_ZOOM=6
```

In this mode:

- `DATABASE_URL` is not required
- Vercel can build and run the app directly from bundled fixtures
- APIs still return full JSON payloads backed by the mock runtime store

### Production deployment with PostgreSQL

If you want persistent data and real ingestion storage:

1. Provision a PostgreSQL database.
2. Set `DATABASE_URL`.
3. Set:

   ```env
   DATA_SOURCE_MODE=database
   MOCK_DATA_ENABLED=true
   ```

4. Run migrations against the database:

   ```bash
   npm run prisma:deploy
   ```

5. Seed if you want the demo dataset in production:

   ```bash
   npm run db:seed
   ```

Notes:

- Vercel does not require Docker for this repository.
- The app is designed so Vercel preview deployments can run in `mock` mode, while a production environment can use `database` mode.

## Environment variables

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/taiwan_submarine_dashboard?schema=public
DATA_SOURCE_MODE=auto
NEXT_PUBLIC_APP_NAME=Taiwan Submarine Cable Intelligence Dashboard
NEXT_PUBLIC_MAP_DEFAULT_LAT=23.7
NEXT_PUBLIC_MAP_DEFAULT_LNG=121.0
NEXT_PUBLIC_MAP_DEFAULT_ZOOM=6
MOCK_DATA_ENABLED=true
```

## Database setup

- Prisma provider is PostgreSQL.
- The initial schema lives in [`prisma/schema.prisma`](./prisma/schema.prisma).
- A SQL migration is included in [`prisma/migrations/202604100001_init/migration.sql`](./prisma/migrations/202604100001_init/migration.sql).

Useful commands:

```bash
npm run prisma:migrate
npm run prisma:deploy
npm run db:seed
```

## Available npm scripts

- `npm run dev` start the development server
- `npm run build` generate Prisma client and build the production app
- `npm run start` run the production server
- `npm run lint` run ESLint
- `npm run format` run Prettier
- `npm run typecheck` run TypeScript checks
- `npm run test` run Vitest
- `npm run test:e2e` run the Playwright smoke test
- `npm run prisma:generate` generate Prisma client
- `npm run prisma:migrate` create/apply local migration in development
- `npm run prisma:deploy` apply committed migrations
- `npm run db:seed` seed the mock dataset
- `npm run ingest:catalog` run cable catalog ingestion
- `npm run ingest:companies` run company enrichment ingestion
- `npm run ingest:incidents` run incident ingestion
- `npm run ingest:metrics` run metrics ingestion
- `npm run ingest:all` run all ingestion jobs
- `npm run compute:scores` recompute deterministic scores

## Ingestion flow

The MVP does not scrape live sources. It uses local adapters with a consistent `fetch()` and `normalize()` contract:

- `cableCatalogAdapter` loads cable metadata, landing points, and cable-company roles from bundled JSON fixtures
- `companyEnrichmentAdapter` loads company and listing metadata from bundled JSON fixtures
- `modaAdapter` loads incident-style records from a bundled JSON fixture
- `networkMetricsAdapter` generates deterministic 14-day latency, jitter, packet-loss, route-change, and availability samples

Each job writes an `IngestionRun` record and source/audit records where relevant in database mode. In mock runtime mode, the same shape is reproduced in-memory so the UI and APIs remain traceable on Vercel.

## Scoring logic summary

Two deterministic score engines are implemented under `server/domain/scoring/`.

### Cable Health Score

- Starts at `100`
- Applies status penalty for `AFFECTED`, `OUTAGE`, `PLANNED_MAINTENANCE`, or `UNKNOWN`
- Applies incident penalties by severity
- Applies planned maintenance penalty separately
- Applies additional penalties for prolonged unresolved duration and high-confidence notices
- Bands:
  - `GREEN` >= 80
  - `YELLOW` 50-79
  - `RED` < 50

### Internet Smoothness Score

- Starts at `100`
- Penalizes latency deviation, packet loss, jitter, route changes, and availability drops
- Bands:
  - `GREEN` >= 80
  - `YELLOW` 50-79
  - `RED` < 50

Both score engines return explanation text and factor JSON. In database mode, score records are persisted. In mock runtime mode, score records are computed from fixtures at runtime and exposed through the same API shapes.

## Source traceability

Traceability is a first-class feature:

- Cable-company roles always carry source URL, label, confidence, and verification timestamp
- Incidents expose source label, source confidence, and source URL
- Source records are queryable in `/sources` and `/api/sources`
- Health scores store explanation and factors, plus `INTERNAL_RULE` source records
- Mock adapters clearly label their writes as `MOCK`
- Vercel mock deployments keep the same traceability model instead of stripping it out

## Mock data disclaimer

This MVP runs entirely on deterministic mock data and generated metric samples when `DATA_SOURCE_MODE=mock`. It is designed for architecture validation, UI workflow validation, Vercel preview environments, and demo deployments. The dataset is realistic in shape and naming, but it is not an official operational feed.

## Replacing mock adapters with real sources later

To connect real sources:

1. Keep the repository and service layer unchanged.
2. Replace adapter `fetch()` implementations with API, crawler, or file-source logic.
3. Preserve adapter `normalize()` so downstream repositories and scoring continue to receive stable typed records.
4. Update source labels, URLs, source types, and confidence logic to reflect the real source.
5. Keep score generation deterministic unless you intentionally introduce a new scoring policy.

The intended extension points are:

- [`server/ingestion/adapters/cableCatalogAdapter.ts`](./server/ingestion/adapters/cableCatalogAdapter.ts)
- [`server/ingestion/adapters/companyEnrichmentAdapter.ts`](./server/ingestion/adapters/companyEnrichmentAdapter.ts)
- [`server/ingestion/adapters/modaAdapter.ts`](./server/ingestion/adapters/modaAdapter.ts)
- [`server/ingestion/adapters/networkMetricsAdapter.ts`](./server/ingestion/adapters/networkMetricsAdapter.ts)
