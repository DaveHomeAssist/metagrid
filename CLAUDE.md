# CLAUDE.md

Inherits the workspace rules in [ops-hub WORKSPACE_OPERATING_RULES.md](https://github.com/DaveHomeAssist/ops-hub/blob/main/90-governance/WORKSPACE_OPERATING_RULES.md).

## Project Overview

Metagrid is a public facing site for a wireless power infrastructure concept. It combines technical positioning, investor messaging, and contact capture in a polished web surface.

## Stack

- Next.js app
- React
- Static and server rendered marketing pages
- Vercel friendly deployment path

## Key Decisions

- Keep the site positioned as a high trust marketing and investor surface
- Treat accessibility and SEO as first class site requirements
- Preserve a strong editorial brand rather than a template style landing page

## Documentation Maintenance

- **Issues**: Track in the issue tracker table below
- **Session log**: Follow COMMS-1 through COMMS-7 in the canonical workspace contract. Resolve the live shared communications page and verify each authorized entry.

## Issue Tracker

| ID | Severity | Status | Title | Notes |
|----|----------|--------|-------|-------|
| 001 | P1 | blocked | Contact form cannot deliver: no Formspree ID in the deployed bundle | The form now renders an explicit unavailable state and CI emits a configuration warning. The remaining step is to create `NEXT_PUBLIC_FORMSPREE_ID` with the real form ID and redeploy. |
| 002 | P2 | resolved | FAQ accordion truncates answers longer than 300px | Already fixed by the `grid-template-rows: 0fr/1fr` accordion rebuild in `FAQClient.tsx` (no max-height anywhere in src). Verified live 2026-07-02. Tracker row was stale. |
| 003 | P2 | resolved | Subpages missing per-page OpenGraph and Twitter metadata | All six subpages (contact, faq, roadmap, safety, team, technology) export per-page `metadata` with `openGraph` + `twitter` blocks. Verified 2026-07-02; tracker row was stale. |
| 004 | P2 | resolved | No JSON-LD structured data for Organization or FAQPage | FAQPage JSON-LD was already live on /faq/ (rendered by `FAQClient.tsx`). Organization JSON-LD added to the root layout 2026-07-02. |
| 005 | P1 | resolved | Production dependency vulnerabilities | Upgraded to Next.js 16.3.0 and current React 19; production audit is zero and CI now blocks new high-severity production advisories. 2026-10-05: CI blocked again from 2026-09-25 on next RCE advisories, nanoid and sharp; next/eslint-config-next pinned to 16.3.8, nanoid 3.3.19, sharp 0.35.5; production audit is zero again. 2026-10-18: source-map-js 1.2.1 blocked Pages (GHSA-68fv-2mgg-jv7q); the compatible transitive resolution is now 1.2.2, with zero production audit findings and the electrical suite/static export verified on Node 22.22.1. 2026-11-23: Next.js and eslint-config-next pinned to 16.4.5. Production audit, lint, electrical suite and static export passed on Node 22.22.1. |
| 006 | P1 | resolved | Metadata points to non-resolving metagrid.energy | Canonicals, sitemap, robots, Open Graph, and JSON-LD now use the verified GitHub Pages deployment. |
| 007 | P1 | resolved | Residence electrical tools are publicly indexed | All four tool surfaces now declare `noindex,nofollow`; the tools remain absent from the sitemap. |
| 008 | P1 | resolved | Electrical suites cannot run in CI | `jsdom` is a pinned dev dependency and the full suite runs in the Pages workflow. |
| 009 | P2 | resolved | Dim text `#5a6478` failed WCAG AA contrast on every page | About 3.3:1 on the page background (axe serious, all 7 pages). Now `#7a8494`, about 5.2:1 on the page and 4.8:1 on panels. axe reports zero violations on every page after the change. |
| 010 | P2 | resolved | Six subpages had no h1 | `SectionTitle level={1}` marks each page title; card headings under them are h2 so heading order holds. |
| 011 | P2 | resolved | Contact form gave no help choosing an inquiry type and lost unsent text on reload | On-device reading memory (`src/lib/intent.ts`): reading pattern pre-selects Investor or Researcher with a visible reason, audience cards set the type, per-type message hints, unsent message and type kept for 30 days (never name or email), footer control to turn off or clear. Tested in `tests/t4-intent.test.js`. |
| 012 | P1 | open | Home "Why Now" stats do not match their cited sources | "35% (IEA, 2025)": IEA Energy and AI projects data centre use from 415 TWh (2024) to 945 TWh (2030), about 15% a year; IEA reports 17% growth in 2025. "4–7 yrs (DOE)": DOE's 2024 Transmission Impact Assessment says new transmission takes around 10 years on average. "$B+ (LBNL, 2024)": Queued Up 2024 reports about 2,600 GW waiting in interconnection queues and more than 4 years to operation, with no dollar figure. The FAQ repeats the 4–7 year figure. |
| 013 | P1 | open | Funding ranges, TRL levels and timelines have no recorded source | Roadmap phases ($250K–$500K, $1M–$2M, $3M–$5M; TRL 1–5; months 1–36) and the FAQ funding and 24–36 month pilot answers trace back to an AI-drafted prototype. Founder to confirm or replace before the site is shared with investors. |
| 014 | P1 | open | Team page shows placeholder founder text | Card reads "Connor [Founder]" with initials "CW". Needs the founder's confirmed name, initials and a short bio. |
| 015 | P2 | open | Contact audience cards promise assets that do not exist | "Download the investor brief" and "Access the press kit" have no brief, press kit or links behind them. Remove the promises or publish the assets. |
| 016 | P2 | open | Safety and FAQ copy claims compliance for a concept-stage design | "Designed to meet or exceed FCC, IEEE, and ICNIRP exposure limits at every operating point" and "engineered to meet or exceed all applicable exposure standards". Reword as design targets until there is test evidence. |
| 017 | P3 | open | Pages build runs only on pushes to main | Branches get no lint, suite or build check before merge. Add a build-and-test job on pull requests and non-main pushes without the deploy step. |
| 018 | P3 | open | On-device memory defaults on with no consent prompt | Stays on the device and can be turned off in the footer. If the site targets EU visitors, local personalization storage may need opt-in consent; decide before marketing there. |

## Session Log

[2026-03-18] [Metagrid] [docs] Add AGENTS baseline
[2026-06-21] [Metagrid] [build] Ship electrical suite: moved 3 HTML tools + wiring-shared.js to public/tools/ so they're in the static export; added /tools/ landing page. Live at /metagrid/tools/. Build + full test suite pass.
[2026-07-02] [Metagrid] [fix] Issue-tracker audit against live site: 002/003 were already fixed (marked resolved). Closed 004 by adding Organization JSON-LD to the root layout (FAQPage half was already live). Re-scoped 001: form no longer posts to a placeholder but the deployed bundle has no Formspree ID, so submits error — wired NEXT_PUBLIC_FORMSPREE_ID from repo secret into deploy-pages.yml; needs the secret created to close.
[2026-08-06] [Metagrid] [security] Upgrade Next/React production tree, add production audit and electrical-suite CI gates, restore GitHub Pages canonical authority, noindex residence tools, and make missing form configuration explicit.
[2026-10-05] [Metagrid] [security] Clear the Pages production audit gate: pin next and eslint-config-next to 16.3.8 (GHSA-p293-qw3h-jr36, GHSA-2xp9-vwfh-vxw4, GHSA-vcvr-r3jv-pc5j) and refresh the lockfile to nanoid 3.3.19 (GHSA-2v37-7h3g-55p8) and sharp 0.35.5 (GHSA-rgj7-g3m4-5g8c). Lint, electrical suite and static export build pass.

[2026-10-18] [Metagrid] [security] Resolve source-map-js to 1.2.2 without changing parent packages or manifests. Production audit, lint, electrical suite (8031 regression assertions plus smoke/integration suites) and static export passed on Dominic with Node 22.22.1. Five development-only audit findings remain outside this production-gate repair. CI and deployment are recorded in the GitHub run for this commit.

[2026-12-03] [Metagrid] [feat] Anticipatory UX phase 1 and audit fixes: on-device reading memory pre-selects the inquiry type with a visible reason, keeps an unsent message (never name or email), audience cards set the type, footer control turns memory off or clears it. Contrast and page h1 fixes leave axe at zero violations on all 7 pages. T4 suite added. Audit logged 012–018 (unsourced stats and funding figures, placeholder founder card, overclaims).
