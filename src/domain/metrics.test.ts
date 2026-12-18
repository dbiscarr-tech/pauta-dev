import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  computeMetrics,
  isFixed,
  FIX_WINDOW_DAYS,
  median,
  type Finding,
  type Issue,
  type PullRequest,
  type Review,
} from "./metrics.ts";

function pr(number: number, branch: string, mergedAt: string, overrides: Partial<PullRequest> = {}): PullRequest {
  return { number, branch, createdAt: mergedAt, mergedAt, additions: 0, deletions: 0, closesIssues: [], ...overrides };
}

function finding(severity: Finding["severity"], decision: string, change = "rq-001"): Finding {
  return { change, severity, decision };
}

const EMPTY = { reviews: [], pullRequests: [], issues: [] };

test("median handles empty, single, odd and even inputs", () => {
  assert.equal(median([]), null);
  assert.equal(median([7]), 7);
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("no data yields zero counts and null measures", () => {
  const metrics = computeMetrics(EMPTY);
  assert.deepEqual(metrics.leadTime, { count: 0, medianHours: null });
  assert.equal(metrics.reviews.count, 0);
  assert.equal(metrics.reviews.fixedPercent, null);
  assert.equal(metrics.reviews.independentPercent, null);
  assert.deepEqual(metrics.reviews.highOrCriticalByChange, {});
  assert.deepEqual(metrics.fixPullRequests, { featCount: 0, fixCount: 0 });
  assert.deepEqual(metrics.prSize, { count: 0, medianLines: null });
});

test("lead time goes from issue creation to merge, using the oldest issue when a PR closes several", () => {
  const issues: Issue[] = [
    { number: 1, createdAt: "2026-01-01T00:00:00Z" },
    { number: 2, createdAt: "2026-01-01T12:00:00Z" },
  ];
  const single = computeMetrics({ ...EMPTY, issues, pullRequests: [pr(10, "feat/a", "2026-01-02T00:00:00Z", { closesIssues: [2] })] });
  assert.deepEqual(single.leadTime, { count: 1, medianHours: 12 });
  const several = computeMetrics({ ...EMPTY, issues, pullRequests: [pr(10, "feat/a", "2026-01-02T00:00:00Z", { closesIssues: [2, 1] })] });
  assert.deepEqual(several.leadTime, { count: 1, medianHours: 24 });
});

test("lead time ignores PRs that close no known issue and takes the median", () => {
  const issues: Issue[] = [
    { number: 1, createdAt: "2026-01-01T00:00:00Z" },
    { number: 2, createdAt: "2026-01-01T00:00:00Z" },
  ];
  const pullRequests = [
    pr(10, "feat/a", "2026-01-01T10:00:00Z", { closesIssues: [1] }),
    pr(11, "feat/b", "2026-01-01T20:00:00Z", { closesIssues: [2] }),
    pr(12, "feat/c", "2026-01-05T00:00:00Z", { closesIssues: [99] }),
    pr(13, "feat/d", "2026-01-06T00:00:00Z"),
  ];
  assert.deepEqual(computeMetrics({ ...EMPTY, issues, pullRequests }).leadTime, { count: 2, medianHours: 15 });
});

test("a review without findings counts as a review and keeps the fixed percentage null", () => {
  const reviews: Review[] = [{ change: "rq-001", independent: "sí", findings: [] }];
  const { reviews: result } = computeMetrics({ ...EMPTY, reviews });
  assert.equal(result.count, 1);
  assert.equal(result.findings, 0);
  assert.equal(result.fixedPercent, null);
  assert.equal(result.independentPercent, 100);
});

test("review percentages, severities and high or critical findings per change", () => {
  const reviews: Review[] = [
    {
      change: "rq-001",
      independent: "sí",
      findings: [finding("Alta", "Corregido (delegado)"), finding("Media", "Pendiente"), finding("Info", "Se deja como está: x")],
    },
    { change: "rq-002", independent: "parcial", findings: [finding("Crítica", "Corregido", "rq-002"), finding("Alta", "Corregido", "rq-002")] },
    { change: "rq-003", independent: "no", findings: [] },
    { change: "rq-004", independent: "no", findings: [finding("Baja", "Corregido", "rq-004")] },
  ];
  const { reviews: result } = computeMetrics({ ...EMPTY, reviews });
  assert.equal(result.count, 4);
  assert.equal(result.findings, 6);
  assert.deepEqual(result.bySeverity, { Crítica: 1, Alta: 2, Media: 1, Baja: 1, Info: 1 });
  assert.equal(result.fixedPercent, (4 / 6) * 100);
  assert.equal(result.independentPercent, 25);
  assert.deepEqual(result.highOrCriticalByChange, { "rq-001": 1, "rq-002": 2 });
});

test("a fix PR counts only within the window after a feat merge", () => {
  const feat = pr(1, "feat/a", "2026-01-01T00:00:00Z");
  const inside = pr(2, "fix/inside", `2026-01-${String(1 + FIX_WINDOW_DAYS).padStart(2, "0")}T00:00:00Z`);
  const outside = pr(3, "fix/outside", `2026-01-${String(1 + FIX_WINDOW_DAYS).padStart(2, "0")}T00:00:01Z`);
  const before = pr(4, "fix/before", "2025-12-31T23:59:59Z");
  const result = computeMetrics({ ...EMPTY, pullRequests: [feat, inside, outside, before] });
  assert.deepEqual(result.fixPullRequests, { featCount: 1, fixCount: 1 });
});

test("a fix PR near two feat merges is counted once", () => {
  const pullRequests = [
    pr(1, "feat/a", "2026-01-01T00:00:00Z"),
    pr(2, "feat/b", "2026-01-03T00:00:00Z"),
    pr(3, "fix/x", "2026-01-05T00:00:00Z"),
  ];
  assert.deepEqual(computeMetrics({ ...EMPTY, pullRequests }).fixPullRequests, { featCount: 2, fixCount: 1 });
});

test("PR size is additions plus deletions, as a median", () => {
  const pullRequests = [
    pr(1, "feat/a", "2026-01-01T00:00:00Z", { additions: 10, deletions: 5 }),
    pr(2, "feat/b", "2026-01-02T00:00:00Z", { additions: 100, deletions: 0 }),
  ];
  assert.deepEqual(computeMetrics({ ...EMPTY, pullRequests }).prSize, { count: 2, medianLines: 57.5 });
  assert.deepEqual(computeMetrics({ ...EMPTY, pullRequests: [pullRequests[0] as PullRequest] }).prSize, { count: 1, medianLines: 15 });
});

test("only a decision that starts with Corregido counts as fixed", () => {
  const metrics = computeMetrics({
    reviews: [{ change: "rq-001", independent: "sí", findings: [finding("Media", "Corregido (delegado)"), finding("Media", "Pendiente (antes Corregido)"), finding("Baja", "Se corrigió después")] }],
    pullRequests: [],
    issues: [],
  });
  assert.equal(metrics.reviews.fixedPercent, (1 / 3) * 100);
});

test("a decision in bold, or the owner's decision followed by Corregido, counts as fixed", () => {
  const fixed = [
    "**Corregido (delegado)** (2026-11-22, commit abc)",
    "**Opción A (Diego, 2026-12-05).** Corregido en `5f0eb05`",
    "**Decisión de Diego (2026-11-24): opción (a).** Corregido: `x`",
    "Corregido, por decisión de Diego",
  ];
  const notFixed = ["Pendiente", "**Se deja como está: no se sostiene.** Corregido no aplica", "Pendiente (antes Corregido)", "**Resuelto (Diego aprobó)**"];
  for (const decision of fixed) assert.equal(isFixed(decision), true, decision);
  for (const decision of notFixed) assert.equal(isFixed(decision), false, decision);
});
