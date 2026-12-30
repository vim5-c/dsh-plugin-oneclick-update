# 发布到 DSH 插件市场

本插件已经具备发布所需的 npm 包结构、DSH Bundle 声明、客户端入口、图标与 MIT 许可证。发布到社区插件市场需要先公开 GitHub 仓库并发布 npm 包，然后向 **Awesome DSH Plugin** 提交一个 YAML 文件；市场页面会根据仓库与 npm 数据生成。

> 当前发布状态（2026-12-30，Asia/Shanghai）：GitHub 仓库 [vim5-c/dsh-plugin-oneclick-update](https://github.com/vim5-c/dsh-plugin-oneclick-update) 已公开并推送，版本代码提交为 `a889a69`（`feat: add dedicated batch mode, select-first-five, and batch uninstall`），标签 `v1.3.0` 已推送；`main` 之后仅追加了发布记录文档提交。npm 包 [dsh-plugin-oneclick-update](https://www.npmjs.com/package/dsh-plugin-oneclick-update) 已上线 **`1.3.0` 且 `latest` 为 `1.3.0`**；该版本在自动更新、启停/批量操作与 GitLab/Bitbucket 来源之上，新增了专用批量设置模式、按当前排列顺序一键选五个，以及带确认与进度提示的批量卸载。发布采用 npm staged publishing（暂存发布），并由账号 `w-b` 在 npm 网页用已绑定的安全密钥批准，暂存队列已清空。Awesome DSH Plugin 收录 [PR #28074](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28074) 已提交并已更新描述；PR 仍开放，`Submission gate` 可能因仓库创建不足 1 天而暂时失败，该检查会自动重跑，无需重复提交；合并时间由市场维护方决定。

## 无法直接访问 GitHub 时：先只发 npm

GitHub 不是发布 npm 包的前提。npm 注册表在当前网络环境可访问，可以先走 **npm 单通道**：

1. 用 `npm login` 登录 npm（在 npm 网站注册账号并验证邮箱即可，不需要 GitHub 账号）。
2. 在本插件目录运行 `npm publish --access public`。包名 `dsh-plugin-oneclick-update` 已确认未被占用。
3. 本插件 `package.json` 已包含 `dsh-plugin` 关键字、`dsh.bundle`（指向 `cordis.patch.yml`）以及 `exports`/`files`，符合 `dsh-pick` 的自动收录条件。根据 `dsh-pick` 0.7.8 的 README：**npm 上带 `dsh-plugin` 关键字且声明 `dsh.bundle` 的包每天会自动收进它的目录，不需要提交 PR**。`dsh-pick · DSH plugin picks` 正是本机 DSH 已配置的索引之一，收录后可在 `plugin_market` 中看到。
4. 发布后，用户无需 GitHub 就能安装：
   ```powershell
   dsh plugin --profile web add dsh-plugin-oneclick-update
   ```
   也可以在 DSH 插件管理/市场中按包名安装。npm 来源安装后，本插件的 npm 更新路径即可用于它自己。

如果想让源码也有一个公开主页，可把仓库托管到 **Gitee（码云）**、**GitCode** 等国内可访问的平台；之后在 `package.json` 的 `repository` / `homepage` 里填该平台地址，并正常推送代码与创建版本 Tag。代码托管在 Gitee 不影响 npm 安装，也不影响 `dsh-pick` 按 npm 元数据自动收录。

需要如实说明的边界：

- **Awesome DSH Plugin** 的收录 PR 要求仓库地址为 GitHub，并且要在 GitHub 上 Fork / 提 PR。无法使用 GitHub 时，这一条市场入口暂时走不通；`dshmarket.com` 的发布指南同样以 npm 包加上 GitHub `repository` 关联、向 awesome-dsh-plugin 提 PR 为主，不能保证仅 Gitee + npm 会被它收录。
- `dsh-pick` 自动收录的是 npm 包元数据与按日更新的目录，通常不是发布后立刻出现；若某天目录没有抓到，可在能访问 GitHub 时再通过它的「提交插件」表单补录。
- 本插件自己的 Git 更新逻辑只识别公开的 GitHub、GitLab（`gitlab.com`）、Bitbucket（`bitbucket.org`）来源；托管在 Gitee 或自建 Git 主机时请让用户**从 npm 安装**，这样更新仍走稳定的 npm 原生通道。

如果以后能使用 GitHub，再按下面第 1–5 节补全 GitHub 仓库与 Awesome DSH Plugin 收录即可；npm 发布部分可以先用上面的简化流程完成。

## 1. 补全作者与仓库信息

`package.json` 里的作者、仓库、主页与问题反馈地址已补充为本仓库信息：

```json
{
  "author": "vim5-c",
  "repository": {
    "type": "git",
    "url": "https://github.com/vim5-c/dsh-plugin-oneclick-update.git"
  },
  "homepage": "https://github.com/vim5-c/dsh-plugin-oneclick-update#readme",
  "bugs": {
    "url": "https://github.com/vim5-c/dsh-plugin-oneclick-update/issues"
  }
}
```

市场 YAML 已同步为 `submission/vim5-c__dsh-plugin-oneclick-update.yml`。

## 2. 推送到 GitHub

公开仓库 `dsh-plugin-oneclick-update` 已创建，如需重新初始化仓库，可在插件目录执行：

```powershell
git init
git add .
git commit -m "feat: one-click updater with npm and GitHub sources"
git branch -M main
git remote add origin https://github.com/vim5-c/dsh-plugin-oneclick-update.git
git push -u origin main
```

推送后，在仓库首页右侧的 **About → Topics** 添加 `dsh-plugin`（发布说明要求）。

## 3. 发布到 npm

在同一个目录登录并发布：

```powershell
npm login
npm whoami
npm test
npm pack --dry-run
npm publish --access public
```

`npm login` 会要求在浏览器或终端中完成账号登录与验证码，验证码只在你的终端里输入。

发布后验证：

```powershell
npm view dsh-plugin-oneclick-update version
```

当前提交暂存版本为 `1.4.1`（`1.4.0` 已在线上）。对于开启了 2FA 且要求暂存发布的 npm 账号，实际发布流程为：

```powershell
npm stage publish --access public
```

命令提交成功后，记录返回的 stage id。随后在 npm 网页 **Settings → Staged Packages** 点击 **批准**，按页面提示用账号已绑定的安全密钥/通行密钥批准；也可以在有 2FA 凭据的终端执行 `npm stage approve <stage-id>`。

发布记录：

| 版本 | 日期 | stage id | 结果 |
| --- | --- | --- | --- |
| `1.3.0` | 2026-12-30 | `1e876873-c5fd-4852-a712-abb31ed8168e` | 网页批准成功 |
| `1.4.0` | 2026-12-30 | `640d0ba2-5871-42d1-9cef-c2117c1a59ab` | 网页批准成功，`npm stage list` 返回空列表 |
| `1.4.1` | 2026-12-30 | `de35e19a-16c5-4de3-b3e1-4d3d7b7724e2` | 已暂存，等待网页批准 |

`npm stage publish` 这条命令在 PowerShell 里会因为 npm 的 `warn stage`（`repository.url` 规范化提示）走 stderr 而显示为“退出码 1”，但同一输出末尾的 `+ dsh-plugin-oneclick-update@1.4.0 (staged with id …)` 说明暂存其实成功了——**以 `npm stage list` 为准**，不要凭退出码重复暂存。

注意：

- 生成粒度 token 时需要启用 Bypass 2FA 并有对应发布权限；普通 token 可能只能暂存、不能批准。不要把任何 token、验证码或恢复码写入仓库、文档或聊天。
- npm 官方文档说明暂存版本发布（`npm stage publish`）不需要 2FA，但批准（`npm stage approve`）需要 2FA 证明；部分旧版 npm CLI 或不支持安全密钥的终端可能无法完成批准，此时在 npm 网页审批更稳。
- 发布前先运行 `node --check client.js`、`node --test test/updater.test.mjs`（当前 36 项通过）和 `npm pack --dry-run`，确认只包含预期的插件运行与说明文件，不包含 `.research`、临时文件或凭据。

本次 `1.3.0` 的实际发布结果：

1. `v1.3.0` 的版本代码提交为 `a889a69`，标签 `v1.3.0` 指向该提交；之后 `main` 追加了 `5f17162` 的发布记录文档更新。npm 包 `dsh-plugin-oneclick-update@1.3.0` 的 tarball 为 `https://registry.npmjs.org/dsh-plugin-oneclick-update/-/dsh-plugin-oneclick-update-1.3.0.tgz`，共 11 个文件。
2. 用 `npm view dsh-plugin-oneclick-update version dist-tags` 确认返回 `1.3.0`、`latest: 1.3.0`。
3. 市场 PR #28074 的描述已同步到 `v1.3.0` 的能力与发布状态；合并前继续保持关注即可，不需要为 npm 发布重复创建 PR。

后续发版时：修改代码 → 更新 `package.json` 的 `version`（已发布版本不可覆盖）→ 重新运行测试与 `npm pack --dry-run` → `npm stage publish --access public` → 完成 2FA 批准 → 验证 `npm view` → 推送 GitHub `main` 和新的版本 Tag。

后续发版前先用 `npm view dsh-plugin-oneclick-update version` 确认线上版本，并提升 `package.json` 中的版本号。如果改用新的包名（如 `@你的npm用户名/dsh-plugin-oneclick-update`），需要同步修改 README 与市场 YAML。
## 4. 向 Awesome DSH Plugin 提交收录

Awesome DSH Plugin 的收录方式是：向 [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提交一个只新增 **一个 YAML 文件** 的 Pull Request。README 和站点由维护方脚本自动生成，**不要手改 README**。

1. 在 GitHub Fork 仓库 `awesome-dsh-plugin/awesome-dsh-plugin`。
2. 在你 Fork 的 `main` 分支中新增文件：
   `data/plugins/<你的GitHub用户名>__<仓库名>.yml`
   例如用户名是 `octocat`、仓库名是 `dsh-plugin-oneclick-update`，文件就是：
   `data/plugins/octocat__dsh-plugin-oneclick-update.yml`
3. 内容参考本仓库的 `submission/vim5-c__dsh-plugin-oneclick-update.yml`，并确认：
   - `url` 是 GitHub 仓库地址；
   - `name` 是 `vim5-c/仓库名`；
   - `category` 使用维护方列出的取值之一；本模板用了 `dev`（更新管理类）；
   - `description.en` 是一行、以英文句号结尾，`description.zh` 以中文句号结尾；
   - 文件中不要写 YAML 注释。
4. 向 `awesome-dsh-plugin/awesome-dsh-plugin` 的 `main` 分支提交 PR，标题可用 `Add vim5-c/dsh-plugin-oneclick-update`，说明里写清插件的用途、npm 包名和 GitHub 仓库地址。
5. 等待维护方审核合并；站点索引与 DSH 插件市场随后自动更新。

当前已提交的 PR：[awesome-dsh-plugin/awesome-dsh-plugin#28074](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/28074)。新增文件为 `data/plugins/vim5-c__dsh-plugin-oneclick-update.yml`。

参考：

- 贡献指南：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md
- 市场索引：https://awesome-dsh-plugin.com/index.json

本机 DSH 还配置了另一个聚合索引 **dsh-pick · DSH plugin picks**（`AIcivilization/dsh-pick`）。它不是本插件的主要提交通道；完成 GitHub 公开与 npm 发布后，是否以及何时出现在 dsh-pick 取决于该索引自己的收录规则，不在本次 PR 中保证。

## 5. 发布前自检清单

- [x] `npm test` 全部通过（36 项）。
- [x] `package.json` 的 `name`、`version`、`author`、`repository`、`license` 已更新；当前仓库版本 `1.3.0` 与 npm 线上版本一致。
- [x] `npm pack --dry-run` 只包含预期的插件运行与说明文件，不包含 `.research`、真实用户数据或密钥。
- [x] GitHub 仓库公开、默认分支为 `main`、已添加 `dsh-plugin` Topic。
- [x] `npm view dsh-plugin-oneclick-update version` 返回已发布版本 `1.4.0`，且 `dist-tags.latest` 为 `1.4.0`。
- [x] 市场 YAML 位于 `data/plugins/<owner>__<repo>.yml`，且描述是一行句子。
- [x] PR 只新增该 YAML 文件，没有手改生成的 README。

## 常见问题

- **只在 GitHub 开源、没发 npm，可以吗？** 市场可以被引导到仓库，但安装来源需要用户能解析到包。发到 npm 后体验最稳，也便于使用本插件的 npm 更新路径。
- **为什么 `icon` 没填？** Awesome 的市场卡片图标只接收托管在 GitHub 的 PNG/JPG/WebP 位图，不接受 SVG。当前的 `icon.svg` 是 DSH 插件图标；以后把 180×180 的 PNG 放到仓库 `assets/icon-180.png`，再在 YAML 增加 `icon:` 即可。
- **需要 `tarball` 字段吗？** 不需要。本插件可以从 npm 或 GitHub 安装，`tarball` 仅用于无法从源码安装的预构建包。
- **发布后如何让本插件自己更新？** 发布到 npm 后，用 npm 重新安装一次，使 Profile 中记录的来源变成 `dsh-plugin-oneclick-update@1.3.0`（而不是本地 `link:` 路径），之后它就能检查并更新自己在 npm 上的新版本。
  从 `1.4.0` 起，面板顶部「自动更新」开关就是**本插件更新自己**：开启后下次进面板检测到新的兼容正式版会自动升级并重载面板。首次从本地 `link:` 来源换到 npm 来源仍需手动装一次。

## 本机网络踩坑（2026-12-30 记录）

- 这台机器上 `github.com` 的 DNS 有时会解析到连不通的 `20.247.166.64`，导致 `git push` 报 `Failed to connect to github.com port 443`，而 `api.github.com`、`raw.githubusercontent.com` 正常。
- 排查顺序：`Resolve-DnsName github.com` 看解析结果 → 用 `curl --resolve github.com:443:<候选IP>` 逐个试（`20.205.243.166`、`140.82.121.4` 当时可用）→ 临时 `git config --local http.curloptResolve "github.com:443:<可用IP>"` 再推，推完 `--unset` 掉，不要把固定 IP 长期写进仓库配置。
- 网络彻底不通时可以先走 npm（注册表可达即可），GitHub 稍后补推；也可用 GitHub MCP 通道提交小文件，但**大文件不要走 MCP**（`client.js` 17 万字符，会整份穿过模型上下文，既慢又容易出错）。
- `git push` 弹出 git-credential-manager 的 “Connect to GitHub” 时，选 **Sign in with your browser**（GitHub 已在浏览器登录时最省事）；不要连点，重复触发会叠出多个授权窗。
