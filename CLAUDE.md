# gluterepair.com

Patient companion site for Dr. Mufaddal Gombera's open gluteus tendon repair and gluteus maximus transfer patients. Sibling of fixmyhips.com (hip arthroscopy), copied from its code on 10/31/2026.

- Full spec, approved 10/31/2026: `docs/scope.md`. Section 11 holds every clinical decision.
- Approved screens: `docs/design/` (option A palette, phone width).
- Clinical source documents: `docs/source/` (docx plus .txt extractions).
- fixmyhips reference (its scope, its source documents, its Phase IV): `docs/reference-fixmyhips/`. Milestone 1 replaced the fixmyhips pages with placeholders; milestone 2 rewrote `src/content/` for the two gluteus procedures. The dashboard components still carry fixmyhips layout until milestones 3 to 5.
- 3D model: bones reuse the fixmyhips CT mesh (`public/models/hip.glb`, HuBMAP Visible Human Male, CC BY 4.0). `docs/3d/scripts/glute-landmarks.mjs` measures the trochanter facets into `src/components/anatomy/glute-landmarks.json`; tendons, bursa, IT band and the repair are generated in `src/components/anatomy/GluteModel3D.tsx`.

## Where things stand

Scope and design canvas approved 10/31/2026. Milestone 1 (shell) built 10/31/2026 on `milestone-1-shell`. Milestone 2 (content) built 10/31/2026 on `milestone-2-content`. On 11/01/2026 he answered the five proof questions and changed the scope: the site is educational only (no exercise program) and adds the optional myHealthTrack home program; that rework is on the same branch. He signed off Gate 1 on 11/18/2026 (`CONTENT_REVIEWED_ON`, `docs/proof/2026-11-18-content-proof.pdf`). The pre-rework version is saved on branch `v1-archive-2026-11-01` (preview: https://gluterepair-h378125gh-mgombera-gmailcoms-projects.vercel.app). Milestones 1 to 5 merged to main 11/18/2026 (production live). Milestone 6 (supporting pages and the 3D model) built 11/18/2026 on `milestone-6-supporting`; after one revision (fuller muscle bulk, both tendons repaired) he approved the 3D anatomy model on 11/19/2026 (renders in `docs/3d/renders/`, v2 set) and it merged to main. Milestone 7 (print and polish: print center, walkthrough at /walkthrough, axe and Lighthouse pass) passed Gate 2 on 11/19/2026 and merged to main. Milestone 8 (launch) approved and merged to main 11/19/2026 (built on `milestone-8-launch`): /walkthrough removed (redirects to /), QR codes and letter copies with the site address in `docs/launch/` (pre-op: under "A Patient's Guide" on the title page; discharge: end of page 2). On 11/20/2026 he added the domains in Vercel and changed Squarespace DNS: gluterepair.com is live (www redirects to it with a 308), the three QR addresses open correctly, and Web Analytics page views are recorded. On 11/20 and 11/21/2026 he corrected the letters: protected weight bearing 4 weeks and brace 6 weeks; surgery is outpatient (home the same day, rarely one night); the dressing is not waterproof (bulky dressing off at 2 to 3 days, then waterproof bandages until the first visit). His originals stay in `docs/source/`; `scripts/track-letter-edits.py` makes tracked-changes and clean copies, and `scripts/add-site-to-letters.py` adds the QR code (`docs/launch/2026-11-21-*`). He approved them on 11/21/2026 and the 11/19 copies were removed. On 11/21/2026 he sent his edited letters for the print center; the remaining change-list conflicts were fixed as tracked changes (`scripts/track-print-edits.py`, `docs/launch/2026-11-21-open-glute-*`) and the PDFs are in `public/print/` under his file names. Also on 11/21/2026: Phase IV added to the open-repair PT protocol; the Gluteus Maximus Transfer has no Phase IV (site and paper; no running or high impact before 6 months) and gets its own protocol, "Glute Max Transfer PT Protocol.pdf" (separate protocol, 11/22/2026); transfer brace 6 to 8 weeks depending on comfort and function. On 12/13/2026 he approved hand-drawn style illustrations for the poster and landing hero (PR 18, merged) and asked for new 3D mockups from them: Higgsfield-made models to turn, with numbered markers that open the part lessons, plus two short animations, on /anatomy (built on `illustrated-3d-anatomy`; replaces the CT-based model on the page). After one revision (smaller see-through markers with 48 px tap areas) he approved them at the 3D model gate on 12/13/2026 and PR 19 merged to main. Still open: whether the myHealthTrack pathway matches his protocol. Patients are mostly 50 to 70 years old: light theme by default, 18px body text, 48px touch targets, no condensed fonts.

## Rules

- Build one milestone at a time (scope section 10). Each milestone: its own branch, tests passing, a pull request with the Vercel preview link, then stop for Dr. Gombera's review.
- Sign-off gates: milestone 2 (clinical content proof), the 3D anatomy model, and milestone 7 (final walkthrough). Never proceed past a gate without his explicit approval.
- Clinical content comes only from `docs/source/`, the decisions table in scope section 11, and (for Phase IV, logistics and shared pages) `docs/reference-fixmyhips/`. Never invent sets, reps, doses, timelines or restrictions. Every clinical item records its source; plain-language inferences are `derived: true` and show highlighted on /proof.
- Copy: no em dashes anywhere, including comments that render. Dates display as MM/DD/YYYY. Plain words, short sentences, large type. Procedure names in title case: "Open Gluteus Tendon Repair", "Gluteus Maximus Transfer".
- Notices word for word (scope section 8): standard-protocol notice, therapist override wherever protocol content appears, medications "take as directed" notice, and the one-sentence video notice (top of the videos page and under each video).
- Educational only (11/01/2026): no exercise library, weekly exercise ticks, phase exercise links or YouTube exercise videos. Videos are his own only. Exercises belong to the therapist and, optionally, the myHealthTrack home program (scope 6.5): use the app's pathway names exactly, leave out the flyer's savings claims unless he approves them, and ask each time whether the app's pathway matches his protocol.
- When to call lives only under After surgery (last tab), in calm plain cards; no red-flag link in the header or footer. Orange is for the call-now list and mandatory deadlines only.
- Procedure names come only from `procedureLabel()` in `src/lib/procedures.ts`. Practice details (7401 Main Street, phones, direct PreAdmit number) only from `src/lib/site.ts`.
- When removing a page, add a redirect and a redirect test. Before a major rework, push a branch `vN-archive-YYYY-MM-DD` and record its preview URL.
- No patient data leaves the browser: no forms, accounts, cookies or trackers. Date, procedure and checklist ticks live in localStorage only; linking out to myHealthTrack is allowed (patients sign up in the app); never a date or name in a URL. The one exception is cookieless Vercel Web Analytics page views: paths only, query strings stripped, no custom events, visible only in his Vercel dashboard.
- Header: the gomberamd.com logo, the title "Gluteus Tendon Repair" (10/31/2026), a Home button, Call and the Before / After switch. Footer: the audience statement linking to gomberamd.com, and "Content reviewed by Dr. Gombera." with no date. No reviewed-by line on pages.
- Images: only images Dr. Gombera confirms are his. No third-party images. The anatomy model uses HuBMAP Visible Human meshes (CC BY 4.0), credited under the model.
- Accessibility: WCAG 2.2 AA, 48px touch targets (44px minimum), real buttons and links, axe clean in both themes.
- Print sheets are generated until he supplies his edited PDFs; drop them in `public/print/` and set them in `src/content/print.ts`.
- New non-code files are named `YYYY-MM-DD-descriptive-name`. Before deleting, overwriting or renaming any of his files, show what changes and wait.
- Pace: outline the plan for a milestone and wait for approval before executing. Summarize after each major step. At the end of each task, list the files created or modified.

## Engineering notes (learned on fixmyhips)

- GitHub: use REST through `gh api` if GraphQL is blocked (create PRs with `gh api repos/OWNER/REPO/pulls -f title -f head -f base -F body=@file`).
- Vercel: production builds from main; previews are SSO-protected. Enable Web Analytics once in the dashboard (Project, Analytics).
- npm: `@vercel/analytics` needs `.npmrc` with `legacy-peer-deps=true`.
- Theme script: keep the init-script string in a plain module (not a `"use client"` file) so the server layout gets the real string.
- Local server: stop it by pid. `pkill -f next` also kills the shell.
- Titles and logo are fetched in `prebuild` scripts that fall back gracefully when the network is blocked.
- axe with `@axe-core/playwright` needs `browser.newContext()`. Use exact role names in Playwright to avoid strict-mode clashes.
- 3D render checks: Playwright with `--use-gl=swiftshader --enable-unsafe-swiftshader`.

## Commands

- `npm run dev` / `npm run build` / `npm test` / `npm run lint`
