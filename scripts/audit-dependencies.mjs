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
  glob: { severity: "moderate", causes: ["GHSA-qxr8-q827-836c", "minimatch"] },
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
  tar: {
    severity: "high",
    causes: [
      "GHSA-25mm-r35j-6hgm",
      "GHSA-3wwj-8j6r-q339",
      "GHSA-4pf9-5fpx-xmr6",
      "GHSA-6wwr-g865-f46r",
      "GHSA-72fp-85cc-g945",
      "GHSA-7c32-79xj-j3jp",
      "GHSA-98v3-7xjr-fg83",
      "GHSA-9hmx-4f52-v64x",
      "GHSA-ffhw-4r4q-5cwv",
      "GHSA-gvrf-jx37-rjv5",
      "GHSA-hqgx-p3r3-2cfg",
      "GHSA-jmj2-9c5q-vw73",
      "GHSA-mhqm-9wj8-w7r4",
      "GHSA-mpg7-vg3p-wc3m",
      "GHSA-p96f-8xj2-g85p",
      "GHSA-qv2w-fc3h-pm27",
      "GHSA-rgjp-p5j7-w36x",
      "GHSA-wpwg-r92p-fjjh",
      "GHSA-xm6h-2993-3ch9",
    ],
  },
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
