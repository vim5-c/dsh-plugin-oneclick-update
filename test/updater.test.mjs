import test from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const clientPath = path.resolve(here, '..', 'client.js')

let definition = null
globalThis.window = {
  __ModuleLoader__: {
    load(mod) { definition = mod },
  },
}

await import(pathToFileURL(clientPath).href)

class FakeComponent {
  constructor(props) { this.props = props }
}

const ReactMock = {
  createElement() { return null },
  Component: FakeComponent,
  Fragment: Symbol('Fragment'),
  useState() {},
  useEffect() {},
  useRef() {},
  useMemo() {},
  useCallback() {},
}

const plugin = definition.factory((name) => {
  if (name === 'react') return ReactMock
  throw new Error('unexpected require: ' + name)
})

const I = plugin.internals
const tZh = I.makeT('zh')
const tEn = I.makeT('en')

test('module registers with the package name and expected services', () => {
  assert.equal(definition.id, 'dsh-plugin-oneclick-update')
  assert.deepEqual(plugin.inject, ['slots', 'locale', 'remote', 'remote.pluginManager'])
  assert.equal(typeof plugin.apply, 'function')
})

test('zh and en dictionaries have identical keys and interpolation variables', () => {
  const zhKeys = Object.keys(I.STRINGS.zh).sort()
  const enKeys = Object.keys(I.STRINGS.en).sort()
  assert.deepEqual(zhKeys, enKeys)
  for (const key of zhKeys) {
    const vars = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
    assert.deepEqual(vars(I.STRINGS.zh[key]), vars(I.STRINGS.en[key]), 'placeholders differ: ' + key)
  }
})

test('SemVer parsing and ordering', () => {
  assert.deepEqual(I.parseVersion('v1.2.3'), { raw: 'v1.2.3', parts: [1, 2, 3], prerelease: [] })
  assert.deepEqual(I.parseVersion('2.0.0-rc.2+build.7').prerelease, ['rc', '2'])
  assert.equal(I.parseVersion('not-semver'), null)
  assert.equal(I.compareVersions('1.2.0', '1.1.9'), 1)
  assert.equal(I.compareVersions('1.2.3', '1.2.3'), 0)
  assert.equal(I.compareVersions('2.0.0', '2.0.0-rc.1'), 1)
  assert.equal(I.compareVersions('1.0.0-alpha.2', '1.0.0-alpha.10'), -1)
  assert.equal(I.compareVersions('1.0.0-alpha', '1.0.0-alpha.1'), -1)
  assert.equal(I.compareVersions('1.0.0-alpha.beta', '1.0.0-beta'), -1)
  assert.equal(I.compareVersions('1.0.0+build1', '1.0.0+build2'), 0)
})

test('picks the highest compatible stable bundle version', () => {
  const listing = {
    status: 'listed',
    registry: 'https://registry.example/',
    installed: { version: '1.0.0' },
    versions: [
      { version: '1.1.0', bundle: true },
      { version: '1.2.0', bundle: true, incompatible: 'requires a newer DSH' },
      { version: '1.3.0-rc.1', bundle: true },
      { version: '1.4.0', bundle: true, deprecated: 'broken release' },
      { version: '1.5.0', bundle: false },
      { version: '1.6.0-rc.1', bundle: true },
      { version: '1.7.0', bundle: true, prerelease: true },
      { version: '0.9.0', bundle: true },
    ],
  }
  const result = I.evaluateListing(listing, '1.0.0')
  assert.equal(result.status, 'update')
  assert.equal(result.target, '1.1.0')
  assert.equal(result.registry, 'https://registry.example/')
  assert.equal(result.release.version, '1.1.0')
})

test('blocked versions explain incompatibility or deprecation instead of failing', () => {
  const incompatible = I.evaluateListing({
    status: 'listed',
    versions: [{ version: '1.2.0', bundle: true, incompatible: 'needs DSH 1.0' }],
  }, '1.0.0')
  assert.equal(incompatible.status, 'blocked')
  assert.equal(incompatible.code, 'incompatible')
  assert.equal(incompatible.version, '1.2.0')
  assert.equal(incompatible.detail, 'needs DSH 1.0')

  const deprecated = I.evaluateListing({
    status: 'listed',
    versions: [{ version: '1.2.0', bundle: true, deprecated: 'bad' }, { version: '1.1.0', bundle: true }],
  }, '1.0.0')
  assert.equal(deprecated.status, 'update')
  assert.equal(deprecated.target, '1.1.0')

  const onlyDeprecated = I.evaluateListing({
    status: 'listed',
    versions: [{ version: '1.2.0', bundle: true, deprecated: 'bad' }],
  }, '1.0.0')
  assert.equal(onlyDeprecated.status, 'blocked')
  assert.equal(onlyDeprecated.code, 'deprecated')
})

test('pre-release-only or equal versions report up to date', () => {
  const pre = I.evaluateListing({ status: 'listed', versions: [{ version: '2.0.0-rc.1', bundle: true }] }, '1.0.0')
  assert.equal(pre.status, 'latest')
  const same = I.evaluateListing({ status: 'listed', versions: [{ version: '1.0.0', bundle: true }] }, '1.0.0')
  assert.equal(same.status, 'latest')
  const prereleaseInstalled = I.evaluateListing({ status: 'listed', versions: [{ version: '2.0.0', bundle: true }] }, '2.0.0-rc.2')
  assert.equal(prereleaseInstalled.status, 'update')
  assert.equal(prereleaseInstalled.target, '2.0.0')
})

