# CloudWise test checklist

## Workload and recommendations
- [ ] OS-level control enabled → IaaS.
- [ ] 500+ users without OS control → SaaS.
- [ ] Typical application workload → PaaS.
- [ ] Campus data with 300 or fewer users → Private.
- [ ] Campus data with more than 300 users → Hybrid.
- [ ] 500+ users without campus-only data → Community.
- [ ] Otherwise → Public.

## Cost calculations
- [ ] Storage = storage GB × ₹2.
- [ ] Data transfer = data-out GB × ₹5.
- [ ] Reserved IaaS = peak instance count × hourly VM rate × 720 × 60%.
- [ ] SaaS = user count × ₹150.
- [ ] On-premise monthly comparison = ₹2,40,000 ÷ 36 + ₹3,000, plus storage and transfer.

## Elasticity
- [ ] Exactly 24 hourly traffic values are accepted.
- [ ] Target utilisation is 70%.
- [ ] At least one instance is provisioned in every hour.
- [ ] Scale-up takes effect in the following hour.
- [ ] SLA breach hours are shown.
- [ ] Fixed-peak waste and estimated savings are displayed.

## Deployment
- [ ] GET /health returns JSON with roll_no, problem and commit.
- [ ] POST /api/estimate returns the full estimate JSON.
- [ ] Neon scenarios persist across restarts and share via /scenario/{id}.
- [ ] No secret or database URL is committed.
