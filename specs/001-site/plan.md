# Plan 001: ilmarlopez.com v2

Status: **approved by Ilmar on 2026-11-24 (Phase 2)** and updated that day after the `f/` prototype was approved. v2 is launched; this is how work on it is run.
[Spec](spec.md) · [Motion](animations.md) · [Tasks](tasks.md) · [Evidence](measurements.md)

## 1. What this plan fixes

- **Basis.** The spec with Ilmar's decisions: photo in About (Q1), "View CV" in a new tab without `download` (Q2), a Hallmark pass for pieces without a reference (Q3). The visual source is [`design.md`](../../design.md).
- **Other questions** (spec 10.5): no Lenis (Q5), no GSAP (Q11, which supersedes Q4), ⌘K hint (Q6), no analytics (Q7), no notice on v1 (Q8), `/versions` dates (Q9), working tree (Q10) and PDF title (Q12) are settled.
- **Size.** 85 tasks in 9 milestones, about 66 h of agent work (sum of the estimates in `tasks.md`, without waiting for approvals). 73 tasks are the agent's, 2 Ilmar's and 10 shared. T-79 to T-83 were added after `f/` was approved, T-84 and T-85 after Ilmar tried the home page.
- **State (2026-12-24).** 13 tasks are open and 5 no longer apply; [tasks](tasks.md) gives each reason.

| Milestone | Content | Tasks | Estimate |
|---|---|---|---|
| M0 | Preparation and foundations | T-01 to T-14 | 9.8 h |
| M1 | v1 hosting | T-15 to T-17 | 2.3 h |
| M2 | Hallmark pass | T-18 to T-21 | 3.5 h |
| M3 | Static sections | T-22 to T-35, T-79, T-81, T-84, T-85 | 14.6 h |
| M4 | Interactions | T-36 to T-42, T-82 | 6.0 h |
| M5 | Pages, SEO and operations | T-43 to T-49 | 5.0 h |
| M6 | Motion | T-50 to T-62, T-80 | 11.3 h |
| M7 | Quality | T-63 to T-72, T-83 | 9.0 h |
| M8 | Launch | T-73 to T-78 | 4.5 h |

## 2. Branches and PRs

Every branch starts from `v2` and its PR targets `v2`. **`main`, `release/*` and tags are never touched directly**; `v2` → `main` is its own PR, and Ilmar merges it and creates the tags.

| Milestone | Branch | Exit gate |
|---|---|---|
| M0 | `feat/foundation` | Preview green; JS baseline recorded |
| M1 | None (dashboard operations) | `v1.ilmarlopez.com` serves v1 and MX and TXT records are unchanged |
| M2 | `feat/design-extension` | Ilmar approves each piece and `design.md` |
| M3 | `feat/sections` | Initial JS ≤ 120 KB gzip (T-33); `hallmark audit` without FAIL |
| M4 | `feat/interactions` | Keyboard suite green |
| M5 | `feat/pages-seo` | The 3 routes have real content |
| M6 | `feat/motion` | `/review-animations` with no open findings |
| M7 | `feat/quality` | Performance, accessibility and fidelity criteria met |
| M8 | `feat/launch` (T-73 to T-75), then `v2` → `main` (T-76) | Ilmar approves the launch checklist |

The `feat/pages-seo`, `feat/motion` and `feat/quality` branches were never created: that work arrived through the PRs of [spec 002](../002-features/spec.md).

Rules:

- One small commit per task, with Conventional Commits (for example `feat(hero): add static journey`), ticking its box in `tasks.md` in the same commit.
- After every push, re-read the PR description and update it if the scope changed.
- PRs and comments go through `gh` (no GitHub MCP).
- The agent opens PRs and **Ilmar merges them** (or explicitly delegates that step).
- No `push --force` or history rewriting. Never run `/hallmark redesign` on `release/*`.

## 3. Order and dependencies

- **Critical path:** M0 → M3 → M4 → M5 → M6 → M7 → M8.
- M6 (motion) does not start until M3 to M5 look right while static.
- Superseded: the schedule that interleaved M1 and M2 with M3 and listed tasks waiting on design. All of it is done except the CV menu (T-39), which still needs a design.

## 4. Approval points (the agent stops)