test('refused listings become skipped or error verdicts', () => {
  const skipped = I.evaluateListing({ status: 'refused', problem: 'not-updatable', reason: 'local link' }, '1.0.0')
  assert.equal(skipped.status, 'skipped')
  assert.equal(skipped.code, 'not-updatable')
  const error = I.evaluateListing({ status: 'refused', problem: 'network' }, '1.0.0')
  assert.equal(error.status, 'error')
  assert.equal(error.code, 'refused')
  assert.equal(I.evaluateListing(null, '1.0.0').status, 'error')
  assert.equal(I.evaluateListing({ status: 'listed', versions: [] }, 'garbage').code, 'invalid-current')
})

test('verdict patches are complete row state transitions', () => {
  const update = I.verdictToRowPatch({ status: 'update', target: '2.0.0', release: { version: '2.0.0' }, registry: 'r' })
  assert.equal(update.status, 'update')
  assert.equal(update.target, '2.0.0')
  assert.equal(update.phase, null)
  const blocked = I.verdictToRowPatch({ status: 'blocked', code: 'incompatible', version: '2.0.0', detail: 'need new DSH' })
  assert.equal(blocked.status, 'blocked')
  assert.equal(blocked.notice.key, 'reasonIncompatible')
  assert.equal(blocked.notice.detail, 'need new DSH')
  const skipped = I.verdictToRowPatch({ status: 'skipped', code: 'not-updatable' })
  assert.equal(skipped.notice.key, 'reasonNotUpdatable')
  const error = I.verdictToRowPatch({ status: 'error', code: 'invalid-listing', detail: '' })
  assert.equal(error.status, 'error')
  assert.equal(error.notice.key, 'reasonCheckFailed')
})

test('remote envelopes unwrap and masked errors throw coded errors', () => {
  assert.deepEqual(I.unwrapRemote({ ok: true, value: { a: 1 } }), { a: 1 })
  assert.deepEqual(I.unwrapRemote({ value: { a: 1 } }), { a: 1 })
  assert.deepEqual(I.unwrapRemote({ value: [1, 2], traceId: 'x' }), [1, 2])
  assert.deepEqual(I.unwrapRemote({ status: 'listed', versions: [] }), { status: 'listed', versions: [] })
  assert.equal(I.unwrapRemote(null), null)
  assert.throws(() => I.unwrapRemote({ ok: false, error: { code: 'busy', message: 'busy now' } }), (error) => error.code === 'busy')
  assert.throws(() => I.unwrapRemote({ ok: false, code: 'operation-failed' }), (error) => error.code === 'operation-failed')
})

test('extractEntries accepts all listBundles envelope shapes', () => {
  const entries = [{ name: 'a' }]
  assert.deepEqual(I.extractEntries(entries), entries)
  assert.deepEqual(I.extractEntries({ bundles: entries }), entries)
  assert.deepEqual(I.extractEntries({ entries }), entries)
  assert.deepEqual(I.extractEntries({ items: entries }), entries)
  assert.deepEqual(I.extractEntries({ value: entries }), entries)
  assert.deepEqual(I.extractEntries(null), [])
})

test('mapBundleToRow only lists installed profile bundles with normalized defaults', () => {
  assert.equal(I.mapBundleToRow({ name: 'builtin', installed: false, availability: 'builtin' }), null)
  assert.equal(I.mapBundleToRow({ name: 'archived', installed: true, availability: 'archive' }), null)
  assert.equal(I.mapBundleToRow(null), null)
  const row = I.mapBundleToRow({
    name: 'dsh-demo', version: '1.2.3', installed: true, availability: 'profile',
    description: 'Demo plugin', enabled: false,
  })
  assert.equal(row.status, 'pending')
  assert.equal(row.version, '1.2.3')
  assert.equal(row.enabled, false)
  assert.equal(row.description, 'Demo plugin')
  assert.equal(row.target, null)
  const titled = I.mapBundleToRow({ name: 'x', title: 'X Title', installed: true, availability: 'profile', version: '1.0.0' })
  assert.equal(titled.title, 'X Title')
  assert.equal(titled.enabled, true)
})

test('update payload parser handles direct, single-value and ok envelopes', () => {
  const result = { application: 'applied', version: '2.0.0' }
  assert.equal(I.parseUpdatePayload({ result, restore: { ok: true } }).result, result)
  assert.equal(I.parseUpdatePayload({ ok: true, value: { result } }).result, result)
  assert.equal(I.parseUpdatePayload({ value: { result } }).result, result)
  assert.equal(I.parseUpdatePayload({ application: 'applied' }).result.application, 'applied')
  assert.equal(I.parseUpdatePayload({ value: { result, restore: { ok: false } } }).restore.ok, false)
  assert.equal(I.parseUpdatePayload({ result, restore: null }).restore, null)
})

test('error codes map to friendly localized guidance', () => {
  assert.equal(I.errorCodeOf({ code: 'BUSY' }), 'busy')
  assert.equal(I.errorCodeOf({ error: { code: 'bundle-in-use' } }), 'bundle-in-use')
  assert.equal(I.describeError({ code: 'busy' }, tZh), I.STRINGS.zh.errBusy)
  assert.equal(I.describeError({ code: 'bundle-in-use' }, tEn), I.STRINGS.en.errBundleInUse)
  assert.equal(I.describeError({ code: 'weird', message: 'boom' }, tZh), '操作失败：boom')
  assert.equal(I.describeError({ code: 'weird', message: 'boom' }, tEn), 'Operation failed: boom')
  assert.equal(I.describeError({ code: 'timeout' }, tZh), I.STRINGS.zh.errTimeout)
  assert.equal(I.normalizeError('plain failure').code, 'operation-failed')
  assert.equal(I.normalizeError(new Error('x')).detail, 'x')
})

