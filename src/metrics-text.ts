// Spanish Markdown rendering of the methodology measures. Pure: no I/O.
import type { Metrics } from "./domain/metrics.ts";

const NO_DATA = "sin datos";

function one(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

function duration(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) return NO_DATA;
  return hours > 48 ? `${one(hours / 24)} días` : `${one(hours)} h`;
}

function percent(value: number | null): string {
  return value === null || !Number.isFinite(value) ? NO_DATA : `${Math.round(value)} %`;
}

function row(measure: string, value: string, count: number | string): string {
  return `| ${measure} | ${value} | ${count} |`;
}

export function formatMetrics(project: string, metrics: Metrics, warnings: string[]): string {
  const { leadTime, reviews, fixPullRequests, prSize } = metrics;
  const highChanges = Object.keys(reviews.highOrCriticalByChange).length;
  const high = reviews.bySeverity.Alta + reviews.bySeverity["Crítica"];
  const highDetail = Object.entries(reviews.highOrCriticalByChange)
    .map(([change, count]) => `${change}: ${count}`)
    .join(", ");
  const perReview = reviews.count === 0 ? NO_DATA : one(reviews.findings / reviews.count);
  const rework =
    fixPullRequests.featCount === 0 ? NO_DATA : `${fixPullRequests.fixCount} de ${fixPullRequests.featCount} PR de funcionalidad`;
  const lines = [
    `# Medición de la metodología: ${project}`,
    "",
    "| Medida | Valor | n |",
    "| --- | --- | --- |",
    row("Tiempo de issue a merge (mediana)", duration(leadTime.medianHours), leadTime.count),
    row("Revisiones", String(reviews.count), reviews.count),
    row("Hallazgos por revisión", perReview, reviews.findings),
    row("Hallazgos corregidos", percent(reviews.fixedPercent), reviews.findings),
    row("Revisiones independientes", percent(reviews.independentPercent), reviews.count),
    row(
      "Hallazgos Altos o Críticos",
      reviews.count === 0 ? NO_DATA : `${high} en ${highChanges} changes${highDetail === "" ? "" : ` (${highDetail})`}`,
      reviews.count,
    ),
    row("PR de arreglo a 14 días (proxy de fallos por cambio)", rework, fixPullRequests.featCount),
    row("Tamaño del PR (mediana de líneas)", prSize.medianLines === null ? NO_DATA : String(Math.round(prSize.medianLines)), prSize.count),
  ];
  if (warnings.length > 0) lines.push("", "## Avisos", "", ...warnings.map((warning) => `- ${warning}`));
  lines.push("", "Cifras informativas: sin umbrales ni meta; no medir volumen de código ni consumo de tokens.");
  return lines.join("\n");
}
