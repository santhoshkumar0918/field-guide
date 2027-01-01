# Visual & Interaction Design System

Field Guide uses a calm, high-craft editorial aesthetic inspired by **Distill.pub** and **Stripe Press**: warm paper surfaces for reading, dark slate sandboxes for interactive labs, crisp semantic accents, and zero visual clutter.

---

## 1. 60-30-10 Color System

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **60% Canvas** | `--fg-bg` | `#FAF9F6` | Main reading surface (warm archival paper) |
| **60% Ink** | `--fg-ink` | `#141413` | Primary body copy and headings (deep charcoal) |
| **30% Surface** | `--fg-surface` | `#F2F0EA` | Sidebar, callout cards, glossary drawer, subtle dividers |
| **30% Muted Ink** | `--fg-muted` | `#57534E` | Captions, metadata, secondary labels, timestamps |
| **30% Border** | `--fg-border` | `#E5E2D9` | Hairline rules (`1px`) separating layout regions |
| **Lab Sandbox** | `--fg-sandbox` | `#0F172A` | Dark slate container for Toy Labs and `CodeLens` |
| **Lab Ink** | `--fg-sandbox-ink` | `#F8FAFC` | Primary text inside dark slate sandboxes |
| **10% Primary** | `--fg-accent` | `#1D4ED8` | Active nav state, primary buttons, glossary underlines, focus rings |
| **Semantic Pass** | `--fg-verified` | `#059669` | Completed lessons, passing invariants, verified checks |
| **Semantic Warn** | `--fg-danger` | `#DC2626` | Fault injection states, violated invariants, error banners |

All foreground/background pairings must meet **WCAG 2.1 AA** contrast (`>= 4.5:1` for body text, `>= 3:1` for large headings and UI borders).

---

## 2. Typography (`next/font/google`)

Load all three typefaces in `src/app/layout.tsx` using `next/font/google` and bind them to CSS variables consumed in `globals.css`:

1. **Display / Lesson Titles — `Newsreader`** (`--font-serif`)
   - Editorial warmth for `h1` lesson titles, section headers, and pull-quotes.
   - Tight tracking (`-0.02em`) on headings; generous line height (`1.2`).
2. **Body / UI — `Inter`** (`--font-sans`)
   - Clean reading prose (`1.0625rem` / `17px`, `line-height: 1.72`) and crisp sidebar/drawer controls.
3. **Code / Math / Live Readouts — `JetBrains Mono`** (`--font-mono`)
   - Code blocks, inline identifiers, CLI flags, and numeric counters.
   - **Mandatory `tabular-nums`** (`font-variant-numeric: tabular-nums`) on every slider readout, step counter, timing badge, and progress metric so numbers never jitter during animation.

**Inline CLI Flags Rule:** Always wrap inline command snippets and flags in `whitespace-nowrap` (e.g., `<code className="whitespace-nowrap">...</code>`) inside navigation and callouts so `--flag` tokens never split awkwardly across lines.

---

## 3. Spatial Layout & Shell Geometry

```text
┌───────────────────┬─────────────────────────────────────────┬──────────────────┐
│ Collapsible       │  Main Reading Column                    │ Desktop Mini-TOC │
│ Left Sidebar      │  Prose: max-w-[72ch]                    │ (xl:sticky)      │
│ (w-72, pb-16)     │  Lab Breakout: max-w-4xl                │                  │
│                   │                                         │  Beat 1: Hook    │
│ • Studio Title    │  [Beat 1] Intuition & Deep Theory       │  Beat 2: Map     │
│ • Progress Bar    │  [Beat 2] Mental Map + Mermaid          │  Beat 3: Labs    │
│ • Lesson List     │  [Beat 3] Interactive Toy Labs (slate)  │  Beat 4: Code    │
│ • Glossary Trigger│  [Beat 4] Code / Equation Lens (slate)  │  Beat 5: Check   │
│   (pb-16 clears   │  [Beat 5] Socratic Checkpoint           │                  │
│    Next.js badge) │                                         │                  │
└───────────────────┴─────────────────────────────────────────┴──────────────────┘
```

### Critical Layout Rules

- **Sticky Safety (`overflow-x: clip`):** Use `overflow-x: clip` (never `overflow-x: hidden`) on outer layout wrappers so `position: sticky` works reliably for the desktop `xl:` right-hand mini-TOC and mobile header bar.
- **Next.js Dev Badge Clearance (`pb-16`):** Keep `pb-16` bottom padding on the left sidebar scroll container so the fixed bottom-left Next.js dev indicator never overlaps the final lesson item or Glossary trigger.
- **Prose vs. Lab Widths:** Constrain prose paragraphs to `max-w-[72ch]` centered in the reading pane, while allowing Toy Labs, Mermaid diagrams, and `CodeLens` panels to expand up to `max-w-4xl` for breathing room.
- **Responsive Collapse:** On viewports below `lg`, collapse the left sidebar into a slide-over drawer toggled from a minimal sticky top bar; hide the right mini-TOC below `xl`.

---

## 4. Field Glossary Drawer

- **Trigger:** Accessible from both the left sidebar footer and any inline `<Term id="..." />` click.
- **Presentation:** Slide-over right drawer (`w-full max-w-md`) on `#F2F0EA` surface with `1px` `#E5E2D9` border and subtle backdrop dim.
- **Controls:**
  - Instant keyword search input (filters term name, short definition, and aliases).
  - Category filter pills (`All`, plus active domain categories such as `Core`, `Protocol`, `Math`, `Architecture`).
  - Auto-scrolls to and highlights the clicked term when opened via `<Term id="..." />`.

---

## 5. Motion & Accessibility Rules

1. **Purposeful `framer-motion`:** Use subtle springs (`stiffness: 320, damping: 30`) and short opacity/translate transitions (`0.18s–0.28s`) for state transitions, steppers, and drawer slides. Avoid gratuitous parallax or continuous background loops.
2. **Reduced Motion (`prefers-reduced-motion`):** Wrap root motion or check `useReducedMotion()` from `framer-motion` and include the CSS media query in `globals.css` so users with reduced motion preferences see instant state swaps without sweep animations.
3. **Keyboard & Screen Reader Support:**
   - Every custom toggle, tab, hint reveal, and drawer must be keyboard-reachable (`Tab`, `Enter`/`Space`, `Escape` to close drawers).
   - Provide `aria-expanded`, `aria-controls`, `role="dialog"` on the Glossary Drawer, and visible `:focus-visible` outlines in `#1D4ED8`.
   - Attach `aria-live="polite"` to `SocraticCheck` feedback and Toy Lab outcome banners.
