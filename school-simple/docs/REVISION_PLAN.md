# Исторический план — завершённая ревизия 1.33.90

Не является действующим заданием. Текущие правила: README и UI_STANDARD.

# School revision — agreed plan

## Scope and acceptance

- Systematic targeted revision (B), not redesign; preserve six tiles, four tabs, palettes, Tetris and Collector 2.0 unchanged.
- Keep current achievement charge formula, quarter selector in settings, five-day weekly chart, forecast thresholds/copy and calendar tomorrow KPI.
- Per-child line selection: default overall only, migrate the existing global choice only for the active child; other child defaults to overall.
- Calendar date positions in the line chart, including a single-date series; empty mean and fifth-share show a dash.
- Consolidate pure analytics, remove obsolete homework update tracking, improve semantic text contrast without changing graphic palette, align connection dialog with current tokens.
- Update current documentation, distinguish historical decisions, version shell consistently, run all school unit and browser regression checks.
- Isolated branch from current main; PR for acceptance, no merge.

## Implementation plan

1. Red/green tests for absent grades, unequal date spacing and independent/invalid line masks. Extract pure date/grade calculations to analytics.js and wire into index.html; preserve existing formula tests.
2. Remove unreachable historical update UI/storage writes; preserve active notice logic. Validate regression tests and source diff.
3. Use separate text ink roles for semantic contrast, align connection dialog to current CSS tokens. Preserve layout and existing theme graphics; verify browser snapshots.
4. Update version, service worker, current README and UI standard; enable Tetris CI for school changes. Run unit suite and CI on the review branch.
