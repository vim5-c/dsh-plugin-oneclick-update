# 项目知识库：dsh-plugin-oneclick-update（插件一键更新）

> 最近更新：2026-12-31（Asia/Shanghai）。给新开上下文的开发助手使用；先读本文件，再按任务查阅 `README.md`、`docs/PUBLISHING.md` 和源码。
> 当前版本：**1.4.1**。已发布到 npm，线上 `latest = 1.4.1`。

## 1. 项目是什么

DeepSeek Harness（DSH）的 Web UI 插件，在左侧栏增加「插件一键更新」入口，作为 DSH 原生 `pluginManager` 之上的管理与更新面板：

- 扫描当前 Profile 已安装插件并检查更新（npm、GitHub、GitLab、Bitbucket）。
- 单插件更新、全部更新、失败重试、停止后续更新；展示进度、回滚与重启提示。
- 自动更新开关（默认关闭，偏好保存在浏览器 localStorage；自动更新对象是**本插件自己**，其他插件一律不自动更新）。
- 单插件启用/停用；专用批量设置模式；批量启用/停用/更新/卸载；**按当前列表顺序一键选五个（可连点续选，每批 +5，保留已有选择）**。
- 批量卸载带风险确认，卸载完全交给 DSH 原生 `removeBundle`。

## 2. 位置与链接

- 本地项目目录：`D:\新建文件夹 (2)\dsh-plugin-oneclick-update`
- GitHub：<https://github.com/vim5-c/dsh-plugin-oneclick-update>
- npm：<https://www.npmjs.com/package/dsh-plugin-oneclick-update>
- 市场收录 PR：<https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28074>
- DSH 安装目录（只读参考）：`C:\Users\ASUS\AppData\Local\Programs\DeepSeek Harness\resources\app.asar\dsh\`
- 当前 DSH Profile：`C:\Users\ASUS\.dsh\profiles\desktop`。本项目已在其中作为本地插件安装并启用；修改 `client.js` 后 HMR 在本次开发中可用，但最终验证仍需重新打开插件面板确认。

## 3. 当前发布状态（2026-12-31）

| 项 | 状态 |
| --- | --- |
| npm `dsh-plugin-oneclick-update` | **1.4.1 已上线，`latest = 1.4.1`**（2026-12-30 暂存 `de35e19a-16c5-4de3-b3e1-4d3d7b7724e2` 经网页批准；此前 `1.4.0` 由 `640d0ba2-5871-42d1-9cef-c2117c1a59ab` 批准）；`npm view dsh-plugin-oneclick-update version dist-tags` 可复核 |
| npm 暂存队列 | `1.4.1` 已批准发布。注意：本机 npm CLI 令牌当前返回 E401（`npm stage list` 不可用），下次暂存发布前先 `npm login`；公共读取 `npm view` 不受影响 |
| Git 分支 | `origin/main` = `2e2f91d`（含 1.4.1 功能 `dec6db4`、bump `a236354`、发布文档 `2e2f91d`）；**仓库是公开的**，写内容时按公开文档对待 |
| Git 标签 | `v1.4.1` → `2e2f91d`；`v1.4.0` → `3daf91c`；`v1.3.0` 仍指向 `a889a69`，都不要移动 |
| Awesome DSH Plugin | PR `#28074` 已提交且描述同步到 `1.4.1`（含强制终止措辞），**仍为 open、未合并** |
| PR 校验 | `check` 与 `Submission gate` **均已通过**（2026-12-31）：仓库满 24 小时后，向 fork 分支 `add-dsh-plugin-oneclick-update` 推送新提交 `ddb7d84` 触发重跑（基库 `rerun_failed_jobs` 需要管理员权限，返回 403） |
| 市场收录生效条件 | 24 小时门槛已过、校验已通过；**只剩维护方审核合并**，合并时间由市场维护方决定 |

注意：不要重新发布已上线的版本（npm 版本不可覆盖），也不要重复创建市场 PR。`1.4.1` 的 npm 与 GitHub 均已完成；**只有市场收录 PR 尚未合并**。

