export type LessonStatus = "not_started" | "in_progress" | "completed";

export type StudioTheme = "paper" | "dark-lab" | "compact";

export type LearnerDepth = 1 | 2 | 3;

export interface LearnerProfile {
  background?: string;
  depth?: LearnerDepth;
  theme?: StudioTheme;
}

export interface LessonMeta {
  /** Zero-padded two-digit lesson number, e.g. "01". */
  number: string;
  /** URL slug used in /lessons/[slug], e.g. "state-machine-basics". */
  slug: string;
  /** Editorial title displayed in sidebar and lesson header. */
  title: string;
  /** One-sentence hook summarizing the core question this lesson answers. */
  subtitle: string;
  /** Estimated reading + toy-lab completion time in minutes. */
  estimatedMinutes: number;
  /** Optional prerequisite lesson slugs. */
  prerequisites?: string[];
  /** Key interactive labs included in Beat 3 for overview cards. */
  labTitles: string[];
}

export type GlossaryCategory =
  | "Core"
  | "Architecture"
  | "Protocol"
  | "Math"
  | "Performance"
  | "Security";

export interface GlossaryTerm {
  id: string;
  term: string;
  category: GlossaryCategory;
  shortDefinition: string;
  deeperNote?: string;
  aliases?: string[];
  /** Must match a valid meta.slug registered in src/lessons/registry.ts. */
  lessonSlug?: string;
}

export interface AnnotatedLine {
  id: string;
  startLine: number;
  endLine: number;
  label: string;
  explanation: string;
  whatBreaksIfRemoved: string;
}

export interface SocraticOption {
  id: string;
  label: string;
}

export interface SocraticQuestion {
  id: string;
  prompt: string;
  options: SocraticOption[];
  correctOptionId: string;
  hints: string[];
  explanation: string;
  devilsAdvocateQuestion: string;
  devilsAdvocateAnswer: string;
}

export interface StudioProgress {
  theme?: StudioTheme;
  completedSlugs: string[];
  checkpoints: Record<
    string,
    {
      selectedOptionId?: string;
      revealedHints: number;
      solved: boolean;
    }
  >;
}
