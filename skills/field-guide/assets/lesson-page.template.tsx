import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LESSON_REGISTRY, getLessonBySlug } from "@/lessons/registry";

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LESSON_REGISTRY.map((entry) => ({
    slug: entry.meta.slug,
  }));
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getLessonBySlug(slug);

  if (!entry) {
    return { title: "Lesson Not Found" };
  }

  return {
    title: `${entry.meta.number}. ${entry.meta.title}`,
    description: entry.meta.subtitle,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const entry = getLessonBySlug(slug);

  if (!entry) {
    notFound();
  }

  const LessonComponent = entry.Component;

  // Wrap LessonComponent in your client LessonShell + GlossaryDrawer provider if not wrapped inside the lesson itself.
  return <LessonComponent />;
}