test('restore receipts accept the native success shapes and reject failures', () => {
  assert.equal(I.restoreSucceeded({ ok: true }), true)
  assert.equal(I.restoreSucceeded({ status: 'restored' }), true)
  assert.equal(I.restoreSucceeded({ restored: true }), true)
  assert.equal(I.restoreSucceeded({ ok: false }), false)
  assert.equal(I.restoreSucceeded(null), false)
  assert.equal(I.restoreSucceeded({}), false)
})

test('row notices localize and include dynamic reasons', () => {
  const restored = I.noticeFor({ notice: { key: 'phaseRestored', version: '1.0.0', error: { code: 'busy' } } }, tZh)
  assert.match(restored.text, /已自动恢复到 v1\.0\.0/)
  assert.match(restored.text, /插件管理正忙/)
  assert.equal(restored.tone, 'amber')
  const build = I.noticeFor({ notice: { key: 'phaseBuildBlocked' } }, tEn)
  assert.equal(build.tone, 'red')
  assert.match(build.text, /install scripts/)
  const failed = I.noticeFor({ notice: { key: 'phaseFailed', error: { code: 'weird', detail: 'oops' } } }, tZh)
  assert.equal(failed.text, '更新未成功：操作失败：oops')
  assert.equal(I.noticeFor({ notice: null }, tZh), null)
})

test('status badges reflect updating, failure, restart and disabled states', () => {
  assert.equal(I.rowStatusMeta({ status: 'update', phase: 'updating', name: 'a' }, tZh).spin, true)
  assert.equal(I.rowStatusMeta({ status: 'update', phase: 'failed', name: 'a' }, tZh).label, I.STRINGS.zh.statusFailed)
  assert.equal(I.rowStatusMeta({ status: 'latest', phase: null, name: 'a' }, tZh, new Set(['a'])).label, I.STRINGS.zh.statusRestart)
  assert.equal(I.rowStatusMeta({ status: 'updated', phase: null, name: 'a' }, tZh).label, I.STRINGS.zh.statusUpdated)
  assert.equal(I.rowStatusMeta({ status: 'error', phase: null, name: 'a' }, tZh).tone, 'red')
  assert.equal(I.rowStatusMeta({ status: 'skipped', phase: null, name: 'a' }, tZh).tone, 'gray')
})

test('run summaries handle success, partial failure, total failure and stop', () => {
  assert.match(I.summarizeRun({ total: 2, completed: 2, succeeded: 2, restart: 1, failed: 0, stopped: false }, tZh).text, /2 个插件已升级，其中 1 个待重启生效/)
  assert.equal(I.summarizeRun({ total: 2, completed: 2, succeeded: 1, restart: 0, failed: 1, stopped: false }, tZh).tone, 'bad')
  assert.equal(I.summarizeRun({ total: 2, completed: 2, succeeded: 0, restart: 0, failed: 2, stopped: false }, tEn).text, 'Update run failed: 2 failed')
  assert.equal(I.summarizeRun({ total: 3, completed: 1, succeeded: 1, restart: 0, failed: 0, stopped: true }, tZh).tone, 'warn')
  assert.equal(I.summarizeRun(null, tZh), null)
})

test('force-stop guard rejects with aborted and summaries report it', async () => {
  const guard = I.createAbortGuard()
  let settled = 'pending'
  guard.promise.then(() => { settled = 'resolved' }, (error) => { settled = error.code })
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(settled, 'pending')
  guard.abort()
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(settled, 'aborted')
  guard.abort()
  const abortedRun = { total: 3, completed: 2, succeeded: 1, restart: 0, failed: 0, stopped: false, aborted: true }
  assert.match(I.summarizeRun(abortedRun, tZh).text, /已强制终止：已完成 2\/3 个/)
  assert.equal(I.summarizeRun(abortedRun, tZh).tone, 'warn')
  assert.equal(I.summarizeToggleRun({ enabled: true, total: 16, completed: 15, succeeded: 14, restart: 0, failed: 0, aborted: true }, tZh).tone, 'warn')
  assert.match(I.summarizeRemoveRun({ total: 2, completed: 1, succeeded: 1, restart: 0, failed: 0, aborted: true }, tZh).text, /已强制终止/)
})

test('display names and avatar initials are stable', () => {
  assert.equal(I.displayNameOf({ name: 'dsh-demo-plugin' }), 'Demo Plugin')
  assert.equal(I.displayNameOf({ name: '@scope/dsh-abc', title: 'Custom' }), 'Custom')
  assert.equal(I.displayNameOf({ name: 'dsh-ppt' }), 'PPT 演示文稿')
  assert.equal(I.prettyName('dsh-foo-bar'), 'Foo Bar')
  assert.equal(I.prettyName('dsh-abc'), 'Abc')
  assert.equal(I.prettyName('@scope/dsh-mcp-bridge'), 'MCP Bridge')
})

test('checked-at formatting reports never or a time', () => {
  assert.equal(I.formatChecked(null, tZh), I.STRINGS.zh.footerNever)
  assert.match(I.formatChecked(Date.now(), tEn), /^Checked: /)
})

const SHA_A = '6c508da1b2d539741ff54b2ace35afd80c20c50f'
const SHA_B = '99cc70c62a17085087a26878a3f0f626d00d8e73'