## 4. 新上下文启动步骤

1. 工作目录切到项目目录（确认 `pwd` / `git status --short --branch`）。
2. 阅读 `AGENTS.md` 和本文件；需要发布时再读 `docs/PUBLISHING.md`。
3. 跑基线测试：`node --check client.js` 和 `node --test test/updater.test.mjs`（36 项通过）。
4. 开始改动前先 `git status`；仓库应干净。不要把 `.research`、临时脚本、凭据或 `.tgz` 提交进 Git。

## 5. 文件地图

| 路径 | 作用 |
| --- | --- |
| `package.json` | 包名、版本、入口 `exports`、`files`、DSH 声明（`dsh.bundle.patch`、`dsh.client`） |
| `index.js` | Host 入口，仅注册名称，空 `apply()`；功能全在 Web 客户端 |
| `cordis.patch.yml` | 向 DSH 注入插件；不能删 |
| `client.js` | **单文件插件主体**：模块注册、双语字典 `STRINGS`、纯逻辑辅助函数、CSS、React 组件 `SidebarGlyph`/`PluginRow`/`Page`、`apply(ctx)`、测试用 `internals` |
| `locale/zh.json`、`locale/en.json` | 插件详情页本地化描述 |
| `test/updater.test.mjs` | Node 内置测试，加载 `client.js` 的 factory 并直接测 `internals`；当前 36 项 |
| `README.md` | 用户向说明、来源矩阵、功能、使用、开发测试 |
| `docs/PUBLISHING.md` | 发布流程、暂存审批、GitHub、市场 PR 状态与清单 |
| `docs/PROJECT_KB.md` | 本知识库 |
| `AGENTS.md` | 新上下文入口与硬约束，指向本知识库 |
| `submission/vim5-c__dsh-plugin-oneclick-update.yml` | 向 Awesome DSH Plugin 提交的 YAML 副本；不要手改市场生成的 README |
| `icon.svg`、`LICENSE`、`.gitignore` | 图标、MIT 许可证、忽略规则 |

统计（1.3.0，Git 跟踪 13 个文件）：总共 4,212 行（client.js 3,206，测试 616，其余文档/配置）。`client.js` 大是正常的，不要盲拆；如拆模块需同步 `package.json` 的 `files`、客户端加载和测试。

## 6. 架构与入口

`client.js` 通过：

```js
window.__ModuleLoader__.load({
  id: 'dsh-plugin-oneclick-update',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    ...
    return { inject: [...], apply(ctx) {...}, internals: {...} }
  },
})
```

- **不能写 JSX**，全部用 `h(...)`；不要改成 ESM 顶层 import，因为这是浏览器模块脚本，通过 `require('react')` 取依赖。
- `STRINGS` 含 `zh`/`en` 两套；新增文案必须两套同时加，占位符（`{count}` 等）保持一致，否则测试失败。
- `apply(ctx)` 的 `inject`: `['slots', 'locale', 'remote', 'remote.pluginManager']`。
- 侧边栏槽位：`ctx.slots.inject('sidebar.panellist', ...)`，`id: 'plugin-oneclick-update'`，`order: 41`，组件 `SidebarGlyph`。
- 主面板：`ctx.slots.inject('main', ...)`，`key: 'plugin-oneclick-update'`，渲染 `<Boundary><Page manager={ctx.remote.pluginManager} t=... /></Boundary>`。
- 测试通过伪造 `globalThis.window.__ModuleLoader__.load`、导入 `client.js`、调用 `definition.factory(mockRequire)`，读取 `plugin.internals`；新增纯逻辑请挂到 `internals` 并写测试。
- `internals` 的导出位于 `client.js` 末尾（约 3155 行起）；`Page` 约从 1962 行开始；样式约在 1300–1800 行；文案表从文件开头。行号会随修改漂移，请用符号搜索。

## 7. 核心逻辑地图（按符号搜索）

### 版本与来源

