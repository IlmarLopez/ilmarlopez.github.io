# Specs

What the site must do, how it is built and what was measured. Visual rules live in [`design.md`](../design.md), and the release process in [`docs/versioning.md`](../docs/versioning.md).

| Document | Content |
|---|---|
| [001 · spec](001-portfolio-v2/spec.md) | Requirements and acceptance criteria of the v2 site |
| [001 · motion](001-portfolio-v2/motion.md) | Every animation: trigger, timing and reduced-motion behavior |
| [001 · plan](001-portfolio-v2/plan.md) | Branches, approval points and definition of done |
| [001 · tasks](001-portfolio-v2/tasks.md) | Each task and whether it was done |
| [001 · evidence](001-portfolio-v2/evidence.md) | Measurements and what is still untested |
| [002 · spec](002-enhancements/spec.md) | Features added after the launch, with their acceptance criteria |

Where 002 and 001 disagree, 002 is newer and wins.

## How to change them

- A new piece of work starts with a plan that Ilmar approves before the repo is edited.
- A large body of work gets its own folder, `NNN-short-name/`, with at least a `spec.md`.
- The documents describe the site as it is. Older wording stays in git history.

## Identifiers

Code, checks and commit messages cite these, so a number is never reused or changed. A retired item keeps its line and says what replaced it.

| Prefix | Meaning | Defined in |
|---|---|---|
| `O-` | Objective | 001 spec |
| `RF-`, `RNF-` | Functional and non-functional requirement | 001 spec |
| `RV-` | Versioning requirement | 001 spec |
| `AC-` | Acceptance criterion (001 below 100, 002 from 101) | both specs |
| `M-` | Animation | 001 motion |
| `T-` | Task | 001 tasks |
| `Q` | Question decided by Ilmar | 001 spec |
