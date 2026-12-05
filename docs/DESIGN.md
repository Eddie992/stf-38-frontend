# STF38 design: "Quiet UI"

Reference implementation: **Directory > Announcements**
(`src/components/Information/CommunicationCard.jsx`, `Announcements.css`).
Shared building blocks: `src/styles/quiet.css` (global, loaded in `main.jsx`).
Theme tokens: `src/index.css` (dark + light). Every colour must come from a token
so both themes work. Check both themes.

## Principles

1. **Content first, chrome second.** Titles and values are the brightest thing on
   screen. Labels, meta and icons are `--on-surface-muted`.
2. **Colour only carries meaning.** No coloured pills, coloured card borders,
   coloured backgrounds or blue body text. Status = a small coloured dot + plain
   text (`<Badge>` now renders this). Blue (`--primary`) is for focus rings, the
   active nav item and at most one primary action per screen.
3. **One container style.** `.q-panel` (surface, radius-xl, 1.25rem padding).
   No nested cards; inside a panel use rows separated by hairlines.
4. **Lists, not card stacks.** Use `.q-list` > `li` > `.q-row`. If a row opens
   something, the row itself is a `<button>`/`<Link>` with a `.q-chevron`;
   never a "View" / "Click to read more" link.
5. **Sub-tabs and filters inside a panel** use `.q-segmented` + `.q-segment`
   with `aria-pressed` (or `role="tab"` + `aria-selected`). Page-level tabs keep
   the existing underline `.tasks-tab` style.
6. **Banners** become `.q-notice` (neutral surface, small amber dot, ghost action).
7. **Tables** use `.q-table`: hairline rows, muted uppercase 0.68rem headers,
   tabular numbers, no coloured values.
8. **Dates** read naturally: `relativeDate()` from `src/utils/relativeDate.js`
   for recent items; full date in detail views.
9. **Empty states** are one muted sentence (`.q-empty`) that says what to do next.
10. **Buttons:** primary action `variant="black"` (neutral) unless it is THE action
    of the page; secondary `ghost`. Size `sm` inside panels.
11. **Accessibility:** clickable things are real buttons/links (keyboard works),
    visible `:focus-visible`, icon-only buttons have `aria-label`, contrast AA.
12. **Modals:** existing `.modal-*` classes; no blur (`backdrop-filter: none`).

## Building blocks (quiet.css)

| Class | Use |
|---|---|
| `.q-page`, `.q-page-header` | page wrapper + h1/p |
| `.q-panel`, `.q-panel-header`, `.q-panel-title`, `.q-count`, `.q-panel-actions` | container |
| `.q-link`, `.q-icon-btn` (+ `.spinning`) | "View all", refresh |
| `.q-segmented`, `.q-segment` | sub-tabs/filters |
| `.q-list`, `.q-row`, `.q-row-main`, `.q-row-title`, `.q-row-sub`, `.q-row-meta`, `.q-row-end`, `.q-chevron`, `.q-avatar`, `.q-overdue` | list rows |
| `.q-empty` | empty/loading text |
| `.q-table-wrap`, `.q-table`, `.q-num` | tables |
| `.q-notice`, `.q-notice-dot`, `.q-notice-text` | banners |
| `.q-stats`, `.q-stat-label`, `.q-stat-value` (`.muted`) | key/value stats |

## Do not change

- The dashboard **clock card** (greeting, live clock, Clock In/Out, break
  controls). The owner likes it as it is.
- Behaviour, API calls, routes, test ids/labels that tests rely on (run `npm test`).
