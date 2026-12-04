# Agent-text audit

Completed record of one review on 2026-12-04. This file is the audit deliverable. It is not a standing instruction set for later agents.

## Inventory

The repository at `8ab787c` ("Add files via upload") contained three files and no agent-facing text. Searched names: `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `.cursor/rules`, `.cursor/skills`, any `skills/` directory, `SKILL.md`, `README.md`, and architecture, spec, or design markdown. None are present. There is no `.github` on `main`. GitHub issues: none. Pull requests: none.

| Path | Bytes on main | Role |
| --- | ---: | --- |
| `AGENTS.md` | absent | agent instructions |
| `CLAUDE.md` | absent | agent instructions |
| `.cursor/rules/**` | absent | rules |
| `.cursor/skills/**`, `skills/**`, `SKILL.md` | absent | skills |
| `README.md` and other `*.md` | absent | docs |
| `app.js` | 2433 | application source |
| `index.html` | 4294 | page (stored as a Cocoa HTML Writer dump of the real markup) |
| `style.css` | 694 | stylesheet |
| **Agent-facing instruction bytes** | **0** | |

## Classification counts

No prose claims existed to classify.

| Class | Count | Meaning |
| --- | ---: | --- |
| (a) Restates code or types | 0 | No instruction prose. |
| (b) Mechanically enforceable prose | 0 | No instruction prose to convert. Six behaviors that lived only as inline script or CSS were given executable checks (table below). |
| (c) Irreducible judgment kept | 0 | No safety, approval, or voice rules are in the repo. |

## What moved into a lint or test

CI is `.github/workflows/ci.yml`. It runs `npm test`, which is `node --check` on `app.js` and `lib/import-rules.js`, then `node --test`.

| Behavior | Executable home | Check |
| --- | --- | --- |
| Free tier is 500 rows inclusive, 501 blocked | `ImportRules.exceedsFreeTier` / `FREE_ROW_LIMIT` in `lib/import-rules.js` | `test/import-rules.test.cjs` |
| `.csv` and `.xlsx` only, case-sensitive, matching the previous `endsWith` checks | `ImportRules.fileKind` | `test/import-rules.test.cjs` |
| An object type is required before a file is read | `ImportRules.hasObjectType` | `test/import-rules.test.cjs` |
| Blank parsed rows do not count; a trailing empty Papa row does not add a row | `ImportRules.presentRows` | `test/import-rules.test.cjs` |
| The first row of an `header: 1` sheet is the header and is not a data row | `ImportRules.sheetBody` | `test/import-rules.test.cjs` |
| Those functions are the only copy of the rules the page calls | call sites in `app.js` | `test/import-rules.test.cjs` |
| `index.html` is a document, and its "500" copy matches `FREE_ROW_LIMIT` | `index.html` | `test/page-contract.test.cjs` |
| Every `getElementById` target exists | `index.html` | `test/page-contract.test.cjs` |
| Local `href` / `src` files exist and `lib/import-rules.js` loads before `app.js` | `index.html` | `test/page-contract.test.cjs` |
| The page loads Papa Parse and SheetJS, which `app.js` calls. It does not load Mailcheck or libphonenumber | `index.html` | `test/page-contract.test.cjs` |
| `#stats.hidden` computes to `display: none`, and `#stats` without `.hidden` stays `display: grid` | `#stats.hidden` in `style.css` | `test/cascade.test.cjs` |

The cascade check was run against the original stylesheet first. `#stats { display: grid }` beat `.hidden { display: none }`, so a hidden stats panel computed to `grid`. The test failed. `#stats.hidden { display: none }` was added after that failure.

## Bytes

| Path | Before | After |
| --- | ---: | ---: |
| Agent-facing instruction files | 0 | 0 |
| `app.js` | 2433 | 2606 |
| `index.html` | 4294 | 1406 |
| `style.css` | 694 | 727 |
| `lib/import-rules.js` | 0 | 1498 |
| `test/cascade.test.cjs` | 0 | 3450 |
| `test/import-rules.test.cjs` | 0 | 2822 |
| `test/page-contract.test.cjs` | 0 | 2087 |
| `package.json` | 0 | 181 |
| `.github/workflows/ci.yml` | 0 | 226 |
| Application and check total, excluding this report | 7421 | 15003 |

`index.html` shrank because the Cocoa HTML Writer wrapper was removed and the markup it had been displaying was restored. The stylesheet link is `style.css`, which is the file on disk. The dumped source pointed at `styles.css`, which was not in the repo.

## Root instructions

There were no root instructions. None were added. `AGENTS.md` and `CLAUDE.md` were not created.

## Pre-registered prune rule

The default rule from the request was: drop the larger text set unless its median score beats the smaller set by at least 2 points on a 10-point rubric.

That rule was not written to a file before a run. No run happened. There is no A/B/C comparison to score, so a pre-registration file would only record a study that was not performed.

## Scorecard

No condition was executed. There are no replicate scores and no medians.

| Condition | Replicates | Median |
| --- | --- | --- |
| A full current instructions / skills | not run | none |
| B domain-only instructions | not run | none |
| C minimal root instructions | not run | none |

Ablation skipped: this repository has no agent-facing instructions and no issues or pull requests from which to take a real task.

## Leak audit

No isolated agent runs were started. No transcripts exist. No instruction file was opened, because none exist and no run was given a system prompt containing them.

## Never opened

No instruction, rule, or skill file exists, so there is no never-opened list from a run.

## Deletions

- Removed the Cocoa HTML Writer wrapper around `index.html` and kept the page it contained.
- Removed the Mailcheck script (`https://unpkg.com/mailcheck@1.1.1/dist/mailcheck.min.js` returned HTTP 404) and the libphonenumber script. `app.js` never called either global.
- Deleted no instruction file. There was nothing in class (a) or (b) to delete.

## Left in place, with no new prose

These are product gaps. They were not frozen with a test that would bless them, and they were not rewritten into instructions.

- The stats panel still shows fixed strings after a successful parse: `Names Formatted: 20%`, `Duplicates: 5`, `Phones Formatted: 15`, `Emails Corrected: 3`. Only `Rows Processed` comes from the file.
- Extensions stay case-sensitive (`.CSV` is rejected), which is the previous `endsWith` behavior, now covered by `fileKind`.
- No name, phone, email, or duplicate cleaning is implemented.

## Safety and approval rules

None are in the repository. None were dropped. The request's own limits (draft pull request, no merge, no push to `main`, no force-push, no deploy, no live API writes) are outside the repo and were followed.

## Compromises

1. A blinded ablation was not run. There is no instruction text to remove, and the history is one upload commit with no issue or pull request to use as a rubric task. Scores were not invented.
2. No fresh Cursor SDK, CLI, or sub-agent replicates were started. Conditions A, B, and C would have been identical empty instruction sets.
3. No judge model graded diffs. There are no condition diffs.
4. The DOM contract test required restoring `index.html` from the escaped dump. Leaving the dump in place would have made a passing test assert that the page is not HTML.
5. Row counting changed where a browser check showed a wrong count. A one-row CSV that ended in a newline was reported as 2 rows. An xlsx sheet counted its header. `presentRows` and `sheetBody` are the fixes, with unit tests, and the same Chrome flow now reports 1 row for both files.
6. Chrome verification was local and headless. CI does not launch Chrome and does not fetch the CDN scripts, so the GitHub run cannot flake on network. The local check did load Papa Parse and SheetJS (HTTP 200) and drove the page: missing object type alerts, a `.txt` file alerts, 501 data rows show the premium message and leave stats hidden, one CSV row and one xlsx data row each show `Rows Processed: 1` with stats `display: grid`.
7. `#stats` hidden-state was confirmed two ways: the cascade unit test failed on the original CSS (`grid` instead of `none`), and after the fix headless Chrome computed `none` while `.hidden` was present and `grid` after a small file removed it.

## Local check

`npm test`: 11 tests, 0 failures.
