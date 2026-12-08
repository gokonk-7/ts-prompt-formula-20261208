# One-Shot TypeScript Prompt Formula

[![Competition](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)
[![Rank](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351/gokonk-7/ts-prompt-formula-20261208/rank.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351/leaderboard)
[![Reward](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351/gokonk-7/ts-prompt-formula-20261208/reward.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)

A reusable prompt formula you paste to an AI coding agent to ship a clean,
zero-bug TypeScript app in one shot. The angle is **contract-first,
evidence-first**: the agent gets non-negotiable engineering rules up front,
then must prove its work with a pasted gate output and file list before it
may call anything shipped — and if something fails, it fixes the code, never
weakens a rule to pass.

## The formula

Six sections, in order:

1. **Role** — senior TypeScript engineer, one pass, zero known bugs.
2. **Contract** — strict TS with no escape hatches (`any`, `as any`,
   `@ts-ignore`), explicit error handling, no TODO/stub code.
3. **Gate** — `npm run build`, `npm run lint`, `npm test` all pass with zero
   warnings, or NOT shipped.
4. **Proof** — paste the passing gate output, a one-line-per-file list, and
   one test per feature (happy path + one failure). No proof, no ship.
5. **Failure protocol** — fix the code, never weaken a rule or a test; if a
   rule blocks you, name it and why.
6. **Reuse** — `{{APP}}`, `{{FEATURES}}`, `{{STACK}}` placeholders plus
   STRICT / MINIMAL variants.

## Run

Requires Node 22.18+ (TypeScript runs as-is, no build step).

```bash
node main.ts
```

This writes the entry to `/output/entry.txt` and prints it to stdout.
The entry is validated against the competition gate (UTF-8, 1–1000
characters, not only whitespace); the program exits non-zero with a clear
error if it is over 1000 characters.

### Flags

| Flag | Default | Meaning |
| --- | --- | --- |
| `--app` | `a small CLI tool` | What to build (`{{APP}}`) |
| `--features` | `parse a CSV, validate rows, print a summary` | Feature list (`{{FEATURES}}`) |
| `--stack` | `Node 22, strict TS, no deps` | Stack (`{{STACK}}`) |
| `--variant` | `default` | `default` (860 chars), `strict` (966 chars), or `minimal` (534 chars) |

```bash
node main.ts --app "a REST API" --features "CRUD users, JWT auth" --stack "Node 22, Fastify, Postgres"
node main.ts --variant strict
node main.ts --variant minimal
```

`--flag value` and `--flag=value` both work. A ready-made default run is
saved at [`examples/formula.example.txt`](examples/formula.example.txt).

## Files

- `main.ts` — the generator (sections + composition + gate validation).
- `examples/formula.example.txt` — example output of the default run.
- `.makefun/owner.json` — payout wallet.

## License

MIT — see [LICENSE](LICENSE).

---

https://make.fun/?ref=sqj6a0rx
