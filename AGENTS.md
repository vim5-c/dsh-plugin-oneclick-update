# AGENTS.md — dsh-plugin-oneclick-update handoff

This project is a DSH Web UI plugin. **Before editing, read `docs/PROJECT_KB.md`** (architecture, native API contracts, constraints, release flow). For release work also read `docs/PUBLISHING.md`.

## Project location

`D:\新建文件夹 (2)\dsh-plugin-oneclick-update`

- GitHub: https://github.com/vim5-c/dsh-plugin-oneclick-update
- npm: `dsh-plugin-oneclick-update`
- Current version: **1.4.1** (published, `latest = 1.4.1`; npm stage `de35e19a-16c5-4de3-b3e1-4d3d7b7724e2` approved on npm web)
- Release-time code head on `main`: `2e2f91d` (pushed); tag `v1.4.1` points at `2e2f91d`, `v1.4.0` at `3daf91c`, `v1.3.0` at `a889a69` — do not move any tag. `main` is public including these notes; keep them factual.

## Start every new context with

```powershell
cd 'D:\新建文件夹 (2)\dsh-plugin-oneclick-update'
git status --short --branch
node --check client.js
node --test test/updater.test.mjs
```

Baseline: 39 tests pass (updated 2026-12-31). Repo should be clean. Read `docs/PROJECT_KB.md` before touching code.

## Hard product constraints (user-requested)

- Batch mode is **off by default**. Checkboxes and batch action bar appear only after clicking **批量设置**; exiting clears selection. Do not make checkboxes always visible.
- **一键选五个** selects the first 5 selectable plugins in the **current visible list order** (after search/status filter), skips self/busy/protected rows, fills fewer if fewer are available; clicking again (button becomes **再选五个**) continues with the NEXT 5 and keeps the prior selection (cumulative; clear via 清空选择 or exit batch).
- Uninstall is available only from batch mode, always requires an explicit confirmation modal listing plugins/versions and warning about irreversible effects, and must use native `removeBundle` with progress/summary/restart guidance.
- Auto-update defaults off; preference is browser-local only (`dsh-plugin-oneclick-update.auto-self-update`); it only ever updates **this plugin itself** (compatible stable releases); never auto-updates other plugins or auto-enables/disables anything or updates local-link/file sources.
- The plugin protects itself except for self-update: no self disable/uninstall in the panel (direct users to 「插件监管中心」); the user explicitly requested (2026-12-30) that 「自动更新」 now means **this plugin updates itself** on next open — other plugins are never auto-updated, and the self row offers a manual Update button via the dedicated `runSelfUpdate` path (`pickSelfAutoCandidate` pure helper gates it).
- Updates/toggles/uninstalls show “keep DSH open” protection plus `beforeunload`; do not claim this prevents force-kill/power loss.
- Batch update/toggle/uninstall each offer **强制终止** (force stop) next to 停止后续: it stops the panel *waiting* for a native receipt (`createAbortGuard` + `Promise.race`) and skips the rest — it does **not** cancel work inside DSH, so the note and summary must say DSH may still be finishing and ask for a re-check. Progress notes must also say a single plugin can take several minutes (“请耐心等待”). Requested by the user 2026-12-30.
- Never auto-approve or run plugin install scripts; never write Profile config directly; delegate to native `pluginManager`.

## Code conventions and traps

- `client.js` is a single browser module loaded via `window.__ModuleLoader__.load({ id, factory(require) { ... } })`. **No JSX, no TypeScript, no top-level ESM imports in client.js**; use `React.createElement` (`h`). Host `index.js` is intentionally a no-op.
- All UI text lives in `STRINGS.zh` and `STRINGS.en`. Add both, with identical interpolation placeholders; tests enforce parity.
- Pure helpers are attached to `internals` at the end of `client.js` and tested by `test/updater.test.mjs` (which imports client.js with a fake module loader and React mock). Add tests for logic changes.
- Native `listBundles` requires an argument object: `listBundles({})` for all bundles, `listBundles({ names: [name] })` for one. This was a real bug; do not drop the `{}`.
- Remote responses can be direct or wrapped; parse through `unwrapRemote`, `extractEntries`, `parseUpdatePayload`, `parseEnablePayload`, `parseRemovePayload`, and verify actual state via `fetchBundle`.
- Unpinned Git source updates are remove+install with an exact new SHA; rollback candidate is searched in the last 20 commits of package.json history. Only GitHub/GitLab.com/Bitbucket.org are supported; local link/file and custom hosts are skipped with manual guidance. Provider notice strings use `{provider}` (never hardcode GitHub).
- Git-update live checks use public APIs; GitHub path was live-tested, GitLab/Bitbucket are covered by unit tests/reused flow.

## Release / publish (do not repeat mistakes)

- **1.3.0, 1.4.0 and 1.4.1 are already live on npm and tagged.** Never republish an existing npm version; bump `package.json` (e.g. 1.4.2) and update README/PUBLISHING before a new release.
- Before release: `node --check client.js`, `node --test test/updater.test.mjs`, `npm pack --dry-run`. Package `files` is a whitelist; keep `.research`, temp scripts, `.tgz`, tokens/OTPs out of Git and npm.
- npm account `w-b` requires 2FA/staged publishing for this setup: plain `npm publish --access public` returned 403. Use `npm stage publish --access public`, then approve the staged version on npm `Settings → Staged Packages` with the user's security key/passkey (or `npm stage approve <stage-id>` with proper 2FA). Verify with `npm view dsh-plugin-oneclick-update version dist-tags` and `npm stage list dsh-plugin-oneclick-update --json`. **Never print, save, or commit tokens/OTPs; user interaction is required for auth.**
- As of 2026-12-31 the local npm CLI token returns E401 for authenticated commands (`npm stage list` fails); run `npm login` before the next staged publish. Public reads (`npm view`) still work.
- Push `main` and a new tag to `origin` (GitHub). Network 443 timeouts / connection resets happened; retry in a loop. Do not move existing tags.

## Marketplace status (as of 2026-12-31)

- Awesome DSH Plugin PR **#28074** is open and **not merged**. `check` and `Submission gate` **both pass** now: the 24h repo-age gate (eligible after 2026-12-31 07:54:32 Asia/Shanghai) was cleared by pushing commit `ddb7d84` to the fork branch `add-dsh-plugin-oneclick-update`, which re-triggered the checks (base-repo `rerun_failed_jobs` needs admin rights and returns 403 — pushing to the fork is the way to re-trigger). The PR description is synced to 1.4.1 wording and a comment asks maintainers to review. Only maintainer review/merge is outstanding; the marketplace index will not include the plugin until merged. Do not recreate the PR or republish npm for this. YAML source: `submission/vim5-c__dsh-plugin-oneclick-update.yml`; upstream path `data/plugins/vim5-c__dsh-plugin-oneclick-update.yml`.

## Current open items

- Only marketplace PR maintainer merge is outstanding (both checks pass); no pending code work. If the user asks for a rewrite/feature, work from this folder, bump version only when publishing, run tests, and verify the panel in DSH after UI changes.