function jsonResponse(value, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return value },
  }
}

test('classifies registry, GitHub, and local plugin sources', () => {
  assert.deepEqual(I.parseGitHubSource('github:owner/repo'), { owner: 'owner', repo: 'repo', sha: null, path: '' })
  assert.deepEqual(I.parseGitHubSource('github:owner/repo.git#' + SHA_A + '&path:packages/dsh-demo'), {
    owner: 'owner', repo: 'repo', sha: SHA_A, path: 'packages/dsh-demo',
  })
  assert.equal(I.parseGitHubSource('github:owner/repo#main'), null)
  assert.equal(I.parseGitHubSource('github:owner/repo#' + SHA_A + '&path:../secret'), null)
  assert.equal(I.parseGitHubSource('github:owner/repo#' + SHA_A + '&path:a//b'), null)
  assert.equal(I.parseGitHubSource('https://github.com/owner/repo'), null)
  assert.equal(I.classifySource(''), 'registry')
  assert.equal(I.classifySource('dsh-demo'), 'registry')
  assert.equal(I.classifySource('github:owner/repo'), 'git-unpinned')
  assert.equal(I.classifySource('github:owner/repo#' + SHA_A), 'git-pinned')
  assert.equal(I.classifySource('github:owner/repo#bad'), 'git-other')
  assert.equal(I.classifySource('gitlab:owner/repo'), 'git-unpinned')
  assert.equal(I.classifySource('bitbucket:owner/repo#' + SHA_A), 'git-pinned')
  assert.equal(I.classifySource('gitea:owner/repo'), 'git-other')
  assert.equal(I.classifySource('https://example.com/owner/repo.git'), 'git-other')
  assert.equal(I.classifySource('link:C:/plugins/dsh-demo'), 'link')
  assert.equal(I.classifySource('file:C:/tarballs/dsh-demo-1.0.0.tgz'), 'file')
})

test('builds pinned GitHub specs and API URLs, including monorepo paths', () => {
  const parsed = I.parseGitHubSource('github:owner/repo.git#' + SHA_A + '&path:packages/dsh-demo')
  assert.equal(I.githubPinnedSpec(parsed, SHA_B), 'github:owner/repo#' + SHA_B + '&path:packages/dsh-demo')
  assert.equal(I.githubPinnedSpec(parsed, 'main'), '')
  const commits = new URL(I.githubCommitsApiUrl(parsed, 20))
  assert.equal(commits.pathname, '/repos/owner/repo/commits')
  assert.equal(commits.searchParams.get('per_page'), '20')
  assert.equal(commits.searchParams.get('path'), 'packages/dsh-demo')
  assert.equal(I.githubPackageRawUrl(parsed, SHA_A), 'https://raw.githubusercontent.com/owner/repo/' + SHA_A + '/packages/dsh-demo/package.json')
  assert.equal(I.githubPackageRawUrl(I.parseGitHubSource('github:owner/repo'), SHA_A), 'https://raw.githubusercontent.com/owner/repo/' + SHA_A + '/package.json')
})

test('row mapping keeps sources and marks local sources for friendly skip notices', () => {
  const base = { name: 'dsh-demo', version: '1.0.0', installed: true, availability: 'profile' }
  const git = I.mapBundleToRow({ ...base, source: 'github:owner/repo' })
  assert.equal(git.source, 'github:owner/repo')
  assert.equal(git.sourceKind, 'git-unpinned')
  const link = I.mapBundleToRow({ ...base, source: 'link:C:/plugins/dsh-demo' })
  assert.equal(link.sourceKind, 'link')
  assert.equal(I.verdictToRowPatch(I.skippedVerdictForSource('link')).notice.key, 'reasonLocalLink')
  assert.equal(I.verdictToRowPatch(I.skippedVerdictForSource('file')).notice.key, 'reasonLocalTarball')
  assert.equal(I.verdictToRowPatch(I.skippedVerdictForSource('git-other')).notice.key, 'reasonGitUnsupported')
  assert.equal(I.skippedVerdictForSource('registry'), null)
})

test('GitHub checks offer stable newer bundles with the right update mode', async () => {
  const row = { name: 'dsh-demo', version: '1.0.0', source: 'github:owner/repo', sourceKind: 'git-unpinned' }
  const fakeFetch = async (url) => {
    if (url.includes('/commits')) return jsonResponse([{ sha: SHA_A }])
    if (url.includes('raw.githubusercontent.com')) return jsonResponse({ name: 'dsh-demo', version: '1.1.0', dsh: { bundle: { patch: './cordis.patch.yml' } } })
    throw new Error('unexpected URL ' + url)
  }
  const unpinned = await I.checkGitHubUpdate(row, fakeFetch)
  assert.equal(unpinned.status, 'update')
  assert.equal(unpinned.target, '1.1.0')
  assert.equal(unpinned.updateKind, 'git-reinstall')
  assert.equal(unpinned.gitSpec, 'github:owner/repo#' + SHA_A)
  assert.equal(unpinned.gitSha, SHA_A)
  assert.equal(unpinned.notice.key, 'noticeGitUpdate')
  assert.equal(unpinned.registry, null)
  const pinned = await I.checkGitHubUpdate({ ...row, source: 'github:owner/repo#' + SHA_B, sourceKind: 'git-pinned' }, fakeFetch)
  assert.equal(pinned.status, 'update')
  assert.equal(pinned.updateKind, 'git-native')
  assert.equal(pinned.gitSpec, 'github:owner/repo#' + SHA_A)
  const patch = I.verdictToRowPatch(unpinned)
  assert.equal(patch.updateKind, 'git-reinstall')
  assert.equal(patch.gitSpec, 'github:owner/repo#' + SHA_A)
  assert.equal(patch.notice.key, 'noticeGitUpdate')
})