- `parseVersion` / `compareVersions`：SemVer 比较；预发布版本不参与升级；只有严格更高的兼容正式版才会被选中。
- `parseHostedGitSource` / `parseGitHubSource` / `gitHostOf` / `classifySource`：识别 `name@version`、`github:owner/repo`、`gitlab:owner/repo`、`bitbucket:owner/repo`（可带 `#SHA`、`&path:` 等），以及 `link:`、`file:`/`.tgz`、未知来源。内部来源类型含 `registry`、`git-pinned`、`git-unpinned`、`local-link`、`local-tarball`、`unsupported` 等，以 `mapBundleToRow` 为准。
- `checkGitUpdate(row, fetchImpl)`：托管 Git 来源读取对应平台最新提交（或固定 SHA）的 `package.json`，要求 `name` 匹配、声明 `dsh.bundle`、合法且正式 SemVer，严格大于已安装版本。GitHub/GitLab/Bitbucket API 与 raw URL 分别适配；提示文案必须使用实际平台名（`{provider}`），不要写死 GitHub。
- `findGitRollbackSpec`：最多查最近 20 个提交，找到 `package.json` 版本等于旧版本的提交，生成固定 SHA 的回滚 spec；找不到时不要假装能回滚。
- `skippedVerdictForSource`：本地/不支持来源直接跳过并给出指引（npm 是唯一无 GitHub 时的自动更新通道）。

### 扫描

- `scanAll(manual)`：先 `listBundles({})` 取当前 Profile 的 bundles，过滤并映射为行，按名称排序；以并发 `CHECK_CONCURRENCY = 4` 逐项检查；`scanGenRef` 防止旧扫描覆盖新结果；手动扫描会清空选择与上次结果。`scanState`: `loading` → `scanning` → `ready` 或 `error`。
- `checkRow(row)`：本地/不支持返回 `skippedVerdictForSource`；Git 来源调用 `checkGitUpdate`；npm 来源调用 `listVersions(row.name, {})` 后 `evaluateListing`；错误走 `checkErrorPatch`，不误报可更新。
- `recheckOne(name)`：单行重新检查。
- 状态与计数行由 `mapBundleToRow`、`verdictToRowPatch`、`rowRank`、`noticeFor`、`rowStatusMeta` 管理。

### 更新

- `updateOne(row)`：生成 `requestId`。
  - **npm / git-pinned**：`invoke('updateBundle', [row.name, target, options])`，`options` 可带 `requestId`、`registry`、`spec`。
  - **git-unpinned**：`reinstallGitHub(row, requestId)`。先重新抓取确认 target/commit 没变；`removeBundle([name])`；`installBundle([targetSpec, { enabled, expected: { name, version: target }, requestId }])`；随后 `fetchBundle` 核对实际版本。失败/需要构建批准/版本未生效时尝试回滚 spec；原版本无回滚候选时如实提示恢复失败，不伪装成功。
- `runUpdates(names)`：按给定顺序串行更新；支持 stop request（当前项完成后停止）；写入 `progress`、`lastRun`，完成后更新行和重启集合。
- 回执解析：`unwrapRemote`、`parseUpdatePayload`、`restoreSucceeded`；`application` 值 `applied` / `restart-required` / `overridden` 视为成功，`pendingBuilds` 存在或 `error` 存在按失败/阻塞处理；`restore` 是原生回滚结果。**本插件绝不自动批准或执行安装脚本。**
- 更新/重装前后始终以 `fetchBundle(name)`（`listBundles({ names: [name] })`）核对实际版本；异常但实际已到目标版本时按 `phaseVerified` 成功。

### 启用 / 停用

