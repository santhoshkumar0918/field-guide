# Studio Component Contracts

Implement these shared components under `src/components/` using the types from `src/lib/types.ts`. Keep components client-only (`"use client"`) where browser state, `framer-motion`, or Mermaid DOM rendering is required, and guard all `localStorage` access inside `useEffect`.

---

## 1. `LessonShell` (`src/components/LessonShell.tsx`)

Top-level shell wrapping every lesson page.

```ts
export interface LessonShellProps {
  lesson: LessonMeta;
  allLessons: LessonMeta[];
  tocItems: Array<{ id: string; label: string; beat: 1 | 2 | 3 | 4 | 5 }>;
  completedSlugs: string[];
  onOpenGlossary: (termId?: string) => void;
  children: React.ReactNode;
}
```

**Requirements:**
- Left collapsible sidebar (`w-72`, `pb-16` bottom clearance) displaying studio title, completion meter (`N / Total` with `tabular-nums`), ordered lesson links, and Glossary button.
- Outer layout container uses `overflow-x: clip` (never `overflow-x: hidden`).
- Main reading column renders lesson header (Beat badge, `Newsreader` title, estimated read/lab minutes, prerequisites) and `children` (`max-w-[72ch]` prose / `max-w-4xl` labs).
- Desktop `xl:` sticky right mini-TOC highlighting the active section via `IntersectionObserver`.
- Bottom previous/next lesson navigation footer.

---

## 2. `MermaidDiagram` (`src/components/MermaidDiagram.tsx`)

Safe, deterministic client renderer for Mermaid diagrams.

```ts
export interface MermaidDiagramProps {
  chart: string;
  caption?: string;
  id?: string;
}
```

**Security & Rendering Rules (Strict):**
- Initialize Mermaid **once** with:
  ```ts
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      background: "#FAF9F6",
      primaryColor: "#F2F0EA",
      primaryTextColor: "#141413",
      primaryBorderColor: "#1D4ED8",
      lineColor: "#57534E",
      secondaryColor: "#E5E2D9",
      tertiaryColor: "#FAF9F6",
      fontFamily: "var(--font-sans), sans-serif",
    },
  });
  ```
- **Never** set `securityLevel: "loose"` or interpolate raw user input into diagram strings.
- Render via `mermaid.render(uniqueId, chart)` inside `useEffect` and inject the returned sanitized SVG safely into a ref container (or display a clean fallback `<pre>` block if syntax fails, never crashing the page).
- Wrap in a `max-w-4xl` figure card (`#F2F0EA` border `#E5E2D9`) with an optional italicized caption below.

---

## 3. `CodeLens` (`src/components/CodeLens.tsx`)

Interactive code or equation inspector with clickable line annotations.

```ts
export interface CodeLensProps {
  title: string;
  language: string;
  sourcePath?: string;
  code: string;
  annotations: AnnotatedLine[];
}
```

**Requirements:**
- Dark slate frame (`#0F172A` background, `#F8FAFC` text, `JetBrains Mono` with `tabular-nums` line numbers).
- Displays `sourcePath` badge (verified path/line range from studied source, or `"Derivation"` for math).
- Clicking any annotated line range (or its pill selector beside the code) highlights the target lines (`startLine`..`endLine`) and reveals the annotation card showing:
  - Title & rule summary.
  - *"Why it matters / What breaks if altered."*
- Includes a copy-to-clipboard button with transient `"Copied"` feedback.

---

## 4. `SocraticCheck` (`src/components/SocraticCheck.tsx`)

Attempt-first comprehension checkpoint with progressive hints and devil's-advocate prompt.

```ts
export interface SocraticCheckProps {
  lessonSlug: string;
  questions: SocraticQuestion[];
  isCompleted: boolean;
  onToggleComplete: (slug: string) => void;
}
```

