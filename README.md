# NimbusLab — Mini IaaS Console

A student-built cloud infrastructure simulation for ABES Cloud Hackathon 2026, Problem 1. NimbusLab simulates a small IaaS provider: tenants provision virtual machines onto a shared pool of physical hosts, admins manage placement and migration, and usage is metered from lifecycle events.

> **Important:** Customize this project, understand every file, test it, and make your own commits from your own GitHub account. The hackathon requires individual work and a viva. Declare AI assistance honestly. Do not claim work you cannot explain.

## 1. System parameters

The values below are centralized in `backend/src/config.js`:

| Parameter | Value |
|---|---:|
| Physical hosts | 4 |
| Each host | 16 physical cores, 32 GB RAM |
| CPU overcommit | 1.5× = 24 vCPU per host |
| RAM overcommit | Never |
| Default placement | Best-Fit; admin can switch to First-Fit |
| CPU billing | ₹3 per vCPU-hour |
| RAM billing | ₹0.50 per GB-hour |

## 2. Architecture

```mermaid
flowchart TD
  U[Browser: React + Vite] -->|HTTPS REST + JWT| API[Node.js + Express API]
  API -->|Mongoose| DB[(MongoDB Atlas)]
  API --> H[Host pool: 4 simulated hosts]
  API --> V[VM lifecycle and placement engine]
  API --> E[Append-only event log]
  E --> B[Usage metering and tenant billing]
  API --> HE[/GET health/]
```

- Frontend: React SPA hosted on Vercel (PaaS).
- Backend: Express API hosted on Render (PaaS).
- Database: MongoDB Atlas managed database (DBaaS / managed PaaS).
- Compute hosts and VMs: simulated application data, not real hypervisor instances. NimbusLab is an IaaS *console simulation*, not a provider of actual virtual machines.

## 3. Features

- Four-host resource pool dashboard with physical and virtual CPU capacity and RAM usage.
- VM creation from a five-image catalogue with Best-Fit placement; admin can change to First-Fit.
- VM lifecycle: Running, Stopped, Terminated. Stopped VMs release resources but retain their host reference; starting rechecks capacity and may allocate a suitable host.
- Admin-only live migration to a different host, after checking available vCPU and RAM.
- Tenant isolation: tenant API calls only return their own VMs, events and bill; admin can inspect all tenants.
- Event-log-based billing for every Running period, including stop/restart intervals.
- Persistent MongoDB state and REST API.

## 4. Run locally

Requirements: Node.js 18+ and a MongoDB Atlas free cluster (or local MongoDB for development).

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`: set `MONGODB_URI` and a long random `JWT_SECRET`. Then seed demo users and hosts:

```bash
npm run seed
npm run dev
```

API runs at `http://localhost:5000`. Health check: `http://localhost:5000/health`.

Demo accounts created by the seed script (change passwords in `.env` before deployment):

- Admin: `admin@nimbuslab.local` / `ChangeThisAdmin123!`
- Tenant: `student@nimbuslab.local` / `ChangeThisTenant123!`

These are demo-only credentials. Do not expose them unchanged on a public deployment. Use strong unique passwords and share evaluator credentials only in the official submission form.

### Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_URL` to the backend origin.

## 5. Deploy using free tiers only

Never enter a credit/debit card or select a paid/pay-as-you-go plan. If a platform asks for a card, stop and choose another approved option. Check current platform terms and free-tier limits before deployment; they can change.

### MongoDB Atlas

1. Create a free M0 cluster at https://www.mongodb.com/cloud/atlas.
2. Create a database user with a strong password.
3. Configure Network Access for your deployment. For a student demo, follow Atlas' current connection guidance; do not publish database credentials.
4. Copy the connection string and replace username/password/database name. Use database name `nimbuslab`.

### Render backend

