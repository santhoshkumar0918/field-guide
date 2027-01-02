# Visual & Interaction Design System

Field Guide uses a calm, high-craft editorial aesthetic inspired by **Distill.pub** and **Stripe Press**, locked to **3 curated themes** with guaranteed WCAG 2.1 AA+ contrast.

**Design Governance Rule:** Never auto-invoke external third-party UI/UX skills by default, and never add custom color pickers or arbitrary theme generators. Only honor an explicit user request to override styling with another design skill, and even then preserve the 5-beat pedagogy, WCAG AA contrast, and reading clarity.

---

## 1. Three Token-Locked Editorial Themes (`data-theme`)

Apply `data-theme="paper" | "dark-lab" | "compact"` on `<html>` (and keep `:root` aligned to `paper` as SSR fallback).

### Theme A — Editorial Paper (`data-theme="paper"`, Default)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--fg-bg` | `#FAF9F6` | Warm archival paper canvas |
| **Primary Ink** | `--fg-ink` | `#141413` | Charcoal prose and headings |
| **Surface** | `--fg-surface` | `#F2F0EA` | Sidebar, callout cards, glossary drawer |
| **Muted Ink** | `--fg-muted` | `#57534E` | Captions, metadata, timestamps |
| **Border** | `--fg-border` | `#E5E2D9` | `1px` hairline layout rules |
| **Lab Sandbox** | `--fg-sandbox` | `#0F172A` | Dark slate frame for Toy Labs and `CodeLens` |
| **Lab Ink** | `--fg-sandbox-ink` | `#F8FAFC` | Primary text inside sandboxes |
| **Primary Accent** | `--fg-accent` | `#1D4ED8` | Active nav, buttons, glossary underlines, focus rings |
| **Semantic Pass** | `--fg-verified` | `#059669` | Completed lessons, passing invariants |
| **Semantic Warn** | `--fg-danger` | `#DC2626` | "Break It" fault states, violated invariants |

### Theme B — Dark Lab (`data-theme="dark-lab"`)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--fg-bg` | `#0B0F17` | Calm deep-slate reading canvas |
| **Primary Ink** | `--fg-ink` | `#E5E7EB` | Crisp off-white body copy |
| **Surface** | `--fg-surface` | `#131A26` | Sidebar, cards, glossary drawer |
| **Muted Ink** | `--fg-muted` | `#9CA3AF` | Captions, secondary labels |
| **Border** | `--fg-border` | `#1F2937` | `1px` subtle slate dividers |
| **Lab Sandbox** | `--fg-sandbox` | `#070A10` | Recessed obsidian frame for Toy Labs and `CodeLens` |
| **Lab Ink** | `--fg-sandbox-ink` | `#F8FAFC` | High-contrast sandbox text |
| **Primary Accent** | `--fg-accent` | `#60A5FA` | Accessible sky-cobalt accent |
| **Semantic Pass** | `--fg-verified` | `#34D399` | Accessible emerald verified state |
| **Semantic Warn** | `--fg-danger` | `#F87171` | Accessible vermilion fault state |

### Theme C — Compact Reference (`data-theme="compact"`)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--fg-bg` | `#FFFFFF` | Crisp white reference canvas |
| **Primary Ink** | `--fg-ink` | `#111827` | High-contrast ink |
| **Surface** | `--fg-surface` | `#F3F4F6` | Cool neutral sidebar and cards |
| **Muted Ink** | `--fg-muted` | `#4B5563` | Dense metadata labels |
| **Border** | `--fg-border` | `#E5E7EB` | Hairline borders |
| **Lab Sandbox** | `--fg-sandbox` | `#0F172A` | Dark slate sandboxes |
| **Lab Ink** | `--fg-sandbox-ink` | `#F8FAFC` | Sandbox text |
| **Primary Accent** | `--fg-accent` | `#1D4ED8` | Cobalt links and active state |
| **Semantic Pass** | `--fg-verified` | `#059669` | Verified state |
| **Semantic Warn** | `--fg-danger` | `#DC2626` | Fault state |

