import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const npmExecutable = process.env.npm_execpath;
if (!npmExecutable) {
  throw new Error("Run this audit through the integrity-pinned npm script boundary.");
}

const audit = spawnSync(
  process.execPath,
  [npmExecutable, "audit", "--audit-level=high", "--json"],
  { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
);

let report;
try {
  report = JSON.parse(audit.stdout);
} catch {
  throw new Error(
    `npm audit did not return a JSON report: ${audit.stderr.trim() || `exit ${audit.status}`}`,
  );
}

// Owner-approved 2026-12-04 and documented in docs/dependency-security.md. Each entry lists the exact
// packages or advisories that cause it. Anything new, changed, fixed, or shipped to production fails.
const exceptionExpires = "2026-12-31";
const allowedFindings = {
  "@netlify/build": {
    severity: "moderate",
    causes: ["@netlify/functions-utils", "@netlify/zip-it-and-ship-it", "minimatch"],
  },
  "@netlify/build-info": { severity: "moderate", causes: ["minimatch"] },
  "@netlify/dev": { severity: "moderate", causes: ["@netlify/functions-dev"] },
  "@netlify/functions-dev": { severity: "moderate", causes: ["@netlify/zip-it-and-ship-it"] },
  "@netlify/functions-utils": { severity: "moderate", causes: ["@netlify/zip-it-and-ship-it"] },
  "@netlify/zip-it-and-ship-it": { severity: "moderate", causes: ["archiver", "minimatch"] },
  "@vercel/og": { severity: "moderate", causes: ["satori"] },
  archiver: { severity: "moderate", causes: ["readdir-glob"] },
  minimatch: { severity: "moderate", causes: ["GHSA-c859-jr93-m5j4", "GHSA-g3hv-75wg-m249"] },
  "netlify-cli": {
    severity: "moderate",
    causes: [
      "@netlify/build",
      "@netlify/build-info",
      "@netlify/dev",
      "@netlify/zip-it-and-ship-it",
    ],
  },
  "readdir-glob": { severity: "moderate", causes: ["minimatch"] },
  satori: { severity: "moderate", causes: ["GHSA-wx4j-mvgx-mqwp"] },
  vinext: { severity: "moderate", causes: ["@vercel/og"] },
};

const vulnerabilities = report.vulnerabilities ?? {};
const lockedPackages = JSON.parse(
  readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"),
).packages;
const failures = [];

if (new Date().toISOString().slice(0, 10) > exceptionExpires) {
  failures.push(`the documented exception expired on ${exceptionExpires}; review it again`);
}

for (const [name, entry] of Object.entries(vulnerabilities)) {
  const allowed = allowedFindings[name];
  if (!allowed) {
    failures.push(`unexpected ${entry.severity} advisory path: ${name}`);
    continue;
  }
  const causes = [
    ...new Set(
      entry.via.map((cause) => (typeof cause === "string" ? cause : cause.url.split("/").at(-1))),
    ),
  ].sort();
  if (entry.severity !== allowed.severity || causes.join() !== allowed.causes.join()) {
    failures.push(`${name} changed: ${entry.severity} via ${causes.join(", ")}`);
  }
  for (const node of entry.nodes) {
    if (lockedPackages[node]?.dev !== true) failures.push(`${node} is not development-only`);
  }
}

for (const name of Object.keys(allowedFindings)) {
  if (!vulnerabilities[name]) {
    failures.push(`documented exception ${name} disappeared; remove it from the exception`);
  }
}

if (failures.length > 0) {
  console.error(`Full dependency audit contract failed:\n- ${failures.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(
    `Full npm audit completed: only the ${Object.keys(allowedFindings).length} documented development-only findings remain (exception expires ${exceptionExpires}).`,
  );
}