- `setBundleEnabled`：`invoke('setBundleEnabled', [name, enabled], UPDATE_TIMEOUT_MS)`；`parseEnablePayload` 解析直接结果或 ok 包裹及错误；核对原生回执与 `fetchBundle` 实际状态。必要时标记重启（`restartNames`/`restartSet`）。
- 本插件自身保护：不能停用/勾选/卸载自己（停用/卸载请到「插件监管中心」操作）；**但允许更新自己**（行内手动更新按钮 + 顶部自动更新开关，走专用 `runSelfUpdate`）。`canUninstallRow(row, selfName)` 判定是否可卸载（内置/受管理/自身不可）。
- 单个启停 `runToggle`，批量 `runToggles`；进度 `toggleProgress`、汇总 `lastToggleRun`、`summarizeToggleRun`。
- 批量更新/启停/卸载都有两档中止：**停止后续**（`stopRequestedRef`，等当前一项回执）与**强制终止**（`requestForceAbort` + `createAbortGuard()`，用 `Promise.race` 放弃等待当前回执并跳过剩余项，行上挂 `progressForceNote`）。强制终止只是面板不再等待，**不能取消 DSH 内部正在进行的操作**，所以文案必须说明后台可能仍在收尾、请稍后重新检查；汇总走 `summaryAborted`（`run.aborted` 优先于 `run.stopped`）。进度提示统一带「单个插件可能需要几分钟，请耐心等待」（`progressWaitNote` / `toggleProgressWaitSub` / `removeProgressWaitSub`）。

### 卸载

- 只有启用批量模式后才能勾选卸载；`canUninstallRow` 筛选可卸载项；`removePlan` 是确认弹窗的数据，确认前不改任何东西。
- `runRemoves(names)`：按当前列表顺序逐项 `invoke('removeBundle', [name], UPDATE_TIMEOUT_MS)`；`parseRemovePayload` 解析回执并 `fetchBundle` 核对；`removeProgress` / `lastRemoveRun` / `summarizeRemoveRun`；需要重启标出。卸载不可从页面撤销，且不保证清理插件自己的数据；确认弹窗文案已说明。
- 卸载仅由原生 `removeBundle` 执行，本插件不直接操作 Profile 文件或删除依赖。

### 批量模式与一键选五个

- `batchMode` 默认 `false`：默认列表**不显示**勾选框和批量操作栏，只有点工具栏「批量设置」才进入；点「退出批量」退出并清空选择。**这是用户的明确偏好，不要改回常显勾选框。**
- 进入/退出批量、手动重新扫描时清空 `selected`（`Set` of names）。`useMemo` 算 `visibleRows`/选择状态。
- `pickFirstSelectableRows(rows, limit = 5, selfName = PACKAGE, skip = null)`：纯函数，按传入顺序取前 5 个可选项；实际调用时传入**当前可见/筛选后的列表顺序**，跳过本插件、忙碌/正在更新/正在卸载/正在启停等不可选行；`skip`（Set 或数组）里的名字视为已选、不再重复挑出；不足 5 个就有几个选几个。`selectFive` 以 `setSelected` 函数式更新把新一批**并入**当前选择（承接续选，不替换）；UI 按钮名「一键选五个」，已有选择时显示「再选五个」，「清空选择」仍可一键清空。
- 全选 `toggleSelectAll` 也只选当前可见可选项。
- 批量动作各自用 `selected` 与当前行过滤后执行：更新选中、启用选中、停用选中、卸载选中。
- 操作栏按钮计数与禁用状态需与 `selected`、当前状态匹配；操作期间（`running`、`toggling`、`removing`）锁定重复操作。

### 自动更新与保护

- 键名见 `AUTO_UPDATE_KEY`（`dsh-plugin-oneclick-update.auto-update`）；`readAutoPreference` / `writeAutoPreference` 容错不可用 storage；默认关闭。字段 `autoUpdate` 状态。
- `useEffect`：scanState 变为 `ready` 且 `autoSelf` 为真且未尝试过时，用 `autoAttemptedRef` 防重复，调用 `runSelfUpdate()` **只更新本插件自己**（纯函数 `pickSelfAutoCandidate(rows)` 判定：本插件行 status=update 且有 target 且不在 updating，否则返回 null；其他插件永不自动更新）。`runSelfUpdate` 复用 `updateOne`（npm/Git 全流程含回滚），置 `runningRef` 互斥，成功后行状态 updated/restart + `selfUpdatedNotice` 文案；手动入口 `updateOneClick(PACKAGE)` 同样走 `runSelfUpdate`（不进批量队列）。只在打开面板后触发一次，不后台轮询。UI 开关标题「自动更新」旁小字注明「仅指本插件自动更新自己，不会自动更新面板里的其他插件」。
- 操作期间显示明确「请保持 DSH 打开 / 不要切到对话框、关闭窗口或刷新」提示；`beforeunload` 在 `running || toggling || removing` 时提醒。浏览器只能弹原生确认，不能防止强制结束；README 也如实说明。
- 自动更新、启停、卸载共用 `runningRef` / `togglingRef` / `removingRef` 互斥，避免并发。

