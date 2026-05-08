# Capstone — Student Academic Record Management

Monorepo with a TypeScript Express API, a React + Vite frontend, and MySQL.

```
capstone/
├── apps/
│   ├── api/        # Express + Drizzle ORM + MySQL
│   └── frontend/   # React 19 + Vite + Tailwind
├── docker-compose.yml
└── package.json    # npm workspaces root
```

---

## Option A — Run with Docker (recommended, easiest)

You only need Docker Desktop installed. Nothing else.

### 1. Make sure port 3306 is free

If you have a local MySQL service running on Windows it will block the MySQL container. In **PowerShell as Administrator**:

```powershell
Stop-Service -Name "MySQL80"
Set-Service -Name "MySQL80" -StartupType Manual
```

Replace `MySQL80` with whatever `Get-Service *MySQL*` shows.

### 2. Start everything

From the project root:

```powershell
docker compose up
```

First run takes a few minutes (downloads images, installs npm deps, runs DB migrations).

### 3. Seed the database (first run only)

In a second terminal:

```powershell
docker compose exec api npm run db:seed
```

This creates default users, courses, subjects, 120 students, grades, etc. **Destructive** — re-running wipes non-superadmin data.

### 4. Open the app

| Service  | URL                     |
| -------- | ----------------------- |
| Frontend | http://localhost:5173   |
| API      | http://localhost:5000   |
| MySQL    | localhost:3306          |

### Default logins (all use password `password123`)

| Username     | Role        |
| ------------ | ----------- |
| `superadmin` | super_admin |
| `admin`      | vpaa        |
| `dean`       | dean        |
| `vicedean`   | vice_dean   |
| `coordinator`| coordinator |
| `registrar`  | registrar   |
| `instructor` | instructor  |
| `student1`–`student120` | student |
| `faculty1`–`faculty15`  | instructor |

### Common Docker commands

| Goal | Command |
| ---- | ------- |
| Start in background | `docker compose up -d` |
| Stop everything | `docker compose down` |
| **Wipe DB + start fresh** | `docker compose down -v` then `docker compose up` |
| Re-seed DB | `docker compose exec api npm run db:seed` |
| API logs | `docker compose logs -f api` |
| Frontend logs | `docker compose logs -f frontend` |
| Shell in API container | `docker compose exec api sh` |
| Rebuild after Dockerfile/package.json changes | `docker compose up --build` |

Code changes in `apps/api/src/` and `apps/frontend/src/` hot-reload automatically — no rebuild needed.

---

## Option B — Run without Docker (local Node + MySQL)

### Prerequisites

- Node.js 20+
- MySQL 8 running on `127.0.0.1:3306`
- A MySQL user `guda` with password `guda` (or edit `apps/api/.env` to match your credentials)

### Steps

From the project root:

```powershell
# 1. Install dependencies for all workspaces
npm install

# 2. Create the database
cd apps/api
npx tsx src/db/create-db.ts

# 3. Apply migrations
npm run db:migrate

# 4. Seed data
npm run db:seed
```

Then start the API and frontend in two separate terminals, **from the project root**:

```powershell
# Terminal 1
npm run dev:api

# Terminal 2
npm run dev:frontend
```

API → http://localhost:5000, Frontend → whatever port Vite prints (usually 5173).

---

## Useful API scripts

Run from `apps/api/`:

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | Start API with hot reload (`tsx watch`) |
| `npm run db:generate` | Generate new migration from schema changes |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:push` | Push schema directly without migrations |
| `npm run db:seed` | Full reseed (destructive) |
| `npm run db:seed-students` | Reseed only students |
| `npm run db:seed-scheduling` | Reseed only scheduling data |

To wipe and recreate the whole database from scratch:

```powershell
npx tsx reset-db.ts          # drops capstone_db and recreates it empty
npm run db:migrate
npm run db:seed
```

In Docker, the equivalent is `docker compose down -v && docker compose up`, then re-seed.

---

## Environment variables

The API reads these from `apps/api/.env` (or from docker-compose for the Docker setup):

| Variable | Default |
| -------- | ------- |
| `PORT` | `5000` |
| `DATABASE_URL` | `mysql://guda:guda@127.0.0.1:3306/capstone_db` |
| `JWT_SECRET` | (committed dev value — **change for production**) |
| `NODE_ENV` | `development` |

Inside Docker, `DATABASE_URL` is overridden to `mysql://guda:guda@mysql:3306/capstone_db` so the API hits the `mysql` service in the Docker network.

---

## Troubleshooting

**Port 3306 already in use** — Local MySQL service is running. Stop it:
```powershell
Get-NetTCPConnection -LocalPort 3306 | Select-Object OwningProcess
Stop-Service -Name "MySQL80"   # admin PowerShell
```

**API can't connect to MySQL on first Docker start** — MySQL takes ~10 seconds to initialize. The compose file uses a healthcheck so the API waits, but if you see connection refused, run `docker compose restart api`.

**Frontend shows network errors** — The API URL is hardcoded to `http://localhost:5000/api` in `apps/frontend/src/api/index.ts`. Make sure the API container is running on port 5000.

**Hot reload not working on Windows** — The compose file already sets `CHOKIDAR_USEPOLLING=true` for both services. If still not working, restart the affected container.

**Seed fails halfway** — Check `apps/api/error.json` for the stack trace. Usually a leftover row from a partial run; do `docker compose down -v && docker compose up` then re-seed.