**Compact Reference Typography & Measure Overrides:**
- Reading measure widens from `max-w-[72ch]` to `max-w-[82ch]` (`--fg-measure: 82ch`).
- Vertical margins and line-height tighten (`1.62` line-height, tighter heading/paragraph spacing).
- Sans-first headings (`Inter`) paired with `JetBrains Mono` for dense technical scanning.

All foreground/background pairings across all 3 themes must satisfy **WCAG 2.1 AA** (`>= 4.5:1` for body text, `>= 3:1` for large headings and UI borders).

---

## 2. Typography (`next/font/google`)

Load all three typefaces in `src/app/layout.tsx` via `next/font/google` and bind them to CSS variables consumed in `globals.css`:
1. **`Newsreader`** (`--font-newsreader` / `--font-serif`) — Lesson titles and editorial section headings in `paper` and `dark-lab`.
2. **`Inter`** (`--font-inter` / `--font-sans`) — Reading prose (`1.0625rem`, `line-height: 1.72` default; sans headings in `compact`).
3. **`JetBrains Mono`** (`--font-jetbrains-mono` / `--font-mono`) — Code, inline identifiers, CLI flags, and numeric readouts.

**Mandatory Rules:**
- Apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) to every slider readout, step counter, timing badge, and progress counter.
- Wrap inline CLI flags in `whitespace-nowrap` (e.g., `<code className="whitespace-nowrap">--disable-git</code>`) inside navigation and callouts.

---

## 3. Spatial Layout & Runtime Theme Switcher

```text
┌───────────────────┬─────────────────────────────────────────┬──────────────────┐
│ Collapsible       │  Main Reading Column                    │ Desktop Mini-TOC │
│ Left Sidebar      │  Prose: 72ch (82ch in compact)          │ (xl:sticky)      │
│ (w-72, pb-16)     │  Lab Breakout: max-w-4xl                │                  │
│                   │                                         │  Beat 1: Hook    │
│ • Studio Title    │  [Beat 1] Intuition & Deep Theory       │  Beat 2: Map     │
│ • Theme Pill A/B/C│  [Beat 2] Mental Map + Mermaid          │  Beat 3: Labs    │
│ • Progress Bar    │  [Beat 3] Toy Labs + "Break It" Lab     │  Beat 4: Code    │
│ • Lesson List     │  [Beat 4] Code / Equation Lens          │  Beat 5: Check   │
│ • Glossary Trigger│  [Beat 5] Socratic Checkpoint (non-gated│                  │
└───────────────────┴─────────────────────────────────────────┴──────────────────┘
```

- **Sticky Safety (`overflow-x: clip`):** Use `overflow-x: clip` (never `overflow-x: hidden`) on `html`, `body`, and layout wrappers so `xl:sticky` mini-TOC and mobile headers work reliably.
- **Next.js Dev Badge Clearance (`pb-16`):** Keep `pb-16` on the left sidebar scroll container so the bottom-left Next.js dev indicator never overlaps the final lesson link or Glossary trigger.
- **Runtime Theme Switcher Pill:** Include a compact 3-way pill (`Paper` / `Dark` / `Compact`) in the Sidebar/header that updates `document.documentElement.dataset.theme` and persists to `localStorage` strictly inside `useEffect` with a `mounted` guard (defaulting to the user's chosen `A`/`B`/`C` theme).

---

## 4. Field Glossary Drawer & Accessibility

- **Glossary Drawer:** Slide-over right drawer (`w-full max-w-md`) using `--fg-surface` and `--fg-border`, instant keyword search, category pills, `Escape` key close, and `role="dialog"`.
- **Purposeful Motion & `prefers-reduced-motion`:** Use subtle `framer-motion` springs (`stiffness: 320, damping: 30`) and honor `useReducedMotion()` plus `@media (prefers-reduced-motion: reduce)`.
- **Focus & Live Regions:** Visible `2px solid var(--fg-accent)` `:focus-visible` outlines and `aria-live="polite"` on `SocraticCheck` and "Break It" lab status banners.