## 8. 原生接口约定与坑

| 方法 | 调用形态 | 备注 |
| --- | --- | --- |
| `listBundles` | `listBundles({})` 全量；`listBundles({ names: [name] })` 单查 | **必须传对象参数**；曾经因传空参数导致列表加载失败。响应要 `unwrapRemote` + `extractEntries`，可能是数组/包装对象 |
| `listVersions` | `listVersions(name, {})` | 返回版本清单，`evaluateListing` 选版本；不要自行访问 npm registry 查询兼容性 |
| `updateBundle` | `updateBundle(name, targetVersion, options)` | options 可带 `requestId`、`registry`、`spec` |
| `installBundle` | `installBundle(spec, { enabled, expected?, requestId? })` | 用于未固定 Git 重装/回滚 |
| `removeBundle` | `removeBundle(name)` | 卸载与 Git 重装前置步骤；返回也按回执解析并核对实际 Profile |
| `setBundleEnabled` | `setBundleEnabled(name, enabled)` | 不要直接改配置；按回执展示重启/覆盖/失败 |

- 远端调用包装：`invoke` 走 `ctx.remote.pluginManager[method](...args)`；`CHECK_TIMEOUT_MS = 20000`，`UPDATE_TIMEOUT_MS = 8 * 60 * 1000`。
- 回执形状多样：`unwrapRemote`、`extractEntries`、`parseUpdatePayload`、`parseEnablePayload`、`parseRemovePayload` 已兼容直接对象、`ok` 包裹、单值等；改动后必须跑测试并核对真实 DSH 0.4.0-rc.2 行为。
- 界面通过 slots 渲染；不要新增后端 process、不要自行执行插件代码/安装脚本。

## 9. 开发与测试

```powershell
cd 'D:\新建文件夹 (2)\dsh-plugin-oneclick-update'
node --check client.js
node --test test/updater.test.mjs
npm pack --dry-run
```

- 测试基于 Node 内置 `node:test`；不需要安装依赖。当前 **36 项全部通过**。
- 覆盖：注册与双语字典键/占位符一致、SemVer、版本选择、跳过来源、GitHub/GitLab/Bitbucket 检查与回滚查找、回执解析、错误文案、启停/卸载回执、批量选五个、自动更新偏好、状态排序等。
- 测试的 `ReactMock` 不执行组件 hooks；纯逻辑改动要补 `internals` 测试，UI 改动需实际打开 DSH 面板验证。
- 已实测过的界面路径（开发时）：自动更新开关、批量设置显隐、按当前列表顺序选中前 5 个、筛选后一键选五个、批量卸载确认与取消、对临时探针插件的真实原生卸载、更新时间/计数展示。GitHub 来源在真实面板中扫描过；GitLab/Bitbucket 主要靠单测与逻辑复用，改动后应实际检查。
- DSH 当前版本以运行环境为准（此前为 0.4.0-rc.2）；manifest `engines.dsh` 是 `>=0.2.2`。

## 10. 发布流程（重要）

详细步骤和凭证注意事项见 `docs/PUBLISHING.md`，这里只记要点：

