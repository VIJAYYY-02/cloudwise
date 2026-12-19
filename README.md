# CloudWise — Cloud Service Model & Cost Advisor

**Student:** Vijay Singh Rajput  
**Roll number:** 2500320101315  
**Problem chosen:** 2 — CloudWise  
**Course:** Fundamental Cloud Computing (25VA302)

> A cloud workload advisor that recommends service/deployment models, compares fictional ABES Cloud costs, and simulates elasticity across 24 hours.

## System parameters
- Target utilisation: **70%** per instance
- Minimum instances: **1** at every hour
- Scale-up delay: **1 hour** (a newly requested instance serves traffic from the next hour)
- Month: **30 days / 720 hours**
- These fixed assessment parameters are defined in `src/lib/config.js`.

## Technical architecture
- **Frontend:** Next.js React UI, deployed on Vercel (SaaS platform; application delivered to the browser).
- **Backend:** Next.js Route Handlers on Vercel serverless functions (PaaS; managed runtime).
- **Database:** Neon Postgres free tier (DBaaS/PaaS) stores saved scenarios persistently.
- **Storage:** No object storage required by this problem.
- **Stateless design:** API requests do not depend on process memory or local disk. Saved scenarios are in Neon. If `DATABASE_URL` is absent, the calculator still works and the API reports that persistence is not configured.

### Architecture diagram
```mermaid
flowchart LR
  U[Student / Evaluator] --> V[Vercel Next.js UI]
  V --> A[Serverless REST API]
  A --> N[(Neon PostgreSQL)]
  A --> E[ABES Cloud Estimator]
```

## ABES Cloud fictional rate card
| Option | Price | Capacity |
|---|---:|---:|
| IaaS Small | ₹4 / hour | 100 req/s |
| IaaS Medium | ₹8 / hour | 200 req/s |
| IaaS Large | ₹16 / hour | 400 req/s |
| Reserved IaaS | 40% off; billed for all 720 hours | same as selected VM |
| PaaS instance | ₹6 / hour | 150 req/s |
| SaaS | ₹150 / user / month | unlimited |
| On-premise (Large server) | ₹2,40,000 / 36 months + ₹3,000 / month | 400 req/s |
| Storage | ₹2 / GB-month | — |
| Data transfer out | ₹5 / GB | — |

All prices are fictional and simulated. No real cloud provider is billed.

## Features
1. Workload form with user count, 24-hour traffic templates/custom curve, storage, data-out, OS control and on-campus data requirements.
2. Explainable recommendation for IaaS/PaaS/SaaS and Public/Private/Hybrid/Community deployment.
3. Monthly cost comparison: on-demand IaaS, reserved IaaS, PaaS, SaaS and on-premise; compute, storage and transfer shown separately.
4. 24-hour elasticity chart, fixed-peak comparison, over-provisioning waste, savings and scale-up-delay SLA breach hours.
5. Saved scenarios with shareable `/scenario/{id}` links (Neon required).
6. Side-by-side comparison of saved scenarios.
7. REST API: `POST /api/estimate`; health: `GET /health`.
8. Bonus: break-even analysis, mixed reserved + on-demand IaaS estimate, downloadable CSV report.

## Run locally
1. Install Node.js 20 or newer.
2. `npm install`
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL` from a Neon free project (do not enter a card or enable paid usage).
4. `npm run dev`
5. Open http://localhost:3000 and check http://localhost:3000/health.

## Environment variables
- `DATABASE_URL`: Neon Postgres connection string; required for saving scenarios.
- `APP_COMMIT`: optional commit label returned by health check.

## API
- `GET /health` — deployment health and assessment identity.
- `POST /api/estimate` — accepts workload JSON and returns recommendation, cost breakdown and hourly scaling simulation.
- `GET /api/scenarios` — list saved scenarios.
- `POST /api/scenarios` — save a scenario.
- `GET /api/scenarios/{id}` — fetch a saved scenario.

## Zero-cost declaration
Designed for approved free tiers only: Vercel Hobby and Neon Free. No credit/debit card is required by this code. The student must independently verify the current platform plan before provisioning and must never upgrade to paid/pay-as-you-go. No personal AWS, Google Cloud, DigitalOcean or Railway services are used.

## Scaling to 800 users
The UI is static/server-rendered and API compute is serverless, so requests can scale horizontally. The first likely bottleneck is the free database connection/compute quota or concurrent serverless database connections. Neon connection pooling, short stateless requests, indexes, caching of identical estimates and a queue/rate limit would protect the database. If free-tier limits are exceeded, requests may be throttled or paused rather than generating a bill. A production-scale deployment would add observability, pooling, caching and load tests.

## Demo and submission
- Live demo: add after deployment.
- Health URL: add after deployment.
- Repository: https://github.com/VIJAYYY-02/cloudwise
- Demo video: add an unlisted 2–3 minute recording.
- Architecture diagram: see diagram above; export it as PNG/PDF for the form.
- AI declaration: ChatGPT was used to help draft and implement code and documentation; the student must review, test and be able to explain every part.
- Individual-work declaration: submit only after reviewing, understanding, testing and making your own changes. Do not claim work you cannot explain.

## Assessment checklist
- [ ] Set Neon `DATABASE_URL` in Vercel environment variables.
- [ ] Deploy from this public repository.
- [ ] Verify deployed `/health` and `/api/estimate`.
- [ ] Save and open a shareable scenario.
- [ ] Record 2–3 minute demo and export architecture diagram.
- [ ] Keep the deployment live through evaluation; do not redeploy after the deadline.