1. This plan.
2. Actions only Ilmar takes: upgrading Node (T-02), hosting secrets (T-13), DNS and domains (T-16), the iPhone test (T-71), launch and tags (T-77).
3. Superseded: confirming the new CV (done, T-03).
4. Approving each design piece and every change to `design.md` (T-18 to T-21).
5. **JS gate (T-33).** If the home passes 120 KB gzip, stop and propose options.
6. Any change to the motion table (T-50) or to the spec.
7. Superseded: `/versions` dates (T-75) are settled, as are Q5 and Q11.
8. Every PR merge.
9. The `v2` → `main` PR and the launch (T-76, T-77).

## 5. Definition of done

**A task** is done when its check ("Verifica" in `tasks.md`) passes and its box is ticked.

**A section** also passes these before the next one starts:

- Playwright captures at 375 and 1440px, light and dark, against the design.
- Local Lighthouse against `npm run preview`.
- `node .agents/skills/hallmark/scripts/sloplint.mjs app --render --url http://localhost:3000/` with `npm run dev` running.
- Anything that breaks a budget is fixed before moving on.

**A PR** is opened when:

- `npm run typecheck` passes, `npm run generate` produces HTML with real content on every route and `npm run verify` is green.
- `/hallmark audit app/` (report only) and `sloplint --render` show 0 FAIL. Each REFLEX is fixed or justified in the PR.
- The Cloudflare Pages preview has been reviewed.
- For motion changes, `/review-animations` has no open findings.
- The description summarizes scope, tasks closed and check results.