test('GitHub checks only offer strictly newer stable package versions', async () => {
  const row = { name: 'dsh-demo', version: '1.1.0', source: 'github:owner/repo', sourceKind: 'git-unpinned' }
  const checkVersion = (version) => I.checkGitHubUpdate(row, async (url) => {
    if (url.includes('/commits')) return jsonResponse([{ sha: SHA_A }])
    return jsonResponse({ name: 'dsh-demo', version, dsh: { bundle: {} } })
  })
  const same = await checkVersion('1.1.0')
  assert.equal(same.status, 'latest')
  assert.equal(same.notice.key, 'noticeGitLatest')
  assert.equal(I.verdictToRowPatch(same).notice.key, 'noticeGitLatest')
  const older = await checkVersion('1.0.9')
  assert.equal(older.status, 'latest')
  const pre = await checkVersion('1.2.0-rc.1')
  assert.equal(pre.status, 'blocked')
  assert.equal(pre.code, 'git-prerelease')
  assert.equal(I.verdictToRowPatch(pre).notice.key, 'reasonGitPrerelease')
})

test('GitHub check errors are explicit and never treated as update sources', async () => {
  const row = { name: 'dsh-demo', version: '1.0.0', source: 'github:owner/repo', sourceKind: 'git-unpinned' }
  const withPackage = (pkg) => async (url) => {
    if (url.includes('/commits')) return jsonResponse([{ sha: SHA_A }])
    return jsonResponse(pkg)
  }
  await assert.rejects(I.checkGitHubUpdate(row, withPackage({ name: 'dsh-other', version: '2.0.0', dsh: { bundle: {} } })), (error) => error.code === 'github-name-mismatch')
  await assert.rejects(I.checkGitHubUpdate(row, withPackage({ name: 'dsh-demo', version: '2.0.0' })), (error) => error.code === 'github-not-bundle')
  await assert.rejects(I.checkGitHubUpdate(row, withPackage({ name: 'dsh-demo', version: 'not-semver', dsh: { bundle: {} } })), (error) => error.code === 'github-invalid-version')
  await assert.rejects(I.checkGitHubUpdate(row, async () => jsonResponse([], 200)), (error) => error.code === 'github-no-commit')
  await assert.rejects(I.checkGitHubUpdate(row, async () => jsonResponse({ message: 'API rate limit exceeded' }, 403)), (error) => error.code === 'github-http' && /403/.test(error.message) && /rate limit/.test(error.message))
  assert.match(I.describeError({ code: 'github-name-mismatch' }, tZh), /name 与已安装插件不一致/)
  assert.match(I.describeError({ code: 'github-not-bundle' }, tEn), /dsh\.bundle/)
})

test('rollback commit lookup finds the latest commit that still matches the old version', async () => {
  const parsed = I.parseGitHubSource('github:owner/repo')
  const row = { name: 'dsh-demo', version: '1.0.0', source: 'github:owner/repo', sourceKind: 'git-unpinned' }
  const fakeFetch = async (url) => {
    if (url.includes('/commits')) return jsonResponse([{ sha: SHA_A }, { sha: SHA_B }])
    if (url.includes('/' + SHA_A + '/')) return jsonResponse({ name: 'dsh-demo', version: '1.1.0', dsh: { bundle: {} } })
    if (url.includes('/' + SHA_B + '/')) return jsonResponse({ name: 'dsh-demo', version: '1.0.0', dsh: { bundle: {} } })
    throw new Error('unexpected URL ' + url)
  }
  assert.equal(await I.findGitHubRollbackSpec(row, parsed, fakeFetch), 'github:owner/repo#' + SHA_B)
  const none = await I.findGitHubRollbackSpec({ ...row, version: '0.9.0' }, parsed, fakeFetch)
  assert.equal(none, null)
})

test('GitHub and local-source notices are localized', () => {
  const update = I.noticeFor({ notice: { key: 'noticeGitUpdate', version: '1.1.0', sha: '6c508da' } }, tEn)
  assert.equal(update.tone, 'blue')
  assert.match(update.text, /6c508da/)
  assert.match(update.text, /1\.1\.0/)
  const latest = I.noticeFor({ notice: { key: 'noticeGitLatest', version: '1.0.0', sha: '99cc70c' } }, tZh)
  assert.equal(latest.tone, 'green')
  assert.match(I.noticeFor({ notice: { key: 'reasonLocalLink' } }, tZh).text, /git pull/)
  assert.match(I.noticeFor({ notice: { key: 'reasonLocalTarball' } }, tEn).text, /tgz/)
  assert.equal(I.noticeFor({ notice: { key: 'reasonGitUnsupported' } }, tZh).tone, 'gray')
  assert.equal(I.noticeFor({ notice: { key: 'reasonGitPrerelease', version: '2.0.0-rc.1' } }, tZh).tone, 'amber')
})

