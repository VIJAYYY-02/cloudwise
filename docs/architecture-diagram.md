# CloudWise — Architecture Diagram

**Student:** Vijay Singh Rajput  
**Roll No.:** 2500320101315  
**Problem:** 2 — Service-Model and Cost Advisor

The diagram below shows the high-level architecture of the deployed CloudWise application.

```mermaid
flowchart TB
    U["User / Browser"] --> V["Vercel Hosting"]
    V --> N["Next.js 15 Application"]
    N --> UI["React 19 UI<br/>Dashboard • Workload Inputs • Charts"]
    UI --> REC["Recommendation & Optimisation Logic"]
    UI --> CALC["Cost / Break-even / Elasticity Calculations"]
    UI --> EXP["CSV Export"]
    N --> API["Next.js API Routes"]
    API --> DB["Neon Serverless PostgreSQL"]
    DB --> SC["Saved Scenarios"]
    API --> HEALTH["Health Endpoint: /health"]
    REC --> UI
    CALC --> UI
    SC --> API
    HEALTH --> U
```

## Main components

- **Frontend:** Next.js 15 and React 19 user interface.
- **Application logic:** Service-model recommendations, cost comparisons, mixed-plan optimisation, break-even analysis, and elasticity simulation.
- **API layer:** Next.js route handlers, including the deployment health endpoint.
- **Database:** Neon Serverless PostgreSQL for saved scenario persistence when `DATABASE_URL` is configured.
- **Deployment:** Vercel hosts the web application.

*Note: The calculator can run without a database connection; persistence of saved scenarios requires the Neon database configuration.*