1. Push this repository to GitHub.
2. In Render, create a **Free Web Service** from the repo.
3. Set Root Directory to `backend`, Build Command to `npm install`, Start Command to `npm start`.
4. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `TENANT_EMAIL`, `TENANT_PASSWORD`, `TENANT_NAME`, `CLIENT_ORIGIN` (your Vercel URL), `ROLL_NO` (your actual roll number), and `COMMIT_SHA` (optional).
5. Run the seed command once from the Render Shell if available: `npm run seed`. If shell access is unavailable, run it locally against the same Atlas database once, then remove local credentials from your machine's shared environment.
6. Verify `https://YOUR-API.onrender.com/health` returns JSON.

Render free services may sleep when idle; allow time for cold start. Do not use ephemeral local disk for important data.

### Vercel frontend

1. Import the GitHub repository into https://vercel.com.
2. Set Root Directory to `frontend`.
3. Framework preset: Vite. Build command `npm run build`; output directory `dist`.
4. Add `VITE_API_URL=https://YOUR-API.onrender.com`.
5. Deploy. Update backend `CLIENT_ORIGIN` to the Vercel URL if you later restrict CORS.

## 6. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Required deployment health check |
| POST | `/api/auth/login` | Login and JWT token |
| GET | `/api/me` | Current user |
| GET | `/api/config` | System parameters and image catalogue |
| GET | `/api/hosts` | Host capacity and live usage |
| GET | `/api/vms` | Tenant's VMs; admin sees all |
| POST | `/api/vms` | Create and place a VM |
| PATCH | `/api/vms/:id` | `start`, `stop`, `terminate`, or admin `migrate` |
| GET | `/api/events` | Tenant's event history; admin sees all |
| GET | `/api/tenants/:id/bill` | Event-log-based bill |
| GET | `/api/tenants` | Admin tenant list |
| GET/PATCH | `/api/settings/placement` | Admin placement policy |

All `/api` routes except login require `Authorization: Bearer <token>`.

## 7. Metering approach

A `CREATE` or `START` event opens a Running interval. A `STOP` or `TERMINATE` event closes it. Billing sums `vCPU × elapsed hours × ₹3` and `RAM GB × elapsed hours × ₹0.50`. Any currently Running interval is calculated up to the time the bill is requested. A stopped VM is not charged while stopped.

## 8. Test checklist before submission

- [ ] Four hosts appear with 24 vCPU virtual capacity and 32 GB RAM each.
- [ ] Create VMs until a capacity limit is reached; verify a clear rejection reason.
- [ ] Stop a VM and verify CPU/RAM capacity is released.
- [ ] Start a stopped VM and verify placement capacity is checked again.
- [ ] Migrate a running VM as admin; verify target capacity and event log.
- [ ] Sign in as tenant and verify another tenant's VM cannot be accessed or billed.
- [ ] Verify bill changes only for Running intervals.
- [ ] Restart/redeploy backend and verify data persists in MongoDB.
- [ ] Verify public `/health` returns JSON and the frontend works against deployed API.
- [ ] Record a 2–3 minute demo and prepare to explain every file and make a small live change.

## 9. Submission README details to fill in

- Student name, roll number, section: **[FILL IN YOUR DETAILS]**
- Problem: 1 — NimbusLab
- Frontend URL: **[ADD DEPLOYED VERCEL URL]**
- Backend health URL: **[ADD RENDER /health URL]**
- GitHub repository: **[ADD YOUR PUBLIC REPOSITORY URL]**
- Demo video: **[ADD UNLISTED VIDEO URL]**
- Test login: **[CREATE AND SHARE A SAFE EVALUATOR ACCOUNT]**
- AI declaration: **[ACCURATELY LIST TOOLS AND WHAT THEY HELPED WITH]**
- Individual-work declaration: submit only if it is true and you can explain the implementation.

## 10. Scaling to 800 users (viva preparation)

This is a small demo deployment, not load-tested production infrastructure. At 800 concurrent users, a single free API instance or database connection pool may become the bottleneck. Use stateless API instances, horizontal scaling, database indexes, connection pooling, request rate limits, caching for read-heavy host summaries, and a managed queue for expensive background tasks. Measure with a load test before making performance claims. The simulated host pool is a fixed resource model and does not automatically create real cloud VMs.
