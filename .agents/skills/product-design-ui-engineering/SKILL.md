---
name: product-design-ui-engineering
description: Use when designing, reviewing, implementing or modifying websites, mobile interfaces, PWA screens, design systems, forms, charts or responsive components, especially when visual consistency, usability or iOS behavior is at risk.
---
# Product Design & UI Engineering — v1.1 (candidate)

## Principle
Make interfaces clear, calm, coherent and reliable. Existing product conventions outrank novelty. Preserve approved functionality and composition unless redesign is explicitly requested. More cards, colors, labels or animation do not inherently improve design.

## Workflow
1. Inspect brief, current screens, code, tokens, shared components and app-specific design documentation. Identify user task, primary action, constraints and affected states.
2. For new screens or redesign, define hierarchy, navigation, layout and interaction before implementation. Compare alternatives for consequential tradeoffs. For narrow fixes preserve unrelated decisions.
3. Reuse shared components and semantic tokens. If no system exists establish a small product-specific one.
4. Implement the smallest coherent change across affected instances; preserve data, permissions, calculations and unrelated behavior. Avoid unjustified dependencies.
5. Verify rendered UI, interactions and regression risks. Report evidence, failures and limitations; code inspection alone is not device verification.

## Visual system
- Use existing typography scale; fallback body 16–17 CSS px, secondary 13–14, section 18–20, page 24–28. Support long Russian labels and text enlargement; do not shrink merely to fit.
- Use existing spacing scale; fallback 4/8/12/16/24/32 CSS px. Consistent alignment, radii, borders, icon stroke. Prefer whitespace over decorative separators and nested cards.
- Define semantic surface, text, muted, border, accent, positive, warning, negative and focus tokens for each supported theme.
- Target WCAG 2.2 AA: ordinary text 4.5:1, large text 3:1, meaningful control boundaries and graphical objects 3:1 where applicable. Do not rely solely on hue. Visible focus.
- Make primary actions obvious. Use consistent icons, recognizable controls, accessible names for icon-only buttons. Target mobile hit areas 44×44 CSS px as project convention; document justified exceptions.
- Avoid gratuitous gradients, glass, shadows, badges, chips, duplicate labels, all-caps eyebrows, giant headings and decorative animations.

## Interaction and responsive behavior
- Design relevant normal, pressed, focus, disabled, loading, empty, error, success and overflow states. Preserve keyboard access, semantic HTML and reduced motion.
- Forms: labels, appropriate inputmode and autocomplete, local validation; replace rather than remove visible focus. Numeric keyboard for integer quantities, appropriate PIN inputs; preserve leading zeroes.
- iOS/PWA: safe areas, dynamic viewport and keyboard. Keep active fields and submit controls reachable; scroll modal content rather than clipping. Test native controls under each supported theme. Prefer native semantics; custom equivalents require keyboard and assistive-technology support. Prevent accidental selection on controls, not text input. Preserve zoom.
- Test narrow/wide layouts, long values, text resizing, supported landscape, browser and standalone PWA where available. Avoid fixed screen heights and hover-only behavior.
- Charts: show units, meaningful scales/time ranges, distinguish series and status without hue alone. Avoid duplicated KPIs, misleading axes and unexplained percentages. Readable labels, empty states and accessible data alternatives.
- Sites: navigation, information architecture, readability, meaningful calls to action, responsive media and layout stability.

## Design-system engineering (v1.1)
- Single source of truth: identify canonical tokens and component styles before changes. Reuse semantic variables; avoid new magic numbers and conflicting definitions. Generated compatibility copies are outputs, not independent sources.
- CSS hygiene: inspect cascade, specificity, load order and computed styles before fixing. Change the owning rule instead of appending another override when feasible. Do not undertake unrelated CSS refactors; report debt separately. Preserve intentional responsive and theme overrides.
- Living documentation: current approved rules must be unambiguous. Move superseded decisions to history or mark them clearly. If documentation, implementation and user decisions disagree, identify discrepancy and resolve against latest approved requirements; do not silently choose.
- Exceptions: document component, rationale, alternative considered and verification. Dense weekly matrix cells may be narrower than the project 44px target; preserve accessible interaction, check applicable WCAG target-size criteria and avoid adjacent mis-taps. Do not force unsupported themes into existing products.
- Compatibility: identify duplicate assets, manifests, entry points and service-worker caches; distinguish generated or legacy copies from active sources. Check parity using hashes or semantic comparisons when copies must match. Update required generated copies and cache versions together; preserve legacy URLs and stored data. Test from clean and previously installed PWA state when applicable.

## Project profile
Applies to School, Rhythm, My Mouthguard, Calendar and WordScene. Primary iPhone 14 Pro 393×852 CSS px; compact iPhone SE 2022 375×667 CSS px; 320px stress width. Actual browser height varies. Preserve approved themes, identity and app-specific design system. Understated functional iOS-inspired style. Pay attention to timers, grade indicators, chart contrast, PIN modals, date fields and keyboard overlap. No unsolicited explanatory labels, sticky headers, badges or feature changes. Protect profile permissions and calculations.

## Verification matrix
| Area | Evidence required |
|---|---|
| Visual | Before/after render at primary/compact widths, each supported theme; inspect clipping, hierarchy, alignment and long values |
| Interaction | Exercise changed controls, focus, keyboard, errors, empty states, dismissal and navigation |
| Accessibility | Measure affected contrast, names, focus, target size, status encoding and resizing |
| Regression | Run available tests; confirm storage, permissions, calculations and unaffected behavior |
| System | Confirm canonical token source, computed styles, doc agreement and required copy parity |
| iOS/PWA | Real Safari/standalone if available; otherwise explicitly label emulation and outstanding device checks |

## Audit output
For each finding: screen/component, observed evidence, severity, cause, proposed fix, verification. Critical = blocked task/security/data risk; high = major usability/accessibility; medium = consistency/readability; low = polish. Distinguish observed defects from hypotheses. Report scope, checks run, blockers and remaining risks. Never claim release readiness without evidence.

## References
Original synthesis, not copied from upstream skills.
- https://github.com/anthropics/skills/tree/main/skills/frontend-design
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- https://vercel.com/design/guidelines
- https://developer.apple.com/design/human-interface-guidelines/
- https://www.w3.org/TR/WCAG22/