test('hosted Git sources parse and build provider-specific API and raw URLs', () => {
  const gitlab = I.parseHostedGitSource('gitlab:group/project.git#' + SHA_A + '&path:packages/dsh-demo')
  assert.deepEqual(gitlab, { host: 'gitlab', owner: 'group', repo: 'project', sha: SHA_A, path: 'packages/dsh-demo' })
  assert.deepEqual(I.parseHostedGitSource('bitbucket:owner/repo'), { host: 'bitbucket', owner: 'owner', repo: 'repo', sha: null, path: '' })
  assert.equal(I.parseGitHubSource('gitlab:group/project'), null)
  assert.equal(I.parseHostedGitSource('gitlab:group/project#main'), null)
  assert.equal(I.parseHostedGitSource('gitlab:group/project#main&path:packages/demo'), null)
  assert.equal(I.parseHostedGitSource('gitea:owner/repo'), null)
  assert.equal(I.gitPinnedSpec(gitlab, SHA_B), 'gitlab:group/project#' + SHA_B + '&path:packages/dsh-demo')
  assert.equal(I.gitPinnedSpec(gitlab, 'main'), '')

  const glCommits = new URL(I.gitCommitsApiUrl(gitlab, 20))
  assert.equal(glCommits.origin + glCommits.pathname, 'https://gitlab.com/api/v4/projects/group%2Fproject/repository/commits')
  assert.equal(glCommits.searchParams.get('ref_name'), 'HEAD')
  assert.equal(glCommits.searchParams.get('per_page'), '20')
  assert.equal(glCommits.searchParams.get('path'), 'packages/dsh-demo')
  assert.equal(I.gitPackageRawUrl(gitlab, SHA_A), 'https://gitlab.com/group/project/-/raw/' + SHA_A + '/packages/dsh-demo/package.json')

  const bitbucket = I.parseHostedGitSource('bitbucket:owner/repo')
  const bbCommits = new URL(I.gitCommitsApiUrl(bitbucket, 10))
  assert.equal(bbCommits.origin + bbCommits.pathname, 'https://api.bitbucket.org/2.0/repositories/owner/repo/commits')
  assert.equal(bbCommits.searchParams.get('pagelen'), '10')
  assert.equal(I.gitPackageRawUrl(bitbucket, SHA_A), 'https://bitbucket.org/owner/repo/raw/' + SHA_A + '/package.json')
  assert.deepEqual(I.extractCommitShas('gitlab', [{ id: SHA_A.toUpperCase() }]), [SHA_A])
  assert.deepEqual(I.extractCommitShas('bitbucket', { values: [{ hash: SHA_B }] }), [SHA_B])
})

test('GitLab and Bitbucket checks offer stable newer bundles and use rollback specs', async () => {
  const gitlabRow = { name: 'dsh-demo', version: '1.0.0', source: 'gitlab:group/project', sourceKind: 'git-unpinned' }
  const glFetch = async (url) => {
    if (url === 'https://gitlab.com/api/v4/projects/group%2Fproject/repository/commits?ref_name=HEAD&per_page=1') return jsonResponse([{ id: SHA_A }])
    if (url === 'https://gitlab.com/group/project/-/raw/' + SHA_A + '/package.json') return jsonResponse({ name: 'dsh-demo', version: '1.1.0', dsh: { bundle: {} } })
    throw new Error('unexpected URL ' + url)
  }
  const gl = await I.checkGitUpdate(gitlabRow, glFetch)
  assert.equal(gl.status, 'update')
  assert.equal(gl.updateKind, 'git-reinstall')
  assert.equal(gl.gitSpec, 'gitlab:group/project#' + SHA_A)
  assert.match(I.noticeFor({ notice: gl.notice }, tZh).text, /GitLab/)
  assert.equal(I.noticeFor({ notice: gl.notice }, tZh).tone, 'blue')

  const bbRow = { name: 'dsh-demo', version: '1.0.0', source: 'bitbucket:owner/repo', sourceKind: 'git-unpinned' }
  const bbFetch = async (url) => {
    if (url === 'https://api.bitbucket.org/2.0/repositories/owner/repo/commits?pagelen=1') return jsonResponse({ values: [{ hash: SHA_B }] })
    if (url === 'https://bitbucket.org/owner/repo/raw/' + SHA_B + '/package.json') return jsonResponse({ name: 'dsh-demo', version: '1.2.0', dsh: { bundle: {} } })
    throw new Error('unexpected URL ' + url)
  }
  const bb = await I.checkGitUpdate(bbRow, bbFetch)
  assert.equal(bb.status, 'update')
  assert.equal(bb.target, '1.2.0')
  assert.equal(bb.gitSpec, 'bitbucket:owner/repo#' + SHA_B)
  assert.match(I.noticeFor({ notice: bb.notice }, tEn).text, /Bitbucket/)

  const parsed = I.parseHostedGitSource(gitlabRow.source)
  const rollbackFetch = async (url) => {
    if (url.includes('/repository/commits')) return jsonResponse([{ id: SHA_A }, { id: SHA_B }])
    if (url.includes('/' + SHA_A + '/')) return jsonResponse({ name: 'dsh-demo', version: '1.1.0', dsh: { bundle: {} } })
    if (url.includes('/' + SHA_B + '/')) return jsonResponse({ name: 'dsh-demo', version: '1.0.0', dsh: { bundle: {} } })
    throw new Error('unexpected URL ' + url)
  }
  assert.equal(await I.findGitRollbackSpec(gitlabRow, parsed, rollbackFetch), 'gitlab:group/project#' + SHA_B)
})