1. 改动代码后更新 `package.json` 的 `version`（当前线上 1.4.1，下一版至少 **1.4.2**），并同步 `README.md` 状态、必要时 `docs/PUBLISHING.md`、`submission` YAML 描述。
2. 跑 `node --check client.js`、`node --test test/updater.test.mjs`、`npm pack --dry-run`；确认包内只有预期文件，不含 `.research`、密钥、token、OTP、临时脚本。`package.json.files` 白名单决定发布内容。
3. Git：`git add` 预期文件 → commit → `git push origin main`；新版本另打 tag（如 `v1.4.0`）并推送。网络偶发 443 超时重试即可；**绝不把 token/OTP 写入命令输出、文档或聊天**。仓库当前 remote `origin` 指向 `https://github.com/vim5-c/dsh-plugin-oneclick-update.git`。
4. npm 账号 `w-b` 使用 2FA/staged publishing：直接 `npm publish --access public` 曾因需要 2FA bypass 返回 403。实际可用：
   ```powershell
   npm stage publish --access public
   ```
   然后按提示在 npm 网页 `Settings → Staged Packages` 里用已绑定的安全密钥/通行密钥批准，或使用有 2FA 凭据的终端 `npm stage approve <stage-id>`。发布后 `npm view dsh-plugin-oneclick-update version dist-tags` 和 `npm stage list dsh-plugin-oneclick-update --json` 验证。**不要生成 token 或 OTP 写进仓库；需要用户交互授权。**
5. Awesome DSH Plugin：只新增 `data/plugins/vim5-c__dsh-plugin-oneclick-update.yml` 一个文件并通过 PR 提交，README/索引由维护方生成。当前 PR `#28074` 已存在，`check` 与 `Submission gate` 已于 2026-12-31 重跑并通过（向 fork 分支推新提交即可触发重跑），只等维护方审核合并。后续能力变化可更新 PR 描述或追加 YAML 变更，不要重复开 PR。
6. 本地构建的 `.tgz` 是产物，不是源码；`.gitignore` 会忽略，不要 commit。

## 11. 已知限制与不要踩的坑

- **范围**：只支持公开 GitHub、`gitlab.com`、`bitbucket.org`；自建 Git 主机不支持，跳过并说明。本地 `link:`/`file:` 插件没有远端版本源，不自动更新，显示手动更新指引。
- **Git 未固定来源**需要移除旧版再安装新版，可能存在短暂不可用；回滚只在最近 20 个提交里能找到旧版本时尝试，可能无法恢复；npm 更新不会走这条两步流程。
- **不会**自动启用/停用插件、不会自动安装脚本、不会直接写 Profile、不会恢复插件用户数据。
- `one-click select five` 按**当前可见列表顺序**，不是名称/版本排序；筛选、当前页签会影响结果；只在批量模式生效；当前列表可选项不足 5 就全选。已有选择时按钮显示「再选五个」，继续选中后面未选的 5 个并保留旧选择（承接续选，不再替换）；清空靠「清空选择」/退出批量/重新扫描。
- 默认批量模式关闭；不显示 checkbox，避免界面臃肿——这是用户特意要求。
- 自动更新默认关闭；含义是**本插件更新自己**（`runSelfUpdate`，其他插件永不自动更新）；状态只保存在浏览器本地存储 `dsh-plugin-oneclick-update.auto-self-update`，不写入 Profile/仓库；打开面板才触发，不后台轮询；自我更新会重载面板界面。
- 强制结束进程/断电时 `beforeunload` 无法保证；界面只能提示保持 DSH 打开，并在重新打开后重试。
- 不要把 UI 提示写死 GitHub；GitLab/Bitbucket 用 `{provider}` 平台名（已有回归测试）。
- 不要动已有的 tag：`1.3.0` 指向 `a889a69`、`v1.4.0` 指向 `3daf91c`、`v1.4.1` 指向 `2e2f91d`。发布记录/文档提交在 tag 之后是正常的。
- Awesome PR 未合并前，插件市场索引不保证已显示；用户此前已确认无需重复发布 npm 或重建 PR，卡点仅是时间门槛 + 维护方审核。

## 12. 当前待办

- [ ] 关注 Awesome DSH Plugin PR `#28074`（open）：`Submission gate` 已于 2026-12-31 重跑并通过，PR 描述已同步到 `1.4.1`，**只等维护方审核合并**。`1.4.1` 的 npm、GitHub、tag 均已完成。
- [ ] 没有其他功能性待办；用户如提出新改动，按第 10 节 bump 版本、测试、发布、推送，不覆盖已上线版本。
