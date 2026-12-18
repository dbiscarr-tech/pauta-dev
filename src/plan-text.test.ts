import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { Action, Operation, Plan } from "./domain/plan.ts";
import { formatResult, writeSentence } from "./plan-text.ts";
import type { ApplyResult } from "./infrastructure/filesystem.ts";

const HOME = "/home/ana";

function op(action: Action, backup = false): Operation {
  return { dest: `${HOME}/.codex/AGENTS.md`, owners: ["codex"], action, reason: "test", ...(backup ? { backup: true } : {}) };
}

function planWith(operations: Operation[]): Plan {
  return { operations, blocked: [], warnings: [], manualSteps: [], manifest: {} as Plan["manifest"], manifestChanged: false, runKeys: [], sharedUpdates: [] };
}

test("the count sentence without copies says only how many files are written", () => {
  assert.equal(writeSentence(planWith([op("crear"), op("reemplazar")])), "2 files will be written.");
  assert.equal(writeSentence(planWith([op("crear")])), "1 file will be written.");
});

test("one copy is counted in the singular, next to the written files", () => {
  const plan = planWith([op("crear"), op("respaldar-y-reemplazar", true)]);
  assert.equal(writeSentence(plan), "2 files will be written; 1 existing file will be copied first to ~/.ia_dev/respaldos/.");
});

test("several copies count the replaced versions and the removals too", () => {
  const plan = planWith([op("crear"), op("reemplazar", true), op("respaldar-y-reemplazar", true), op("quitar", true)]);
  assert.equal(writeSentence(plan), "3 files will be written; 3 existing files will be copied first to ~/.ia_dev/respaldos/.");
});

test("a plan that only removes files still reads correctly", () => {
  const plan = planWith([op("quitar", true)]);
  assert.equal(writeSentence(plan), "No files will be written; 1 existing file will be copied first to ~/.ia_dev/respaldos/.");
  const several = planWith([op("quitar", true), op("quitar", true)]);
  assert.equal(writeSentence(several), "No files will be written; 2 existing files will be copied first to ~/.ia_dev/respaldos/.");
});

const EMPTY_RESULT: ApplyResult = { done: [], backups: [], conflicts: [] };
const RESULT_PLAN = planWith([]);

test("the result lists no backups line when nothing was copied", () => {
  const text = formatResult(EMPTY_RESULT, [], RESULT_PLAN, HOME);
  assert.doesNotMatch(text, /Backups/);
});

test("the result summarizes the copies in one line under the run folder", () => {
  const one: ApplyResult = { ...EMPTY_RESULT, backups: [`${HOME}/.ia_dev/respaldos/20261025-090000/.codex/AGENTS.md`], backupDir: `${HOME}/.ia_dev/respaldos/20261025-090000` };
  assert.equal(formatResult(one, [], RESULT_PLAN, HOME), "Backups: 1 file copied to ~/.ia_dev/respaldos/20261025-090000");

  const many: ApplyResult = {
    ...EMPTY_RESULT,
    backups: [`${HOME}/.ia_dev/respaldos/20261025-090000/a.md`, `${HOME}/.ia_dev/respaldos/20261025-090000/b.md`],
    backupDir: `${HOME}/.ia_dev/respaldos/20261025-090000`,
  };
  assert.equal(formatResult(many, [], RESULT_PLAN, HOME), "Backups: 2 files copied to ~/.ia_dev/respaldos/20261025-090000");
});
