import type { ComponentType } from "react";
import type { LessonMeta } from "@/lib/types";

export interface LessonRegistryEntry {
  meta: LessonMeta;
  Component: ComponentType;
  toc: Array<{
    id: string;
    label: string;
    beat: 1 | 2 | 3 | 4 | 5;
  }>;
}

/**
 * 2-Minute Lesson Extensibility Contract:
 * To append Lesson N+1:
 *   1. Create `src/lessons/NN-<slug>.tsx` exporting `lessonMeta`, `lessonToc`, and default component.
 *   2. Import it below and append one entry to `LESSON_REGISTRY`.
 *   3. Add any new domain terms to `src/data/glossary.ts`.
 */
export const LESSON_REGISTRY: LessonRegistryEntry[] = [
  // Example:
  // {
  //   meta: lesson01Meta,
  //   Component: Lesson01Component,
  //   toc: lesson01Toc,
  // },
];

/**
 * Single source of truth for internal lesson links.
 * Always use `lessonHref(slug)` in Syllabus cards, Sidebar, Prev/Next, and GlossaryDrawer.
 */
export function lessonHref(slug: string): string {
  return `/lessons/${slug}`;
}

export function getLessonBySlug(slug: string): LessonRegistryEntry | undefined {
  return LESSON_REGISTRY.find((entry) => entry.meta.slug === slug);
}

export function getAllLessonMeta(): LessonMeta[] {
  return LESSON_REGISTRY.map((entry) => entry.meta);
}

/*
 * Required in src/app/lessons/[slug]/page.tsx:
 *
 * export function generateStaticParams() {
 *   return LESSON_REGISTRY.map((entry) => ({ slug: entry.meta.slug }));
 * }
 */
