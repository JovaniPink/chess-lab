import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function collectSourceFiles(directory: string): string[] {
  const entries = readdirSync(directory);
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (/\.(?:[cm]?[jt]sx?|css)$/.test(entry) && !entry.includes(".test.")) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("motion safety", () => {
  it("disables animation, transitions, and hover lift under reduced motion", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain("animation: none !important");
    expect(reduced).toContain("transition: none !important");
    expect(reduced).toContain("scroll-behavior: auto !important");
    expect(reduced).toContain("transform: none");
    expect(reduced).not.toContain("0.01ms");
  });

  it("does not declare, lock, or import an unused Motion runtime", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    expect(manifest.dependencies).not.toHaveProperty("motion");
    expect(manifest.devDependencies).not.toHaveProperty("motion");

    const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
    expect(lock.packages?.[""]?.dependencies).not.toHaveProperty("motion");
    for (const pkg of ["motion", "framer-motion", "motion-dom", "motion-utils"]) {
      expect(lock.packages).not.toHaveProperty(`node_modules/${pkg}`);
    }

    const runtimeFiles = [...collectSourceFiles("app"), ...collectSourceFiles("src")];
    for (const file of runtimeFiles) {
      const content = readFileSync(file, "utf8");
      expect(content, file).not.toMatch(/from\s+["'](?:framer-)?motion(?:\/|["'])/);
    }
  });
});
