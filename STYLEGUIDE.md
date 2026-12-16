# Creators.app style guide

The shared rules live in [app/base.css](app/base.css). Feature styles are colocated with their React components. The desktop references are 1440 × 960 for authentication and 1440 × 1024 for most booking views.

## Color

| CSS variable | Value | Use |
| --- | --- | --- |
| --ink | #18171D | Primary buttons, headings and dark hero |
| --text | #353241 | Form labels and navigation |
| --muted | #5F5F69 | Supporting text |
| --line | #E2E0E6 | Control borders and dividers |
| --soft | #F5F6F9 | Sidebar, notes and date tiles |
| --purple | #592EFF | Profile completion, theme and keyboard focus |
| --error | #DB332E | Inline validation |

Use white for raised surfaces, #D94848 for destructive actions and #2E9260 for positive save feedback. Pair status colors with readable messages.

## Type and iconography

Geist Variable is the primary family. Inter appears on the placeholder landing page and profile labels. The preview can switch to Figtree, DM Sans or Urbanist. Font files are bundled locally. Use Phosphor line icons at 16px for navigation and 20px for prominent controls.

| Context | Size / line height | Weight |
| --- | --- | --- |
| Intro hero | 38 / 46 | 600 |
| Intro title | 28 / 36 | 600 |
| Dashboard title | 24 / 31 | 600 |
| Welcome title | 20 / 28 | 600 |
| Auth subheading | 18 / 28 | 500 |
| Auth body | 16 / 24 | 400 |
| Dashboard body | 14 / 18 | 400 |
| Compact controls | 13 / 17 | 500–600 |
| Helper text | 12 / 16 | 400 |

## Components and layout

- Center the authentication card at a maximum 560px width. Use a 24px radius, a 1px border and a 4px vertical shadow with 12px blur at 8% opacity. The profile card is 440px wide with a 16px radius.
- Use 56px authentication inputs, 48px primary actions and 42px social actions. Empty states disable submission. Invalid entries show inline feedback.
- Start with 4px spacing increments. Use 8–12px inside control groups, 16–24px between groups, 40px dashboard gutters and 48px authentication padding on desktop.
- The dashboard uses a 260px side rail, 266px for the intro, and a flexible content column. At 1100px and below the rail becomes a drawer. At 880px and below stack content and use a two-column metrics grid. At 560px and below reduce panel padding and allow action rows to wrap.
- Use native dialogs for blocking decisions and return focus to the trigger on close. Keep destructive actions explicit. The request detail drawer occupies the right edge and expands to the viewport on phones.