**Requirements:**
- **No spoiling on initial render:** Options start unselected; explanation stays hidden until the learner submits an answer.
- **Progressive Hints:** Reveal hints one level at a time (`Show Hint 1 of N`) rather than dumping all hints at once.
- **Feedback (`aria-live="polite"`):** Clearly distinguish incorrect attempts (nudge toward the violated invariant without shutting down exploration) from correct answers (confirm reasoning + unlock **Devil's Advocate**: *"Why wouldn't `<alternative>` work instead?"*).
- **Lesson Completion:** Button to mark/unmark the lesson complete, synced to `localStorage` via `useStudioProgress`.

---

## 5. `GlossaryDrawer` & `Term` (`src/components/GlossaryDrawer.tsx`, `src/components/Term.tsx`)

```ts
export interface GlossaryDrawerProps {
  isOpen: boolean;
  terms: GlossaryTerm[];
  activeTermId?: string | null;
  onClose: () => void;
}

export interface TermProps {
  id: string;
  children?: React.ReactNode;
  onSelect: (id: string) => void;
}
```

**Requirements:**
- Target **25–35 glossary terms** across a full studio (or 5–8 new terms when appending a lesson).
- `<Term id="..." />` renders an understated dotted cobalt underline (`decoration-[#1D4ED8]/50 underline-offset-4`) that opens `GlossaryDrawer` scrolled directly to that term.
- `GlossaryDrawer` traps/manages focus cleanly, closes on `Escape`, filters instantaneously by search text and `GlossaryCategory`, and displays each term's plain-English summary, deeper note, and related lesson link.

---

## 6. `useStudioProgress` (`src/lib/useStudioProgress.ts`)

Hydration-safe persistence hook:
- Initializes state with deterministic empty defaults (`completedSlugs: []`, `checkpoints: {}`, `mounted: false`) during SSR and initial client render.
- Reads `localStorage` under a studio-scoped key (e.g., `field-guide:<studio-slug>:v1`) inside `useEffect`, setting `mounted: true`.
- Stores **only** non-sensitive learning progress (completed lesson slugs and checkpoint state). Never store PII, tokens, or raw source payloads.

---

## 7. Routing & Next.js 15/16 Contract

All internal lesson routing must obey these invariants to prevent runtime 404s after `next build`:

- **Exact Route Path:** Always place the dynamic lesson route at `src/app/lessons/[slug]/page.tsx` (plural `lessons/`, dynamic segment named `slug`—never `lesson/` or `[id]`).
- **Async `params` Signature:** In Next.js 15/16 App Router, `params` is a `Promise`:
  ```ts
  interface LessonPageProps {
    params: Promise<{ slug: string }>;
  }

  export async function generateMetadata({ params }: LessonPageProps) {
    const { slug } = await params;
    // ...
  }

  export default async function LessonPage({ params }: LessonPageProps) {
    const { slug } = await params;
    // ...
  }
  ```
- **Static Params Export:** Export `generateStaticParams()` in `src/app/lessons/[slug]/page.tsx` returning `LESSON_REGISTRY.map((entry) => ({ slug: entry.meta.slug }))`.
- **Single Source of Truth (`lessonHref`):** Export `lessonHref(slug: string)` returning `` `/lessons/${slug}` `` from `src/lessons/registry.ts`. All Syllabus cards, Sidebar links, Prev/Next buttons, and `GlossaryDrawer` "Jump to lesson" links **must** call `lessonHref(...)`—never hand-type `/lessons/...` URL strings.
- **Branded `not-found.tsx`:** Create `src/app/not-found.tsx` styled with the studio's `--fg-bg`, `--fg-ink`, `--fg-surface`, `--fg-border`, and `--fg-accent` tokens and a link back to `/`.
- **Glossary Slug Integrity:** Any `lessonSlug` (or `relatedLessonSlug`) in `src/data/glossary.ts` used for "Jump to lesson" links must match an existing `meta.slug` in `src/lessons/registry.ts` (prefer deriving a `LessonSlug` union type from the registry).
