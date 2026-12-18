import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readIssues, readPullRequests, toIssues, toPullRequests } from "./github.ts";

const PR = {
  number: 66,
  headRefName: "feat/RQ-006-calidad-percibida-y-criterio",
  createdAt: "2026-10-31T10:00:00Z",
  mergedAt: "2026-10-31T15:30:00Z",
  additions: 120,
  deletions: 8,
  closingIssuesReferences: [{ number: 12, url: "https://example.test/12" }],
};

test("toPullRequests maps gh JSON to the domain type", () => {
  assert.deepEqual(toPullRequests([PR]), [
    {
      number: 66,
      branch: "feat/RQ-006-calidad-percibida-y-criterio",
      createdAt: "2026-10-31T10:00:00Z",
      mergedAt: "2026-10-31T15:30:00Z",
      additions: 120,
      deletions: 8,
      closesIssues: [12],
    },
  ]);
});

test("toPullRequests accepts a PR that closes no issue and an empty list", () => {
  assert.deepEqual(toPullRequests([{ ...PR, closingIssuesReferences: [] }])[0]?.closesIssues, []);
  assert.deepEqual(toPullRequests([]), []);
});

test("toPullRequests names the missing field", () => {
  const incomplete: Record<string, unknown> = { ...PR };
  delete incomplete["mergedAt"];
  assert.throws(() => toPullRequests([incomplete]), /pull request #0.*"mergedAt"/);
  assert.throws(() => toPullRequests([{ ...PR, closingIssuesReferences: undefined }]), /closingIssuesReferences/);
  assert.throws(() => toPullRequests([{ ...PR, additions: "9" }]), /"additions"/);
  assert.throws(() => toPullRequests({}), /expected a JSON array/);
  assert.throws(() => toPullRequests([null]), /expected an object/);
});

test("toIssues maps gh JSON to the domain type", () => {
  assert.deepEqual(toIssues([{ number: 12, createdAt: "2026-10-30T09:00:00Z", title: "ignored" }]), [
    { number: 12, createdAt: "2026-10-30T09:00:00Z" },
  ]);
});

test("toIssues names the missing field", () => {
  assert.throws(() => toIssues([{ number: 12 }]), /issue #0.*"createdAt"/);
  assert.throws(() => toIssues("nope"), /expected a JSON array/);
});

test("readPullRequests and readIssues return a reason, not an exception, outside a GitHub repository", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-nogh-"));
  try {
    for (const result of [readPullRequests(dir), readIssues(dir)]) {
      assert.equal(result.ok, false);
      if (!result.ok) assert.match(result.reason, /^gh (pr|issue) list failed/);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
