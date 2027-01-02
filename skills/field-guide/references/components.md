# Studio Component Contracts

Implement shared components under `src/components/` using the types in `src/lib/types.ts`. Guard all browser-only APIs (`localStorage`, clipboard, DOM refs) inside `useEffect` or event handlers.

---

## 1. `LessonShell` (`src/components/LessonShell.tsx`)

Top-level shell wrapping every lesson page.

```ts
export interface LessonShellProps {
  lesson: LessonMeta;
  allLessons: LessonMeta[];
  tocItems: Array<{ id: string; label: string; beat: 1 | 2 | 3 | 4 | 5 }>;
  completedSlugs: string[];
  activeTheme: StudioTheme;
  onChangeTheme: (theme: StudioTheme) => void;
  onOpenGlossary: (termId?: string) => void;
  children: React.ReactNode;
}
```

**Requirements:**
- Left collapsible sidebar (`w-72`, `pb-16` bottom clearance) displaying studio title, compact `Paper | Dark | Compact` theme switcher pill, completion meter (`N / Total` with `tabular-nums`), freely navigable lesson links (never locked), and Glossary button.
- Outer layout container uses `overflow-x: clip` (never `overflow-x: hidden`).
- Desktop `xl:` sticky right mini-TOC highlighting active sections via `IntersectionObserver`.
- Bottom previous/next navigation links using `lessonHref(slug)` from `src/lessons/registry.ts`.

---

## 2. `MermaidDiagram` (`src/components/MermaidDiagram.tsx`)

```ts
export interface MermaidDiagramProps {
  chart: string;
  caption?: string;
  followUpPrompt?: string;
  id?: string;
}
```

**Requirements:**
- Initialize Mermaid once with `startOnLoad: false` and `securityLevel: "strict"` (never `"loose"`), mapping `theme: "base"` variables to `--fg-*` tokens or active theme colors.
- Render via `mermaid.render(uniqueId, chart)` inside `useEffect` with a clean `<pre>` fallback on syntax error.
- Include `CopyPromptButton` in the caption bar so learners can ask their agent about the diagram.

---

## 3. `CodeLens` (`src/components/CodeLens.tsx`)

```ts
export interface CodeLensProps {
  title: string;
  language: string;
  sourcePath?: string;
  code: string;
  annotations: AnnotatedLine[];
  lessonLabel?: string;
}
```

**Requirements:**
- Sandbox frame (`--fg-sandbox` background, `--fg-sandbox-ink` text, `JetBrains Mono` with `tabular-nums` line numbers).
- Clicking any annotated range highlights `startLine..endLine` and shows what the code enforces, what breaks if altered, and a `CopyPromptButton` pre-filled with lesson + `sourcePath` + line context.

---

## 4. `SocraticCheck` (`src/components/SocraticCheck.tsx`)

```ts
export interface SocraticCheckProps {
  lessonSlug: string;
  lessonLabel?: string;
  questions: SocraticQuestion[];
  isCompleted: boolean;
  onToggleComplete: (slug: string) => void;
}
```

**Requirements:**
- Options start unselected; explanation stays hidden until submitted.
- Progressive hints revealed one level at a time (`Show Hint 1 of N`).
- `aria-live="polite"` feedback + **Devil's Advocate** follow-up + `CopyPromptButton`.
- Direct **"Mark Lesson Complete"** control synced to `localStorage` without gating access to any other lesson.

---

## 5. `CopyPromptButton` (`src/components/CopyPromptButton.tsx`)

Reusable zero-backend prompt helper placed inside `CodeLens` annotation panels, `MermaidDiagram` caption bars, `SocraticCheck` items, and optionally Toy Labs.

```ts
export interface CopyPromptButtonProps {
  prompt: string;
  label?: string;
}
```

**Requirements:**
- Copies `prompt` to `navigator.clipboard.writeText(...)` and shows transient `"Copied"` state for ~1.8s.
- Pre-contextualized format example:
  `I'm on Lesson 02 (src/engine.py:42) of my Micrograd Field Guide. Explain Value.backward() topological ordering using a tiny concrete example.`
- Zero network calls, zero API keys.

---

## 6. `MathBlock` & `MathInline` (`src/components/MathBlock.tsx`) — On-Demand `KaTeX`

Install `katex` and `@types/katex` **only** when the source contains non-trivial mathematical equations (papers, ML, cryptography/ZK, math). Import `katex/dist/katex.min.css` in `src/app/layout.tsx` only when `KaTeX` is installed.

```ts
export interface MathProps {
  expr: string;
  displayMode?: boolean;
}
```

**Strict XSS Security Rule:**
- Render inside `useEffect` into a `ref` element:
  ```ts
  katex.render(expr, containerRef.current, {
    displayMode,
    throwOnError: false,
    strict: "warn",
    trust: false,
  });
  ```
- **Never** use `dangerouslySetInnerHTML` and **never** set `trust: true` (blocks `\href{javascript:...}` and `\htmlData` XSS).

---

## 7. `GlossaryDrawer`, `Term` & `useStudioProgress`

- `GlossaryDrawer` (`isOpen`, `terms`, `activeTermId`, `onClose`): searchable slide-over drawer using `lessonHref(term.lessonSlug)` for "Jump to lesson" links.
- `Term` (`id`, `children`, `onSelect`): dotted accent underline linking into `GlossaryDrawer`.
- `useStudioProgress`: initializes deterministic defaults (`completedSlugs: []`, `checkpoints: {}`, `theme: defaultTheme`, `mounted: false`) during SSR, hydrates `localStorage` inside `useEffect`, and updates `document.documentElement.dataset.theme`.

---

## 8. Routing, Next.js 15/16 & Static Export Contract

All internal routing must obey these invariants to prevent runtime 404s:

- **Exact Route Path:** `src/app/lessons/[slug]/page.tsx` (plural `lessons/`, param named `slug`).
- **Async `params` Signature:** `params: Promise<{ slug: string }>` with `const { slug } = await params;` in both `generateMetadata` and `LessonPage`.
- **Static Params Export:** Export `generateStaticParams()` returning `LESSON_REGISTRY.map((entry) => ({ slug: entry.meta.slug }))`.
- **Single Source of Truth (`lessonHref`):** Export `lessonHref(slug: string)` returning `` `/lessons/${slug}` `` from `src/lessons/registry.ts` and use it everywhere (Syllabus cards, Sidebar, Prev/Next, `GlossaryDrawer`).
- **Branded `not-found.tsx`:** Create `src/app/not-found.tsx` styled with `--fg-*` tokens and a link back to `/`.
- **Glossary Slug Integrity:** Every `lessonSlug` in `src/data/glossary.ts` must match a registered `meta.slug` in `src/lessons/registry.ts`.
- **Static Export Mode (Optional):** When the user requests a static/deployable build, set `output: "export"`, `images: { unoptimized: true }`, and `trailingSlash: true` in `next.config.ts`. Verify `generateStaticParams()` covers every dynamic route and avoid server-only runtime APIs (`cookies()`, `headers()`, API routes, or Server Actions) so `bun run build` outputs a clean static `out/` directory.
