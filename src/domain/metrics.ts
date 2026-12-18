/** Pure calculation of the methodology measures from data the infrastructure already read. */

export const SEVERITIES = ["Crítica", "Alta", "Media", "Baja", "Info"] as const;
export type Severity = (typeof SEVERITIES)[number];

/** A fix PR merged within this many days after a feat PR merge counts as rework of that change. */
export const FIX_WINDOW_DAYS = 14;

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/**
 * A decision counts as fixed when, ignoring bold marks, it starts with "Corregido" or with the owner's decision
 * ("Opción A (Diego, …)." / "Decisión de Diego (…): A.") followed by "Corregido".
 */
export function isFixed(decision: string): boolean {
  return /^(Corregido|(Opción|Decisión)[^.]{0,120}\.\s*Corregido)/.test(decision.replace(/\*+/g, "").trim());
}

/** One row of the findings table of a review.md. */
export interface Finding {
  change: string;
  severity: Severity;
  decision: string;
}

/** One section of a review.md. */
export interface Review {
  change: string;
  independent: "sí" | "parcial" | "no";
  findings: Finding[];
}

/** A merged pull request. Dates are ISO 8601. */
export interface PullRequest {
  number: number;
  branch: string;
  createdAt: string;
  mergedAt: string;
  additions: number;
  deletions: number;
  closesIssues: number[];
}

export interface Issue {
  number: number;
  createdAt: string;
}

export interface MetricsInput {
  reviews: Review[];
  pullRequests: PullRequest[];
  issues: Issue[];
}

export interface Metrics {
  leadTime: { count: number; medianHours: number | null };
  reviews: {
    count: number;
    findings: number;
    bySeverity: Record<Severity, number>;
    fixedPercent: number | null;
    independentPercent: number | null;
    highOrCriticalByChange: Record<string, number>;
  };
  fixPullRequests: { featCount: number; fixCount: number };
  prSize: { count: number; medianLines: number | null };
}

/** Median of the values; with an even count, the mean of the two central ones. Null when empty. */
export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const upper = sorted[mid] as number;
  return sorted.length % 2 === 1 ? upper : ((sorted[mid - 1] as number) + upper) / 2;
}

function percent(part: number, total: number): number | null {
  return total === 0 ? null : (part / total) * 100;
}

function leadTime(pullRequests: PullRequest[], issues: Issue[]): Metrics["leadTime"] {
  const created = new Map(issues.map((issue) => [issue.number, Date.parse(issue.createdAt)]));
  const hours: number[] = [];
  for (const pr of pullRequests) {
    const starts = pr.closesIssues.flatMap((number) => created.get(number) ?? []);
    if (starts.length === 0) continue;
    hours.push((Date.parse(pr.mergedAt) - Math.min(...starts)) / HOUR_MS);
  }
  return { count: hours.length, medianHours: median(hours) };
}

function reviewMetrics(reviews: Review[]): Metrics["reviews"] {
  const rows = reviews.flatMap((review) => review.findings);
  const bySeverity = Object.fromEntries(SEVERITIES.map((severity) => [severity, 0])) as Record<Severity, number>;
  const highOrCriticalByChange: Record<string, number> = {};
  for (const row of rows) {
    bySeverity[row.severity] += 1;
    if (row.severity === "Alta" || row.severity === "Crítica") {
      highOrCriticalByChange[row.change] = (highOrCriticalByChange[row.change] ?? 0) + 1;
    }
  }
  const fixed = rows.filter((row) => isFixed(row.decision)).length;
  const independent = reviews.filter((review) => review.independent === "sí").length;
  return {
    count: reviews.length,
    findings: rows.length,
    bySeverity,
    fixedPercent: percent(fixed, rows.length),
    independentPercent: percent(independent, reviews.length),
    highOrCriticalByChange,
  };
}

function fixPullRequests(pullRequests: PullRequest[]): Metrics["fixPullRequests"] {
  const featMerges = pullRequests.filter((pr) => pr.branch.startsWith("feat/")).map((pr) => Date.parse(pr.mergedAt));
  const windowMs = FIX_WINDOW_DAYS * DAY_MS;
  const fixes = pullRequests.filter((pr) => {
    if (!pr.branch.startsWith("fix/")) return false;
    const merged = Date.parse(pr.mergedAt);
    return featMerges.some((feat) => merged >= feat && merged - feat <= windowMs);
  });
  return { featCount: featMerges.length, fixCount: fixes.length };
}

export function computeMetrics(input: MetricsInput): Metrics {
  const lines = input.pullRequests.map((pr) => pr.additions + pr.deletions);
  return {
    leadTime: leadTime(input.pullRequests, input.issues),
    reviews: reviewMetrics(input.reviews),
    fixPullRequests: fixPullRequests(input.pullRequests),
    prSize: { count: lines.length, medianLines: median(lines) },
  };
}
