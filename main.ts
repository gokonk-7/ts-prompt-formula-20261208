#!/usr/bin/env node
/**
 * One-Shot TypeScript Prompt Formula — entry generator.
 *
 * Composes a reusable, contract-first / evidence-first prompt formula from
 * data sections, fills the {{APP}} / {{FEATURES}} / {{STACK}} placeholders
 * from CLI flags, validates the 1-1000 char gate, writes /output/entry.txt
 * and prints the entry to stdout.
 *
 * Usage:
 *   node main.ts [--app "..."] [--features "..."] [--stack "..."]
 *                [--variant default|strict|minimal]
 *
 * Variants:
 *   default — the full formula (target 850-950 chars).
 *   strict  — default + property-based tests and noUncheckedIndexedAccess.
 *   minimal — same five pillars, compressed; lint dropped, build+tests kept.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Variant = "default" | "strict" | "minimal";

interface Params {
  app: string;
  features: string;
  stack: string;
  variant: Variant;
}

const DEFAULTS: Params = {
  app: "a small CLI tool",
  features: "parse a CSV, validate rows, print a summary",
  stack: "Node 22, strict TS, no deps",
  variant: "default",
};

const OUTPUT_PATH = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 1000;

/** One section of the formula. Sections are the unit of composition. */
interface Section {
  id: string;
  /** Text with {{APP}} / {{FEATURES}} / {{STACK}} placeholders. */
  text: string;
  /** When true, placeholders stay literal so the formula stays reusable. */
  literal?: boolean;
}

const SECTIONS: Section[] = [
  {
    id: "role",
    text: "You are a senior TypeScript engineer. Build {{APP}} on {{STACK}} — {{FEATURES}} — in one pass, zero known bugs.",
  },
  {
    id: "contract",
    text: "CONTRACT — non-negotiable: strict TS, no `any`, no `as any`, no `@ts-ignore`; every error handled explicitly, no silent catch; no TODO or stub code.",
  },
  {
    id: "gate",
    text: "GATE — `npm run build`, `npm run lint`, `npm test` all pass, zero warnings, or NOT shipped.",
  },
  {
    id: "proof",
    text: "PROOF — before calling it done, paste: (1) full passing gate output, (2) file list, one line of purpose each, (3) one test per feature: happy path + one failure. No proof, no ship.",
  },
  {
    id: "failure",
    text: "IF IT FAILS — fix the code, never weaken a rule or a test to pass. If a rule blocks you, name it and why — never bypass it silently.",
  },
  {
    id: "reuse",
    text: "REUSE — swap {{APP}}, {{FEATURES}}, {{STACK}} per project. STRICT adds property tests + `noUncheckedIndexedAccess`; MINIMAL drops lint.",
    literal: true,
  },
];

/** Extra contract line appended by the strict variant. */
const STRICT_EXTRA =
  "STRICT — property tests for every pure function; `noUncheckedIndexedAccess` on; exhaustive switches only.";

/** Which sections each variant uses, in order. */
const VARIANT_SECTIONS: Record<Variant, string[]> = {
  default: ["role", "contract", "gate", "proof", "failure", "reuse"],
  strict: ["role", "contract", "gate", "proof", "failure", "reuse"],
  minimal: ["role", "contract", "gate", "proof", "reuse"],
};

/** Minimal-variant compressions: same five pillars, fewer words. */
const MINIMAL_OVERRIDES: Record<string, string> = {
  contract:
    "CONTRACT — strict TS, no `any`/`as any`/`@ts-ignore`; every error handled explicitly; no TODO or stub code.",
  gate: "GATE — `npm run build` and `npm test` pass with zero warnings, or NOT shipped.",
  proof: "PROOF — paste passing gate output + file list + one test per feature (happy path + one failure). No proof, no ship.",
  reuse: "REUSE — replace {{APP}}, {{FEATURES}}, {{STACK}} per project.",
};

function parseArgs(argv: string[]): Params {
  const params: Params = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const match = arg.match(/^--(app|features|stack|variant)=(.+)$/);
    if (match) {
      setParam(params, match[1], match[2]);
      continue;
    }
    if (arg === "--app" || arg === "--features" || arg === "--stack" || arg === "--variant") {
      const value = argv[++i];
      if (value === undefined) {
        fail(`Missing value for ${arg}.`);
      }
      setParam(params, arg.slice(2), value);
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node main.ts [--app \"...\"] [--features \"...\"] [--stack \"...\"] [--variant default|strict|minimal]",
      );
      process.exit(0);
    }
    fail(`Unknown argument: ${arg}. Use --help.`);
  }
  return params;
}

function setParam(params: Params, key: string, value: string): void {
  if (key === "variant") {
    if (value !== "default" && value !== "strict" && value !== "minimal") {
      fail(`Invalid --variant "${value}". Expected default, strict, or minimal.`);
    }
    params.variant = value;
    return;
  }
  if (key === "app" || key === "features" || key === "stack") {
    params[key] = value;
    return;
  }
  fail(`Unknown parameter: --${key}.`);
}

function fill(text: string, params: Params): string {
  return text
    .replaceAll("{{APP}}", params.app)
    .replaceAll("{{FEATURES}}", params.features)
    .replaceAll("{{STACK}}", params.stack);
}

function compose(params: Params): string {
  const byId = new Map(SECTIONS.map((s) => [s.id, s]));
  const lines: string[] = [];
  for (const id of VARIANT_SECTIONS[params.variant]) {
    const section = byId.get(id);
    if (!section) continue;
    let text = section.text;
    if (params.variant === "minimal" && MINIMAL_OVERRIDES[id]) {
      text = MINIMAL_OVERRIDES[id];
    }
    // Literal sections (REUSE) keep {{...}} placeholders visible in the output.
    lines.push(section.literal ? text : fill(text, params));
    if (params.variant === "strict" && id === "contract") {
      lines.push(STRICT_EXTRA);
    }
  }
  return lines.join("\n");
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  const params = parseArgs(process.argv.slice(2));
  const entry = compose(params);

  const length = [...entry].length; // code points, so multi-byte chars count once
  if (length < MIN_CHARS || entry.trim().length === 0) {
    fail(`Entry is empty or whitespace-only (length ${length}). Must be ${MIN_CHARS}-${MAX_CHARS} characters.`);
  }
  if (length > MAX_CHARS) {
    fail(
      `Entry is ${length} characters, over the ${MAX_CHARS}-character gate. ` +
        `Shorten it by ${length - MAX_CHARS} characters (variant: ${params.variant}).`,
    );
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, entry, "utf8");
  // stdout is exactly the file content (no extra trailing newline).
  process.stdout.write(entry);
}

main();
