import { strict as assert } from "node:assert";
import { test } from "node:test";
import { computeMetrics } from "./domain/metrics.ts";
import { formatMetrics } from "./metrics-text.ts";

const FOOTER = "Cifras informativas: sin umbrales ni meta; no medir volumen de código ni consumo de tokens.";

test("formats a table with the measures and their n", () => {
  const metrics = computeMetrics({
    reviews: [
      {
        change: "rq-1",
        independent: "sí",
        findings: [
          { change: "rq-1", severity: "Alta", decision: "Corregido" },
          { change: "rq-1", severity: "Baja", decision: "Pendiente" },
        ],
      },
    ],
    pullRequests: [
      { number: 1, branch: "feat/a", createdAt: "2026-01-01T00:00:00Z", mergedAt: "2026-01-01T10:00:00Z", additions: 10, deletions: 5, closesIssues: [7] },
      { number: 2, branch: "fix/b", createdAt: "2026-01-02T00:00:00Z", mergedAt: "2026-01-03T00:00:00Z", additions: 1, deletions: 1, closesIssues: [] },
    ],
    issues: [{ number: 7, createdAt: "2026-01-01T00:00:00Z" }],
  });
  const text = formatMetrics("demo", metrics, []);
  assert.match(text, /^# Medición de la metodología: demo/);
  assert.match(text, /\| Tiempo de issue a merge \(mediana\) \| 10,0 h \| 1 \|/);
  assert.match(text, /\| Hallazgos por revisión \| 2,0 \| 2 \|/);
  assert.match(text, /\| Hallazgos corregidos \| 50 % \| 2 \|/);
  assert.match(text, /\| Revisiones independientes \| 100 % \| 1 \|/);
  assert.match(text, /\| Hallazgos Altos o Críticos \| 1 en 1 changes \(rq-1: 1\) \| 1 \|/);
  assert.match(text, /1 de 1 PR de funcionalidad/);
  assert.match(text, /\| Tamaño del PR \(mediana de líneas\) \| 9 \| 2 \|/);
  assert.ok(!text.includes("## Avisos"));
  assert.ok(text.endsWith(FOOTER));
});

test("shows days above 48 hours", () => {
  const metrics = computeMetrics({ reviews: [], pullRequests: [], issues: [] });
  metrics.leadTime = { count: 2, medianHours: 72 };
  assert.match(formatMetrics("demo", metrics, []), /\| 3,0 días \| 2 \|/);
});

test("shows 'sin datos' and never NaN when empty", () => {
  const text = formatMetrics("vacío", computeMetrics({ reviews: [], pullRequests: [], issues: [] }), []);
  assert.ok(!text.includes("NaN"));
  assert.match(text, /\| Tiempo de issue a merge \(mediana\) \| sin datos \| 0 \|/);
  assert.match(text, /\| Hallazgos por revisión \| sin datos \| 0 \|/);
  assert.match(text, /\| Hallazgos corregidos \| sin datos \| 0 \|/);
  assert.match(text, /\| Revisiones independientes \| sin datos \| 0 \|/);
  assert.match(text, /\| Hallazgos Altos o Críticos \| sin datos \| 0 \|/);
  assert.match(text, /\| Tamaño del PR \(mediana de líneas\) \| sin datos \| 0 \|/);
});

test("lists the warnings", () => {
  const text = formatMetrics("demo", computeMetrics({ reviews: [], pullRequests: [], issues: [] }), ["uno", "dos"]);
  assert.match(text, /## Avisos\n\n- uno\n- dos\n/);
  assert.ok(text.endsWith(FOOTER));
});