test('enable payload parser handles success, failures and native pending builds', () => {
  assert.deepEqual(I.parseEnablePayload({ ok: true, value: { application: 'applied', changed: true, enabled: true } }), {
    ok: true, application: 'applied', changed: true, restart: false, overridden: false, pendingBuilds: [],
  })
  assert.equal(I.parseEnablePayload({ result: { application: 'restart-required', changed: true } }).restart, true)
  assert.equal(I.parseEnablePayload({ value: { application: 'overridden', changed: true } }).overridden, true)
  const refused = I.parseEnablePayload({ application: 'failed', changed: false, error: { code: 'bundle-in-use', diagnostic: 'still running' } })
  assert.equal(refused.ok, false)
  assert.equal(refused.error.code, 'bundle-in-use')
  assert.equal(I.normalizeError(refused.error).detail, 'still running')
  const noError = I.parseEnablePayload({ result: { application: 'failed', changed: false } })
  assert.equal(noError.ok, false)
  assert.equal(noError.error.code, 'operation-failed')
  const builds = I.parseEnablePayload({ result: { application: 'pending', pendingBuilds: ['native-addon'] } })
  assert.equal(builds.ok, false)
  assert.equal(builds.error.code, 'pending-builds')
  assert.deepEqual(builds.pendingBuilds, ['native-addon'])
})

test('auto-update preference round-trips and tolerates unavailable storage', () => {
  const data = new Map()
  const storage = {
    getItem(key) { return data.has(key) ? data.get(key) : null },
    setItem(key, value) { data.set(key, value) },
    removeItem(key) { data.delete(key) },
  }
  assert.equal(I.readAutoPreference(storage), false)
  assert.equal(I.writeAutoPreference(storage, true), true)
  assert.equal(data.get(I.AUTO_UPDATE_KEY), '1')
  assert.equal(I.readAutoPreference(storage), true)
  assert.equal(I.writeAutoPreference(storage, false), true)
  assert.equal(data.has(I.AUTO_UPDATE_KEY), false)
  assert.equal(I.writeAutoPreference(null, true), false)
  assert.equal(I.readAutoPreference({ getItem() { throw new Error('blocked') } }), false)
  assert.equal(I.writeAutoPreference({ setItem() { throw new Error('blocked') } }, true), false)
})

test('auto-update targets only this plugin itself and never other plugins', () => {
  const self = { name: 'dsh-plugin-oneclick-update', status: 'update', target: '1.4.0', phase: null }
  const other = { name: 'dsh-other', status: 'update', target: '2.0.0', phase: null }
  assert.equal(I.pickSelfAutoCandidate([self, other]), '1.4.0')
  assert.equal(I.pickSelfAutoCandidate([other]), null)
  assert.equal(I.pickSelfAutoCandidate([{ ...self, status: 'latest', target: null }]), null)
  assert.equal(I.pickSelfAutoCandidate([{ ...self, target: '' }]), null)
  assert.equal(I.pickSelfAutoCandidate([{ ...self, phase: 'updating' }]), null)
  assert.equal(I.pickSelfAutoCandidate([]), null)
  assert.equal(I.pickSelfAutoCandidate(null), null)
})

test('enable/disable receipts localize, summarize and map to row state', () => {
  const row = I.mapBundleToRow({ name: 'dsh-demo', version: '1.0.0', installed: true, availability: 'profile' })
  assert.equal(row.switchPhase, null)
  assert.equal(row.enableNotice, null)
  assert.equal(I.rowStatusMeta({ ...row, switchPhase: 'enabling' }, tZh).label, '启用中…')
  assert.equal(I.rowStatusMeta({ ...row, switchPhase: 'disabling' }, tZh).spin, true)
  assert.equal(I.noticeFor({ notice: { key: 'phaseEnabled' } }, tZh).tone, 'green')
  assert.equal(I.noticeFor({ notice: { key: 'phaseDisabledRestart' } }, tZh).tone, 'amber')
  assert.equal(I.noticeFor({ notice: { key: 'phaseEnabledOverridden' } }, tEn).tone, 'amber')
  const notEffective = I.noticeFor({ notice: { key: 'phaseToggleNotEffective', attempted: true } }, tZh)
  assert.equal(notEffective.tone, 'red')
  assert.match(notEffective.text, /启用未生效/)
  const failed = I.noticeFor({ notice: { key: 'phaseToggleFailed', error: { code: 'busy' } } }, tZh)
  assert.match(failed.text, /插件管理正忙/)
  assert.match(I.summarizeToggleRun({ enabled: true, succeeded: 2, restart: 1, failed: 0 }, tZh).text, /已启用 2 个插件.*1 个待重启/)
  assert.equal(I.summarizeToggleRun({ enabled: false, succeeded: 1, failed: 1 }, tZh).tone, 'bad')
  assert.equal(I.summarizeToggleRun({ enabled: false, succeeded: 0, failed: 2 }, tEn).tone, 'bad')
  assert.match(I.summarizeRun({ total: 1, completed: 1, succeeded: 1, restart: 0, failed: 0, stopped: false, automatic: true }, tZh).text, /自动更新：/)
  assert.equal(I.summarizeToggleRun(null, tZh), null)
})