**Forbidden in any task:** installing the Impeccable skill or hooks (they create their own `DESIGN.md` and clash with Hallmark's; only its CLI is used), bringing back `.github/workflows/cd.yml`, naming employers' internal projects, inventing metrics, clients or links (use `TODO(ilmar): ...`), or writing secrets into the code.

## 6. Verification and evidence

- **Harness (T-11).** `scripts/verify/` with Playwright and axe. `npm run verify` runs every suite; each also runs alone as `verify:<name>`. The flight, card and stack criteria (AC-26 to AC-28) are covered by `verify:journey`, `verify:wow` and `verify:sections`. There is no `verify:keyboard` yet (T-64).
- **Evidence.** Results and decisions go in [`measurements.md`](measurements.md); raw JSON (Lighthouse, traces) goes in `.tmp/`, which is not committed.
- **How to measure** (spec 6):
  - Mobile Lighthouse with default throttling, **median of 5 runs** on a preview.
  - Initial JS: gzip sum of the scripts requested before any scroll or interaction.
  - INP: `web-vitals` with real interactions (clicking a tab, opening "Say hi", changing theme).
  - Superseded: pixel fidelity against `design/hallmark/f` (the prototype left the tree, T-67).
- **Documentation.** Before using a Nuxt, Tailwind, View Transitions or Web3Forms API, read its current documentation (Context7; Web3Forms' own docs).

## 7. Risk gates

| Gate | Task | Condition | If it fails | State |
|---|---|---|---|---|
| Local Node | T-02 | Node ≥ 22.22.3 | No local builds until solved | Passed |
| Previews for PRs to `v2` | T-13, T-14 | The PR gets a preview | Add `v2` as a deploy branch or rethink the PR flow | Passed; Cloudflare now previews every branch |
| JS budget | T-33 | ≤ 120 KB gzip | Stop and propose: more `hydrate-never`, deferred chunks, or a smaller critical path | Passed |
| v1 build | T-15 | Green build | Try another Node and the package manager of `yarn.lock`; then escalate to Ilmar | Passed |
| Hallmark pass | T-18 to T-21 | Approved by Ilmar | Blocks T-23, T-26, T-32, T-37, T-39, T-40, T-43 and T-44 | Open for the CV menu (T-39) and tokens (T-21) |
| LCP against M-01 | T-51 | Animation cost ≤ 100 ms | The `h1` appears without the mask; only the sentence and actions animate | Not run: M-01 not built |
| Flight performance | T-52, T-60, T-71 | No motion task > 50 ms; no defects on Safari or iPhone; INP not worse | Fewer visible planes, less perspective or `will-change`, or a static hero | **Open** (T-60, T-71) |
| Stack sizing | T-81, T-83 | AC-28: nothing cut at 12 widths × 4 projects | Adjust `--tag` and the `clamp`s first | Passed |

## 8. Assumptions

- **Estimates are ≤ 1 h per task.** A task that runs over is split, not stretched.
- **Hallmark passes** count only the first proposal. Iterations are extra time on that task and do not move the plan.
- **Skills** in `.agents/skills`: `hallmark`, `emil-design-eng`, `review-animations`, `choreograph` and `animation-performance`. `netlify-*` and `gsap-*` were removed.
- **Dependencies** are pinned in the lockfile. `typescript` stays on `~5.9.3` (RNF-11).
- **Spec changes** found while implementing are proposed to Ilmar, never applied unasked.

## 9. Traceability: requirement to tasks

Built from the labels in `tasks.md`. Every requirement, criterion and motion row of this spec up to M-20 has at least one task. M-21 to M-25 came with spec 002 and have none. A task that is listed is not necessarily done.

**Functional requirements**

```text
RF-01  T-33
RF-02  T-20 T-22 T-23 T-84 T-85
RF-03  T-24
RF-04  T-25 T-52 T-71
RF-05  T-10 T-18 T-26
RF-06  T-10 T-27 T-79
RF-07  T-10 T-29 T-30 T-71 T-81
RF-08  T-10 T-28
RF-09  T-10 T-31
RF-10  T-36 T-37 T-38 T-71 T-82
RF-11  T-10 T-20 T-24 T-31 T-39 T-47
RF-12  T-06 T-09 T-22
RF-13  T-20 T-40 T-41
RF-14  T-18 T-32
RF-15  T-19 T-43
RF-16  T-19 T-44
RF-17  T-57
RF-18  T-45 T-46
RF-19  T-70
RF-20  T-58 T-59 T-84 T-85
```

**Non-functional requirements**

```text
RNF-01  T-34 T-68
RNF-02  T-08 T-60 T-68
RNF-03  T-12 T-33 T-68
RNF-04  T-26
RNF-05  T-65
RNF-06  T-45 T-46
RNF-07  T-24 T-29
RNF-08  T-57 T-71
RNF-09  T-08
RNF-10  T-47
RNF-11  T-01 T-02 T-04
RNF-12  T-05 T-13
```

**Versioning**

```text
RV-01  T-15 T-16
RV-02  T-17
RV-03  T-13
RV-04  T-74 T-77
RV-05  T-10 T-48 T-75
RV-06  T-73
RV-07  T-03 T-73
RV-08  T-01 T-13 T-38
```

**Motion table**

```text
M-01  T-51
M-02  T-52
M-03  T-53
M-04  T-54
M-05  T-54
M-06  T-54
M-07  T-22
M-08  T-54
M-09  T-54
M-10  T-55
M-11  T-55
M-12  T-56
M-13  T-56
M-14  T-57
M-15  T-58
M-16  T-58 T-84
M-17  T-54 T-84 T-85
M-18  T-80
M-19  T-80
M-20  T-85
```

**Acceptance criteria**

```text
AC-01  T-05 T-11 T-33 T-43 T-44 T-49
AC-02  T-11 T-24 T-29 T-64
AC-03  T-11 T-24 T-34 T-63
AC-04  T-11 T-23 T-30 T-37 T-41 T-42 T-64 T-82
AC-05  T-11 T-51 T-52 T-53 T-55 T-56 T-64 T-80
AC-06  T-06 T-09 T-22 T-64
AC-07  T-38
AC-08  T-39 T-47
AC-09  T-40
AC-10  T-44
AC-11  T-43 T-48 T-75
AC-12  T-51 T-59 T-68 T-72
AC-13  T-12 T-30 T-33 T-36 T-41 T-55 T-68
AC-14  T-26
AC-15  T-11 T-21 T-65
AC-16  T-45 T-46
AC-17  T-25 T-34 T-35 T-66 T-67 T-72
AC-18  T-50 T-54 T-61 T-62
AC-19  T-69
AC-20  T-57 T-71
AC-21  T-58 T-59 T-84 T-85
AC-22  T-15 T-16 T-74 T-77
AC-23  T-03 T-14 T-77
AC-24  T-10 T-31 T-70
AC-25  T-47 T-70
AC-26  T-52 T-83
AC-27  T-79 T-80 T-83
AC-28  T-81 T-83
```

Reference defects are covered as follows: B1 in T-06, B2 and B7 in T-29, B3 and B6 in T-21, B4 in T-07, B5 in T-08, B9 in T-81. B8 is obsolete.
