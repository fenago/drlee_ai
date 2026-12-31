// CourseLabs.io is DrLee.ai's hands-on lab platform. This reads its public catalog (no key needed)
// and says which CourseLabs courses go with which masterclass, so each side points to the other.

export const COURSELABS = "https://courselabs.io";

export interface LabCourse {
  slug: string;
  title: string;
  subtitle: string;
  level: string;
  tags: string[];
  cover_image_url: string;
  price_cents: number;
  lab_count: number;
  duration_minutes: number;
}

/** The labs that go with each masterclass, best match first. Slugs on the right are CourseLabs course slugs. */
export const labsFor: Record<string, string[]> = {
  "claude-code-from-zero": ["claude-code-from-the-command-line", "claude-master-class"],
  "the-10x-developer": ["claude-code-from-the-command-line", "claude-skills-plugins-master-class"],
  "make-the-agent-finish-the-job": ["claude-code-from-the-command-line", "codex-masterclass"],
  "decode-any-codebase": ["claude-code-from-the-command-line", "codex-masterclass"],
  "ship-ready-ai-development": ["claude-code-from-the-command-line", "codex-masterclass"],
  "put-claude-on-the-payroll": ["cognition-economy", "claude-cowork-master-class", "claude-master-class"],
  "make-copilot-earn-its-seat": ["copilot-chat-master-class"],
  "agentic-sdk": ["cognition-economy", "claude-skills-plugins-master-class"],
  "ai-projects-for-small-businesses": ["cognition-economy", "claude-cowork-master-class", "claude-master-class"],
  "agent-playbook": ["claude-skills-plugins-master-class", "claude-code-from-the-command-line"],
  "context-engine": ["claude-skills-plugins-master-class"],
  "ai-for-decision-makers": ["ai-for-decision-makers", "cognition-economy"],
  "worth-building": ["cognition-economy"],
  "vibe-marketing": ["cognition-economy", "claude-cowork-master-class"],
  "get-traffic-to-your-app": ["claude-skills-plugins-master-class", "claude-master-class"],
  "cancel-your-subscriptions": ["claude-code-from-the-command-line", "codex-masterclass"],
  "ai-red-team": ["pentest", "nmap-network-scanning"],
  "large-language-models": ["natural-language-processing"],
  "teach-it-by-example": ["computer-vision", "natural-language-processing"],
  "the-phone-that-sees-hears-and-remembers": ["computer-vision"],
};

/** A link to a course on CourseLabs, tagged so CourseLabs can see that DrLee.ai sent the visit. */
export const labLink = (slug: string, from = "labs") =>
  `${COURSELABS}/catalog?program=${encodeURIComponent(slug)}&utm_source=drlee.ai&utm_medium=referral&utm_campaign=${encodeURIComponent(from)}`;

export const catalogLink = (from = "labs") => `${COURSELABS}/catalog?utm_source=drlee.ai&utm_medium=referral&utm_campaign=${encodeURIComponent(from)}`;

/** The free Claude Code usage checker on CourseLabs. No sign-up, nothing to install. */
export const checkerLink = (from = "labs") => `${COURSELABS}/tools/claude-code-limit/?utm_source=drlee.ai&utm_medium=referral&utm_campaign=${encodeURIComponent(from)}`;

export const hours = (m: number) => (m < 90 ? `${m} minutes` : `${Math.round(m / 60)} hours`);
export const labPrice = (c: number) => (c ? `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0 })}` : "Free");

/** The live CourseLabs catalog, refreshed at most hourly. An empty list if CourseLabs doesn't answer, so a page never breaks over it. */
export async function labCourses(): Promise<LabCourse[]> {
  try {
    const r = await fetch(`${COURSELABS}/api/public/catalog`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return [];
    const d: { courses?: LabCourse[] } = await r.json();
    return (d.courses ?? []).filter((c) => c.slug && c.title);
  } catch {
    return [];
  }
}
