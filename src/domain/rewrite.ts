const STANDARD_ROOT = "~/.claude/";
const REWRITTEN_FOLDERS = ["standards/", "products/"];

/**
 * Points the Markdown references to ~/.claude/standards/ and ~/.claude/products/ at the directory where
 * they were actually installed (`root`, written as the plan shows it, e.g. "~/.claude-cliente").
 * Any other text, including other ~/.claude/ paths, stays as it is.
 */
export function rewriteSharedPaths(markdown: string, root: string): string {
  const target = root.endsWith("/") ? root : root + "/";
  if (target === STANDARD_ROOT) return markdown;
  let result = markdown;
  for (const folder of REWRITTEN_FOLDERS) {
    result = result.replaceAll(STANDARD_ROOT + folder, target + folder);
  }
  return result;
}

/** Only Markdown files carry these references; everything else is copied byte for byte. */
export function isRewritable(path: string): boolean {
  return path.endsWith(".md");
}
