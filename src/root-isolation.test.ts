import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(rootDir, "src");

function resolveSourceImport(importer: string, specifier: string): string | null {
  const importPath = resolve(dirname(importer), specifier);
  const candidates = specifier.endsWith(".ts")
    ? [importPath]
    : [`${importPath}.ts`, join(importPath, "index.ts")];
  const resolvedImport = candidates.find((candidate) => existsSync(candidate));

  if (resolvedImport === undefined) {
    throw new Error(`Could not resolve ${specifier} imported by ${importer}`);
  }

  const sourceRelativePath = relative(sourceDir, resolvedImport);
  if (
    sourceRelativePath === ".." ||
    sourceRelativePath.startsWith(`..${sep}`) ||
    isAbsolute(sourceRelativePath)
  ) {
    throw new Error(`Root import escapes src/: ${resolvedImport}`);
  }

  return resolvedImport.endsWith(".test.ts") ? null : resolvedImport;
}

function findRootModuleGraph(): string[] {
  const pending = [join(sourceDir, "index.ts")];
  const visited = new Set<string>();
  const relativeImportPattern =
    /\b(?:import|export)\s+(?:type\s+)?(?:[^"'`;]*?\s+from\s*)?["'](\.[^"']+)["']/g;

  while (pending.length > 0) {
    const modulePath = pending.pop();
    if (modulePath === undefined || visited.has(modulePath)) {
      continue;
    }

    visited.add(modulePath);
    const source = readFileSync(modulePath, "utf8");
    const specifiers = [...source.matchAll(relativeImportPattern)]
      .map((match) => match[1])
      .filter((specifier): specifier is string => specifier !== undefined)
      .sort();

    for (const specifier of specifiers) {
      const importedModule = resolveSourceImport(modulePath, specifier);
      if (importedModule !== null && !visited.has(importedModule)) {
        pending.push(importedModule);
      }
    }
  }

  return [...visited].sort();
}

describe("root isolation", () => {
  it("root module graph does not import react", () => {
    const reactImportPattern = /\b(?:from\s+|import\s*)["']react(?:\/[^"']*)?["']/;

    for (const modulePath of findRootModuleGraph()) {
      const source = readFileSync(modulePath, "utf8");
      expect(source, relative(sourceDir, modulePath)).not.toMatch(reactImportPattern);
    }
  });
});
