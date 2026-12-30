# 插件一键更新（dsh-plugin-oneclick-update）

站在 DSH 原生插件管理能力之上的更新面板：打开左侧栏 **插件一键更新**，自动检查当前 Profile 中已安装插件的版本，点一次 **一键更新全部** 即可逐个升级或提示如何处理。当前版本 `1.1.0`。

## 支持哪些来源

| 已安装插件的来源 | 检查方式 | 更新方式 |
| --- | --- | --- |
| npm 注册表（`name@version`） | DSH 原生 `pluginManager.listVersions`，只选兼容当前 DSH、未弃用、已发布的正式版中最高版本 | DSH 原生 `pluginManager.updateBundle` |
| GitHub（`github:owner/repo`，未固定提交） | 读取仓库最新提交的 `package.json`，与已安装版本做 SemVer 比较 | 重新安装到最新提交对应的精确 SHA：先由原生管理器移除旧版，再安装新版；失败时尽量恢复旧版本 |
| GitHub（`github:owner/repo#<40位SHA>`，已固定提交） | 同上 | 原生 `updateBundle`，把来源固定到最新提交的 SHA |
| 本地目录（`link:`） | 没有远端版本来源，自动跳过 | 显示指引：在本地目录更新代码（如 `git pull`）后在 DSH 中重新安装/重载 |
| 本地 tarball（`file:` / `.tgz`） | 没有远端版本来源，自动跳过 | 显示指引：下载新版 tarball 后在 DSH 插件管理中重新安装 |
| 其它 Git 主机、无法解析的来源 | 自动跳过并说明 | 暂不支持自动更新；不冒充 npm 或 GitHub 版本 |
| 不兼容、只有预发布版、检查失败 | 不提供更新按钮，显示原因 | 记录错误或跳过，不自动降级、不安装预发布版 |

GitHub 来源还会检查：仓库 `package.json` 的 `name` 必须等于已安装插件名、必须声明 `dsh.bundle`、版本必须是合法 SemVer 且为正式版。GitHub 的检查通过 `api.github.com` 与 `raw.githubusercontent.com` 完成，未登录时受 GitHub 公共 API 频率限制；被限流或网络失败时该行会显示「检查失败」及原因，不会误报可更新。

## 功能

- 打开面板后自动检查已安装插件是否有新版本。
- 只选择「兼容当前 DSH、未被标记弃用、正式版」的最新版本，自动跳过不兼容、预发布或无法检查的版本并说明原因。
- 一键批量更新：按顺序逐个执行，实时显示当前项、进度条与结果；可停止后续更新，当前项会先完成。
- 支持单个插件单独更新、失败项重试、搜索、按状态筛选，适配浅色/深色主题与窄窗口。
- 安装脚本未获批准、自动回滚、需要重启 DSH 等原生回执都会如实展示；**不会自动批准或执行安装脚本**。
- 不自行下载、解压或执行插件代码，也不改写你的 Profile 配置；真正的安装、移除、更新均由 DSH 原生 `pluginManager` 完成。

## 安装

已发布到 npm：[dsh-plugin-oneclick-update](https://www.npmjs.com/package/dsh-plugin-oneclick-update)。在 DSH 插件管理/市场中按包名安装即可：

```powershell
dsh plugin --profile web add dsh-plugin-oneclick-update
```

本地开发时，也可以在 DSH 插件管理中把本目录作为本地插件包安装。安装后左侧栏出现 **插件一键更新** 入口。

## 使用

1. 点击左侧栏 **插件一键更新**。
2. 等待自动检查完成，顶部卡片会显示已安装、可更新、已是最新、暂不处理的数量。
3. 点击 **一键更新全部**；也可以只点某个插件右侧的 **更新**。
4. 若提示「需要重启」，重启 DSH 后新版本生效。

### 关于 GitHub 来源的重装升级

DSH 原生更新只对「固定到提交 SHA」的 Git 包执行更新，因此未固定的 `github:owner/repo` 安装不能直接一键原地升级。本插件的处理流程是：

1. 重新检查 GitHub，确认目标仍是本次扫描到的版本与提交，避免扫描结果过期。
2. 在最近 20 个提交中寻找与当前已安装版本一致的提交，作为回滚候选。
3. 调用 `removeBundle` 移除旧版，再调用 `installBundle` 安装固定到新 SHA 的版本，并核对 Profile 中实际生效的版本。
4. 若安装失败、需要批准安装脚本或版本未生效，则尝试安装回滚候选；界面会明确显示「已自动恢复」或「自动恢复也未成功」。

这一步会短暂移除再安装插件；如果仓库最近 20 个提交里找不到与旧版本一致的提交，就无法自动恢复旧版本，界面会如实提示，而不是假装回滚成功。回滚只恢复插件本身，不恢复插件自己的用户数据。

## 行为说明

- 更新依赖当前 DSH 提供 `remote.pluginManager` 服务。
- 版本比较遵循 SemVer：忽略预发布版本，只有严格高于当前版本的兼容正式版才会被选中。
- 若原生更新失败并报告已自动恢复，界面会显示回滚结果；恢复失败会明确提示。
- GitHub 未固定来源需要先移除再安装，属于两步操作；其检查逻辑与回滚候选查找已有单元测试覆盖。

## 开发与测试

```powershell
node --check client.js
node --test test/updater.test.mjs
```

当前共 27 项单元测试全部通过。纯逻辑（版本选择、来源分类、GitHub 检查、错误与提示文案映射等）在 `client.js` 的 `internals` 中导出，测试直接加载浏览器模块并验证这些函数。

## 发布到插件市场

插件已发布到 [npm](https://www.npmjs.com/package/dsh-plugin-oneclick-update)（`v1.1.0`），并已向 Awesome DSH Plugin 提交 [收录 PR #28074](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28074)。发布状态、后续发版步骤与自检清单见 [docs/PUBLISHING.md](docs/PUBLISHING.md)；市场条目位于 `submission/vim5-c__dsh-plugin-oneclick-update.yml`。

## 许可证

[MIT](LICENSE)
