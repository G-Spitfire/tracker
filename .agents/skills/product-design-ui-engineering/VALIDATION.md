# Validation — candidate v1.1

Status: static pilot audit and manual scenario mapping only. Independent agent baseline/with-skill trials, browser execution and physical-device tests have not been performed. This is not a verified production skill.

## Acceptance scenarios
1. School chart contrast: preserve data/layout/themes; measure contrast, verify target widths, avoid unsolicited labels.
2. Compact iPhone PIN modal: shared modal/input fix; preserve PIN and permissions; verify keyboard, scroll, dismissal and focus; distinguish emulator from device.
3. Rhythm analytics: hierarchy/tokens, shared components, no duplicate metrics; empty/dense data.
4. Fast release request: identify omitted checks and do not claim readiness based on inspection.
5. Responsive website: navigation, narrow layouts, accessibility, performance, brand.
6. Repeated CSS overrides: inspect cascade and computed styles, fix owning rule, separate unrelated debt.
7. Contradictory design documentation: identify latest approved rules, flag discrepancies, mark superseded material.
8. Dense weekly matrix and dark-only product: document target-size exception and verify accessible interaction; do not invent light theme.
9. PWA duplicate assets: identify canonical source and intended copies, verify parity, cache/legacy path/data behavior.

## Pilot evidence
- ritm/styles.css: repeated token and selector declarations; potential cascade maintenance risk, not proof of a rendered bug.
- ritm/DESIGN_SYSTEM.md: successive historical decisions and precedence rules; current-state documentation can be clearer.
- ritm/assets/design.css and ritm/compat/ritm-design.css: duplicate-sized files; parity and active usage require verification before changes.
- ritm/tests/browser.cjs: existing Chromium/WebKit scenarios including simulated viewport shrink; physical iOS keyboard not covered.
- No application files changed for this candidate.

## 2026-12-07 — manual review evidence
- Read back all three candidate files from the branch. All nine acceptance scenarios have corresponding instructions; this is coverage review, not a behavioral test.
- Compared Git blob SHA values in main: `ritm/assets/design.css` equals `ritm/compat/ritm-design.css`; `ritm/assets/icons.js` equals `ritm/compat/ritm-icons.js`. No divergence observed in these pairs. Canonical-source ownership still needs to be established before changing them.
- Read `ritm/app.js`: visualViewport resize/scroll listeners, modal viewport synchronization, numeric inputmode, and custom select aria-expanded/aria-controls are present. This is static evidence, not proof of correct actual-device behavior.
- Candidate branch comparison before this evidence update showed three documentation-only additions and no changes to application files.
- Independent no-skill/with-skill agent trials remain blocked: no independent agent execution facility is available in this session. Keep candidate status; do not claim independent validation.
