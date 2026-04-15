# Taiwan Submarine Cable Intelligence Dashboard

## One-Page Operation Manual

### Purpose

This dashboard helps operators, analysts, and decision-makers monitor Taiwan-related submarine cables, active incidents, associated companies, and regional internet smoothness. It is designed to keep cable condition separate from user-visible network performance and to preserve source traceability on important records.

### Access

- Main dashboard: `/dashboard`
- Cable directory: `/cables`
- Cable detail: `/cables/[slug]`
- Company directory: `/companies`
- Company detail: `/companies/[slug]`
- Incident view: `/incidents`
- Source explorer: `/sources`

If you are using the current local runtime from this environment, open:

- `http://127.0.0.1:3006/dashboard`

### Core Workflow

1. Start on **Dashboard** to review key KPIs, active incidents, source updates, and Taiwan-centered cable routes.
2. Open **Cables** to filter systems by status, Taiwan relevance, company association, or keyword.
3. Open a **Cable Detail** page to inspect landing points, company roles, incidents, measurements, health scores, and sources.
4. Open **Companies** to identify listed or private participants, their exchange/ticker metadata, and their cable roles.
5. Open **Incidents** to review open, monitoring, or resolved events by severity and incident type.
6. Open **Sources** whenever auditability or verification is needed.

### How To Read The Dashboard

- **Cable Health Score** reflects cable or system condition.
- **Internet Smoothness Score** reflects user-visible network experience.
- A cable fault does **not always** mean end users will experience degradation.
- A smoothness issue does **not always** mean a cable is physically impaired.
- **Status badges** show current operational state such as `ONLINE`, `AFFECTED`, or `OUTAGE`.
- **Source records** show where data came from, how confident it is, and when it was last verified.

### Daily Operating Tasks

- To find degraded Taiwan-related systems, go to **Cables** and filter by affected statuses.
- To review active events, go to **Incidents** and filter by `OPEN` or `MONITORING`.
- To inspect route alternatives, compare affected cables with healthy regional systems shown on the dashboard and cable detail pages.
- To review market-facing entities, go to **Companies** and filter by exchange, ticker, role, or cable.
- To validate a record, open the related detail page and review the **Source Traceability** section.

### Filters And Drilldowns

- Use keyword search for cable names, company names, and incident titles.
- Use status filters for cables and incidents.
- Use role filters for company intelligence, including `OWNER`, `OPERATOR`, `CONSORTIUM_MEMBER`, and `LANDING_PARTY`.
- Use exchange and ticker filters to isolate listed-company relationships.

### Source Traceability Rules

- Treat every role, incident, and score as traceable.
- Check `sourceLabel`, `sourceType`, `sourceConfidence`, and `lastVerifiedAt` before making decisions.
- In this MVP, some records are intentionally marked as `MOCK`; these are safe for local evaluation but should not be treated as official evidence.

### Quick Troubleshooting

- If the map is blank, refresh the page once after startup.
- If data looks empty, confirm the database was seeded with mock data.
- If the app does not load locally, verify the web server and database are running.
- If a score looks inconsistent, inspect the explanation and factors shown with the score.

### Recommended Operating Habit

Use the dashboard for situational awareness, cable detail pages for system analysis, company pages for stakeholder intelligence, and source records for audit validation.