test('uninstall payload parser accepts native success shapes and rejects cancelled or failed removals', () => {
  const applied = I.parseRemovePayload({ ok: true, value: { application: 'applied', changed: true } })
  assert.equal(applied.ok, true)
  assert.equal(applied.restart, false)
  assert.equal(applied.changed, true)
  const restart = I.parseRemovePayload({ result: { application: 'restart-required', changed: true } })
  assert.equal(restart.ok, true)
  assert.equal(restart.restart, true)
  const overridden = I.parseRemovePayload({ value: { application: 'overridden', changed: true } })
  assert.equal(overridden.ok, true)
  assert.equal(overridden.overridden, true)
  const cancelled = I.parseRemovePayload({ application: 'cancelled', changed: false })
  assert.equal(cancelled.ok, false)
  assert.equal(cancelled.error.code, 'cancelled')
  const failed = I.parseRemovePayload({ result: { application: 'failed', changed: false, error: { code: 'bundle-in-use', diagnostic: 'still mounted' } } })
  assert.equal(failed.ok, false)
  assert.equal(failed.error.code, 'bundle-in-use')
  assert.equal(I.normalizeError(failed.error).detail, 'still mounted')
  const emptyFailure = I.parseRemovePayload({ result: { application: 'failed', changed: false } })
  assert.equal(emptyFailure.ok, false)
  assert.equal(emptyFailure.error.code, 'operation-failed')
})

test('select-first-five follows the current row order and skips self or busy rows', () => {
  const rows = [
    { name: 'dsh-plugin-oneclick-update' },
    { name: 'alpha' },
    { name: 'busy-updating', phase: 'updating' },
    { name: 'busy-removing', phase: 'removing' },
    { name: 'beta', removable: false, enabled: false },
    { name: 'gone', phase: 'removed' },
    { name: 'switching', switchPhase: 'enabling' },
    { name: 'gamma' },
    { name: 'alpha' },
    { name: 'delta' },
    { name: 'epsilon' },
    { name: 'zeta' },
  ]
  assert.deepEqual(I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update'), ['alpha', 'beta', 'gamma', 'delta', 'epsilon'])
  assert.deepEqual(I.pickFirstSelectableRows(rows, 2, 'dsh-plugin-oneclick-update'), ['alpha', 'beta'])
  assert.deepEqual(I.pickFirstSelectableRows([{ name: 'only' }, { name: 'self' }], 5, 'self'), ['only'])
  assert.deepEqual(I.pickFirstSelectableRows([], 5, 'self'), [])
  assert.deepEqual(I.pickFirstSelectableRows(rows, 0, 'dsh-plugin-oneclick-update'), [])
})

test('select-first-five continues with the next five rows when a selection already exists', () => {
  const rows = [
    { name: 'dsh-plugin-oneclick-update' },
    { name: 'alpha' },
    { name: 'busy-updating', phase: 'updating' },
    { name: 'beta' },
    { name: 'gamma' },
    { name: 'delta' },
    { name: 'epsilon' },
    { name: 'zeta' },
    { name: 'eta' },
    { name: 'theta' },
  ]
  const first = I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update')
  assert.deepEqual(first, ['alpha', 'beta', 'gamma', 'delta', 'epsilon'])
  const second = I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update', new Set(first))
  assert.deepEqual(second, ['zeta', 'eta', 'theta'])
  const combined = new Set([...first, ...second])
  assert.deepEqual([...I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update', combined)], [])
  assert.deepEqual(I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update', ['alpha']), ['beta', 'gamma', 'delta', 'epsilon', 'zeta'])
  assert.deepEqual(I.pickFirstSelectableRows(rows, 5, 'dsh-plugin-oneclick-update', []), first)
})

test('bundle rows keep native removable metadata and uninstall eligibility protects this plugin', () => {
  const row = I.mapBundleToRow({
    name: 'dsh-demo', version: '1.0.0', installed: true, availability: 'profile',
    removable: true, readOnlyReason: null,
  })
  assert.equal(row.removable, true)
  assert.equal(row.readOnlyReason, null)
  const locked = I.mapBundleToRow({
    name: 'dsh-builtin', version: '1.0.0', installed: true, availability: 'profile',
    removable: false, readOnlyReason: 'built in',
  })
  assert.equal(locked.removable, false)
  assert.equal(locked.readOnlyReason, 'built in')
  assert.equal(I.canUninstallRow(row), true)
  assert.equal(I.canUninstallRow(locked), false)
  assert.equal(I.canUninstallRow({ ...row, name: 'dsh-plugin-oneclick-update' }), false)
  assert.equal(I.canUninstallRow({ ...row, removable: undefined }), false)
  assert.equal(I.canUninstallRow(null), false)
})

test('uninstall notices, errors and summaries localize', () => {
  assert.match(I.noticeFor({ notice: { key: 'phaseRemoving' } }, tZh).text, /正在卸载/)
  assert.equal(I.noticeFor({ notice: { key: 'phaseRemoved' } }, tEn).tone, 'green')
  assert.match(I.describeError({ code: 'not-removable' }, tZh), /不能卸载/)
  assert.match(I.describeError({ code: 'stop-profile' }, tZh), /重启 DSH/)
  assert.match(I.describeError({ code: 'cancelled' }, tEn), /cancelled/i)
  const ok = I.summarizeRemoveRun({ succeeded: 2, restart: 1, failed: 0 }, tZh)
  assert.equal(ok.tone, 'ok')
  assert.match(ok.text, /成功移除 2 个插件/)
  assert.match(ok.text, /重启/)
  const partial = I.summarizeRemoveRun({ succeeded: 1, restart: 0, failed: 1 }, tZh)
  assert.equal(partial.tone, 'bad')
  assert.match(partial.text, /1 个成功，1 个失败/)
  const failed = I.summarizeRemoveRun({ succeeded: 0, restart: 0, failed: 2 }, tEn)
  assert.equal(failed.tone, 'bad')
  assert.match(failed.text, /2 failed/)
  assert.equal(I.summarizeRemoveRun(null, tZh), null)
})
