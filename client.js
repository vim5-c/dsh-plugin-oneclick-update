window.__ModuleLoader__.load({
  id: 'dsh-plugin-oneclick-update',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef, useMemo, useCallback } = React

    const NS = 'plugin-oneclick-update'
    const PACKAGE = 'dsh-plugin-oneclick-update'
    const CHECK_TIMEOUT_MS = 20000
    const UPDATE_TIMEOUT_MS = 8 * 60 * 1000
    const CHECK_CONCURRENCY = 4

    const STRINGS = {
      zh: {
        nav: '插件一键更新',
        eyebrow: 'PLUGIN UPDATER',
        heroTitle: '插件一键更新',
        heroSubtitle: '一键更新、启用、停用或卸载面板中的其他 DSH 插件，支持批量设置与本插件自动更新自己；兼容 npm、GitHub、GitLab、Bitbucket 等来源，进度、回滚与重启提示一目了然。',
        autoUpdate: '自动更新',
        autoUpdateScope: '仅指本插件自动更新自己，不会自动更新面板里的其他插件',
        autoOn: '已开启',
        autoOff: '已关闭',
        autoBannerTitle: '自动更新已开启',
        autoBannerSub: '每次打开本页面，检查到本插件的新版本后会自动更新自己；其他插件不会被动，需要你手动更新。更新会重新加载本面板界面，属于正常现象，期间请保持 DSH 打开。',
        selfUpdatedNotice: '本插件已自动更新到 v{version}，界面正在重新加载；若未变化，请重启 DSH 后生效。',
        selfUpdateNowHint: '本插件发现新版本 v{version}，点击后将自己更新本插件；更新会重新加载本面板界面。',
        autoSummaryPrefix: '自动更新：',
        waitTitle: '正在更新，请耐心等待',
        waitSub: '请停留在本页，不要跳转到对话框、关闭窗口或刷新页面；更新完成后再离开。',
        selectAll: '全选当前列表',
        clearSelection: '取消选择',
        selectedCount: '已选 {count} 个',
        selectPlugin: '选择 {name}',
        batchSettings: '批量设置',
        batchExit: '退出批量',
        batchSettingsHint: '进入批量模式后显示每行勾选框和批量操作',
        selectFirstFive: '一键选五个',
        selectFirstFiveMore: '再选五个',
        selectFirstFiveHint: '按当前列表的显示顺序，选中前 5 个可选插件；已有选择时继续选中接下来的 5 个并保留之前的选择',
        selfHint: '本插件可以更新自己（开启上方「自动更新」或点本行的更新），但启用/停用请在「插件监管中心」操作。',
        bulkUpdate: '更新选中 ({count})',
        bulkEnable: '启用选中 ({count})',
        bulkDisable: '停用选中 ({count})',
        bulkUninstall: '卸载选中 ({count})',
        bulkUninstallHint: '仅卸载可移除的已选插件；内置或受管理插件会自动跳过',
        rowEnable: '启用',
        rowDisable: '停用',
        enabling: '启用中…',
        disabling: '停用中…',
        rowEnableAria: '启用 {name}',
        rowDisableAria: '停用 {name}',
        phaseEnabled: '已启用',
        phaseDisabled: '已停用',
        phaseEnabledRestart: '已启用，重启 DSH 后生效',
        phaseDisabledRestart: '已停用，重启 DSH 后生效',
        phaseEnabledOverridden: '已启用（当前配置可能覆盖生效状态）',
        phaseDisabledOverridden: '已停用（当前配置可能覆盖生效状态）',
        phaseToggleFailed: '操作未成功：{reason}',
        phaseToggleNotEffective: '{action}未生效：当前状态没有改变，请前往插件监管中心查看。',
        phaseRemoving: '正在卸载…',
        phaseRemoved: '已卸载',
        phaseRemoveRestart: '已卸载，重启 DSH 后完成清理',
        phaseRemoveFailed: '卸载未成功：{reason}',
        toggleEnableWord: '启用',
        toggleDisableWord: '停用',
        toggleProgressTitle: '正在{action} {name}',
        toggleProgressCount: '第 {current} / {total} 个',
        toggleProgressWaitSub: '正在通过 DSH 原生插件管理逐个{action}，单个插件可能需要几分钟，请耐心等待并保持 DSH 打开。',
        toggleProgressSub: '正在通过 DSH 原生插件管理逐个{action}，请保持 DSH 打开。',
        toggleSummaryOk: '已{action} {succeeded} 个插件',
        toggleSummaryPartial: '{action}完成：{succeeded} 个成功，{failed} 个失败',
        toggleSummaryFailed: '{action}未成功：{failed} 个失败',
        refresh: '重新检查',
        primaryChecking: '正在检查更新…',
        primaryUpdate: '一键更新全部 ({count})',
        primarySelfOnly: '仅本插件可更新（请在插件监管中心操作）',
        primaryLatest: '全部已是最新',
        primaryNoUpdates: '没有可更新项',
        primaryRetryLoad: '重新加载',
        primaryRunning: '更新中 {current}/{total}',
        primaryRemoving: '卸载中 {current}/{total}',
        stopQueue: '停止后续',
        stopping: '将停止后续',
        forceAbort: '强制终止',
        forceAborting: '正在终止…',
        statInstalled: '已安装插件',
        statInstalledSub: '来自当前 DSH Profile',
        statAvailable: '可更新',
        statAvailableSubHas: '有新版本可用',
        statAvailableSubNone: '全部为最新',
        statScanning: '正在检查…',
        statLatest: '已是最新',
        statLatestSub: '包含本次已更新',
        statOther: '暂不处理',
        statOtherSub: '本地/其他来源、不兼容或检查失败',
        tabAll: '全部',
        tabUpdate: '可更新',
        tabLatest: '已是最新',
        tabOther: '其他',
        searchPlaceholder: '搜索插件名或版本…',
        searchAria: '搜索插件',
        statusPending: '待检查',
        statusChecking: '检查中…',
        statusUpdating: '更新中…',
        statusUpdate: '可更新',
        statusLatest: '已是最新',
        statusUpdated: '已更新',
        statusRestart: '待重启',
        statusBlocked: '暂不可更新',
        statusSkipped: '其他来源',
        statusError: '检查失败',
        statusFailed: '更新失败',
        disabledBadge: '已停用',
        descFallback: '已安装的 DSH 插件',
        rowUpdate: '更新',
        rowRetry: '重试',
        rowCheckRetry: '重试检查',
        rowDoneAria: '无需操作',
        reasonCheckFailed: '检查版本失败：{detail}',
        reasonIncompatible: '跳过：v{version} 需要更高版本的 DSH（{detail}）',
        reasonIncompatibleBare: '与当前 DSH 版本不兼容',
        reasonDeprecated: '跳过：v{version} 已被标记为弃用',
        reasonNotUpdatable: '此插件来自本地或自定义来源，暂时无法为它自动找到新版本。',
        noticeGitUpdate: '{provider} 最新提交 {sha} 的 package.json 版本为 v{version}，可升级。',
        noticeGitLatest: '已核对 {provider} 最新提交 {sha}：package.json 版本为 v{version}，没有更高的正式版本。',
        reasonLocalLink: '本地目录插件（link:）没有远端版本来源，无法自动更新；请在该目录更新代码（如 git pull）后重新安装。',
        reasonLocalTarball: '本地安装包（file:）没有远端版本来源，无法自动更新；请替换为新版 tgz 后重新安装。',
        reasonGitUnsupported: '此 Git 来源暂不支持自动检查更新；目前支持 GitHub、GitLab、Bitbucket 的 owner/repo 形式来源。',
        reasonGitPrerelease: '跳过：最新 Git 提交 v{version} 是预发布版，只升级正式版。',
        phaseUpdated: '已更新至 v{version}',
        phaseRestart: '已安装 v{version}，重启 DSH 后生效',
        phaseOverridden: '已更新至 v{version}（当前配置可能覆盖生效版本）',
        phaseVerified: '更新请求回执异常，但已确认实际版本为 v{version}。',
        phaseRestored: '更新未成功（{reason}），已自动恢复到 v{version}',
        phaseFailed: '更新未成功：{reason}',
        phaseRestoreFailed: '更新未成功：{reason}；自动恢复也未成功，请前往插件管理查看。',
        phaseBuildBlocked: '更新被暂缓：安装脚本尚未获批准，请前往插件管理查看。',
        phaseNotEffective: '更新未生效：当前仍为 v{version}，请稍后重试或前往插件管理查看。',
        errBusy: '插件管理正忙，请稍后再试。',
        errInvalidSpec: '该插件不支持原地更新。',
        errNoUpdate: '已经是最新版本。',
        errReleaseChanged: '可用版本刚刚发生变化，请重新检查后再试。',
        errRestartRequired: 'DSH 需要先重启才能继续更新。',
        errBundleInUse: '插件正在使用中，请重启 DSH 后再试。',
        errTimeout: '操作超时，请刷新后确认实际版本。',
        errUnavailable: '当前 DSH 未提供插件管理服务，无法检查或更新。',
        errNotFound: '更新源中未找到该插件。',
        errSourceNameMismatch: '仓库 package.json 的 name 与已安装插件不一致，已跳过该来源。',
        errSourceNotBundle: '仓库 package.json 未声明 dsh.bundle，不是可安装的 DSH 插件包。',
        errSourceBadVersion: '仓库 package.json 的 version 不是有效的 SemVer 版本。',
        errSourceNoCommit: '无法读取 Git 仓库的最新提交。',
        errPendingBuilds: '新版包含尚未获批准的安装脚本。',
        errNotRemovable: '该插件为内置或受管理插件，不能卸载。',
        errManagementRequired: '该插件承担插件管理功能，不能停用或卸载。',
        errStopProfile: '当前 DSH 未开启热重载，无法安全卸载正在运行的插件；请重启 DSH 后再试。',
        errCancelled: '操作已取消。',
        errGeneric: '操作失败：{detail}',
        errUnknown: '未知错误',
        restartBannerTitle: '有 {count} 项插件变更需要重启 DSH 后生效',
        restartBannerSub: '相关变更已写入，无需重复操作；重启 DSH 后生效。',
        progressTitle: '正在更新 {name}',
        progressCount: '第 {current} / {total} 个',
        progressSub: '正在从 v{from} 升级到 v{to}，请停留在本页并保持 DSH 打开。',
        progressSubGit: '正在将 Git 来源固定到 v{to} 的提交并重装升级；期间会短暂移除旧版，失败时自动恢复，请停留在本页并保持 DSH 打开。',
        progressStopNote: '已选择停止：当前插件处理完成后，将不再继续后面的更新。',
        progressWaitNote: '批量操作由 DSH 原生插件管理器逐个执行，单个插件可能需要几分钟，请耐心等待并保持 DSH 打开。',
        progressForceNote: '已强制终止：面板不再等待回执，剩余插件未处理；DSH 后台可能仍在收尾，请稍后重新检查确认状态。',
        progressNote: '更新由 DSH 原生插件管理器逐个执行，失败时会按管理器回执如实提示。',
        summaryOk: '本次更新完成：{succeeded} 个插件已升级',
        summaryPartial: '本次更新完成：{succeeded} 个成功，{failed} 个失败',
        summaryFailed: '本次更新未成功：{failed} 个失败',
        summaryStopped: '已停止后续更新：已完成 {completed}/{total} 个',
        summaryAborted: '已强制终止：已完成 {completed}/{total} 个，剩余未处理',
        summaryRestartPart: '，其中 {count} 个待重启生效',
        removeWaitTitle: '正在卸载，请不要关闭 DSH',
        removeProgressWaitSub: '正在通过 DSH 原生插件管理移除依赖，单个插件可能需要几分钟，请耐心等待；完成后若提示需要重启，请重启 DSH。',
        removeWaitSub: '请停留在本页面，不要跳转到对话框、关闭窗口或刷新页面；等待卸载完成后再离开。',
        removeProgressTitle: '正在卸载 {name}',
        removeProgressSub: '正在通过 DSH 原生插件管理移除依赖；完成后若提示需要重启，请重启 DSH。',
        removeConfirmTitle: '确认卸载 {count} 个插件？',
        removeConfirmSub: '将按当前列表顺序逐个从当前 Profile 移除下列插件：',
        removeConfirmWarn: '卸载会停用并移除插件依赖，可能需要重启 DSH 才能生效；插件自身的数据或配置不保证一并清除。确认后无法在本页面撤销。',
        removeCancel: '取消',
        removeConfirmAction: '确认卸载 ({count})',
        removeListAria: '待卸载插件列表',
        removeSummaryOk: '本次卸载完成：成功移除 {succeeded} 个插件',
        removeSummaryPartial: '本次卸载完成：{succeeded} 个成功，{failed} 个失败',
        removeSummaryFailed: '本次卸载未成功：{failed} 个失败',
        loadingBundles: '正在读取已安装插件…',
        loadErrorTitle: '无法加载插件列表',
        loadErrorSub: '请确认 DSH 的插件管理服务可用后重试。',
        checkingTitle: '正在检查可用版本…',
        checkingSub: '正在读取每个插件的版本源，请稍候。',
        emptySearchTitle: '没有找到匹配的插件',
        emptySearchSub: '试试其他关键词，或切换分类查看。',
        emptyUpdateTitle: '所有插件都已是最新',
        emptyUpdateSub: '当前没有兼容的正式版更新可用。',
        emptyLatestTitle: '还没有已是最新的插件',
        emptyLatestSub: '可更新的插件处理完成后会出现在这里。',
        emptyOtherTitle: '没有需要跳过的插件',
        emptyOtherSub: '当前所有已安装插件都能正常检查。',
        emptyAllTitle: '还没有已安装的插件',
        emptyAllSub: '从插件市场安装插件后，再回来这里检查更新。',
        clearFilters: '清除筛选',
        footerChecked: '检查时间：{time}',
        footerNever: '尚未完成检查',
        footerInstalled: '已安装 {count} 个',
        footerPrivacy: '更新、启停与卸载由 DSH 原生插件管理执行 · 本插件不改写配置、不执行自定义脚本',
        errorBoundaryTitle: '插件界面遇到了一点问题',
        errorBoundarySub: '刷新页面或重新打开左侧栏入口即可重试。',
        reloadPage: '刷新页面',
        timeLocale: 'zh-CN',
      },
      en: {
        nav: 'Plugin Updater',
        eyebrow: 'PLUGIN UPDATER',
        heroTitle: 'Plugin One-Click Update',
        heroSubtitle: 'Update, enable, disable or uninstall other installed DSH plugins in one place, with batch tools and a self auto-update for this plugin; supports npm, GitHub, GitLab and Bitbucket sources with clear progress, rollback and restart guidance.',
        autoUpdate: 'Auto-update',
        autoUpdateScope: 'Means this plugin updates itself automatically; other plugins are never updated automatically',
        autoOn: 'On',
        autoOff: 'Off',
        autoBannerTitle: 'Auto-update is on',
        autoBannerSub: 'Each time you open this page, a newer version of this plugin is updated automatically after the check; other plugins are untouched and still need manual updates. Updating reloads this panel UI, which is expected — keep DSH open meanwhile.',
        selfUpdatedNotice: 'This plugin updated itself to v{version} and the UI is reloading; restart DSH if the change is not visible.',
        selfUpdateNowHint: 'A newer version v{version} of this plugin is available. Click to update this plugin itself; the panel UI will reload.',
        autoSummaryPrefix: 'Auto-update: ',
        waitTitle: 'Updating — please wait',
        waitSub: 'Stay on this page. Do not switch to the chat, close the window, or refresh until the update finishes.',
        selectAll: 'Select all shown',
        clearSelection: 'Clear selection',
        selectedCount: '{count} selected',
        selectPlugin: 'Select {name}',
        batchSettings: 'Batch actions',
        batchExit: 'Exit batch',
        batchSettingsHint: 'Show per-plugin checkboxes and batch actions',
        selectFirstFive: 'Select 5',
        selectFirstFiveMore: 'Select 5 more',
        selectFirstFiveHint: 'Select the first 5 selectable plugins in the current list order; when something is already selected, continue with the next 5 and keep the prior selection',
        selfHint: 'This plugin may update itself (turn on the Auto-update switch above, or use Update here), but enable or disable it in Plugin Manager.',
        bulkUpdate: 'Update selected ({count})',
        bulkEnable: 'Enable selected ({count})',
        bulkDisable: 'Disable selected ({count})',
        bulkUninstall: 'Uninstall selected ({count})',
        bulkUninstallHint: 'Only removable selected plugins are uninstalled; built-in or managed plugins are skipped',
        rowEnable: 'Enable',
        rowDisable: 'Disable',
        enabling: 'Enabling…',
        disabling: 'Disabling…',
        rowEnableAria: 'Enable {name}',
        rowDisableAria: 'Disable {name}',
        phaseEnabled: 'Enabled',
        phaseDisabled: 'Disabled',
        phaseEnabledRestart: 'Enabled. Restart DSH to activate it.',
        phaseDisabledRestart: 'Disabled. Restart DSH for the change to take effect.',
        phaseEnabledOverridden: 'Enabled (your configuration may override the active state).',
        phaseDisabledOverridden: 'Disabled (your configuration may override the active state).',
        phaseToggleFailed: 'Action failed: {reason}',
        phaseToggleNotEffective: '{action} did not take effect: the state is unchanged. Check Plugin Manager.',
        phaseRemoving: 'Uninstalling…',
        phaseRemoved: 'Uninstalled',
        phaseRemoveRestart: 'Uninstalled. Restart DSH to finish cleanup.',
        phaseRemoveFailed: 'Uninstall failed: {reason}',
        toggleEnableWord: 'Enable',
        toggleDisableWord: 'Disable',
        toggleProgressTitle: '{action} {name}',
        toggleProgressCount: 'Item {current} of {total}',
        toggleProgressWaitSub: 'Applying {action} one by one through the native DSH Plugin Manager. A single plugin can take several minutes — please wait and keep DSH open.',
        toggleProgressSub: 'Applying {action} one by one through the native DSH Plugin Manager. Keep DSH open.',
        toggleSummaryOk: '{action} finished: {succeeded} plugin(s)',
        toggleSummaryPartial: '{action} finished: {succeeded} succeeded, {failed} failed',
        toggleSummaryFailed: '{action} failed: {failed} failed',
        refresh: 'Check again',
        primaryChecking: 'Checking for updates…',
        primaryUpdate: 'Update all ({count})',
        primarySelfOnly: 'Only this plugin can update (use Plugin Manager)',
        primaryLatest: 'Everything is up to date',
        primaryNoUpdates: 'Nothing to update',
        primaryRetryLoad: 'Reload',
        primaryRunning: 'Updating {current}/{total}',
        primaryRemoving: 'Uninstalling {current}/{total}',
        stopQueue: 'Stop after current',
        stopping: 'Stopping after current',
        forceAbort: 'Force stop',
        forceAborting: 'Stopping…',
        statInstalled: 'Installed plugins',
        statInstalledSub: 'In the current DSH profile',
        statAvailable: 'Updates available',
        statAvailableSubHas: 'New versions are ready',
        statAvailableSubNone: 'All up to date',
        statScanning: 'Checking…',
        statLatest: 'Up to date',
        statLatestSub: 'Includes updates applied now',
        statOther: 'Not handled',
        statOtherSub: 'Local/other sources, incompatible or failed checks',
        tabAll: 'All',
        tabUpdate: 'Updates',
        tabLatest: 'Up to date',
        tabOther: 'Other',
        searchPlaceholder: 'Search plugin name or version…',
        searchAria: 'Search plugins',
        statusPending: 'Pending',
        statusChecking: 'Checking…',
        statusUpdating: 'Updating…',
        statusUpdate: 'Update available',
        statusLatest: 'Up to date',
        statusUpdated: 'Updated',
        statusRestart: 'Restart needed',
        statusBlocked: 'Not available yet',
        statusSkipped: 'Other source',
        statusError: 'Check failed',
        statusFailed: 'Update failed',
        disabledBadge: 'Disabled',
        descFallback: 'Installed DSH plugin',
        rowUpdate: 'Update',
        rowRetry: 'Retry',
        rowCheckRetry: 'Retry check',
        rowDoneAria: 'No action needed',
        reasonCheckFailed: 'Could not check versions: {detail}',
        reasonIncompatible: 'Skipped: v{version} requires a newer DSH ({detail})',
        reasonIncompatibleBare: 'incompatible with this DSH version',
        reasonDeprecated: 'Skipped: v{version} is marked as deprecated',
        reasonNotUpdatable: 'This plugin comes from a local or custom source, so no newer version can be found for it automatically.',
        noticeGitUpdate: 'The latest {provider} commit {sha} has package.json version v{version}, ready to upgrade.',
        noticeGitLatest: 'Checked the latest {provider} commit {sha}: package.json is v{version}; no newer stable version yet.',
        reasonLocalLink: 'Local directory plugins (link:) have no remote version source and cannot auto-update. Update the directory (for example git pull) and reinstall.',
        reasonLocalTarball: 'Local package plugins (file:) have no remote version source and cannot auto-update. Replace the tgz and reinstall.',
        reasonGitUnsupported: 'This Git source is not checked automatically yet; GitHub, GitLab and Bitbucket owner/repo sources are supported.',
        reasonGitPrerelease: 'Skipped: the latest Git commit is prerelease v{version}; only stable versions are upgraded.',
        phaseUpdated: 'Updated to v{version}',
        phaseRestart: 'v{version} installed. Restart DSH to activate it.',
        phaseOverridden: 'Updated to v{version} (your configuration may override the active version).',
        phaseVerified: 'The update receipt was unexpected, but the installed version is confirmed as v{version}.',
        phaseRestored: 'Update failed ({reason}). Automatically restored to v{version}.',
        phaseFailed: 'Update failed: {reason}',
        phaseRestoreFailed: 'Update failed: {reason}. Automatic restore also failed; check Plugin Manager.',
        phaseBuildBlocked: 'Update held: install scripts are not approved yet. Check Plugin Manager.',
        phaseNotEffective: 'Update did not take effect: still v{version}. Retry later or check Plugin Manager.',
        errBusy: 'Plugin Manager is busy. Try again shortly.',
        errInvalidSpec: 'This plugin cannot be updated in place.',
        errNoUpdate: 'It is already up to date.',
        errReleaseChanged: 'The available release just changed. Check again and retry.',
        errRestartRequired: 'Restart DSH before continuing this update.',
        errBundleInUse: 'The plugin is in use. Restart DSH and try again.',
        errTimeout: 'The operation timed out. Refresh to confirm the installed version.',
        errUnavailable: 'This DSH build does not expose the plugin management service needed to check or update plugins.',
        errNotFound: 'This plugin was not found in the update source.',
        errSourceNameMismatch: 'The repository package.json name does not match the installed plugin; this source was skipped.',
        errSourceNotBundle: 'The repository package.json does not declare dsh.bundle, so it is not an installable DSH plugin package.',
        errSourceBadVersion: 'The repository package.json version is not valid SemVer.',
        errSourceNoCommit: 'Could not read the latest commit from the Git host.',
        errPendingBuilds: 'The new version contains install scripts that are not approved yet.',
        errNotRemovable: 'This plugin is built in or managed and cannot be uninstalled.',
        errManagementRequired: 'This plugin provides plugin management and cannot be disabled or uninstalled.',
        errStopProfile: 'Hot reload is not available, so a running plugin cannot be safely uninstalled. Restart DSH and try again.',
        errCancelled: 'The operation was cancelled.',
        errGeneric: 'Operation failed: {detail}',
        errUnknown: 'Unknown error',
        restartBannerTitle: '{count} plugin change(s) need a DSH restart to take effect',
        restartBannerSub: 'Changes are saved. No need to repeat the action; restart DSH for them to take effect.',
        progressTitle: 'Updating {name}',
        progressCount: 'Item {current} of {total}',
        progressSub: 'Upgrading v{from} to v{to}. Stay on this page and keep DSH open.',
        progressSubGit: 'Pinning the Git source to the v{to} commit and reinstalling. The old version is briefly removed and restored automatically if this fails; stay on this page and keep DSH open.',
        progressStopNote: 'Stop requested: no further plugins will be updated after the current one finishes.',
        progressNote: 'Updates run one by one through the native DSH Plugin Manager. Failures follow its reported receipt.',
        progressWaitNote: 'Batch operations run one by one through the native DSH Plugin Manager. A single plugin can take several minutes — please wait and keep DSH open.',
        progressForceNote: 'Force stopped: the panel no longer waits for receipts and remaining plugins were skipped. DSH may still be finishing work in the background — re-check later to confirm state.',
        summaryOk: 'Update run finished: {succeeded} plugin(s) upgraded',
        summaryPartial: 'Update run finished: {succeeded} succeeded, {failed} failed',
        summaryFailed: 'Update run failed: {failed} failed',
        summaryStopped: 'Stopped remaining updates: {completed}/{total} processed',
        summaryAborted: 'Force stopped: {completed}/{total} processed, the rest were skipped',
        summaryRestartPart: ', {count} waiting for a restart',
        removeWaitTitle: 'Uninstalling — do not close DSH',
        removeProgressWaitSub: 'Removing the dependency through the native DSH Plugin Manager. A single plugin can take several minutes — please wait. If a restart is reported, restart DSH afterwards.',
        removeWaitSub: 'Stay on this page. Do not switch to the chat, close the window, or refresh until uninstall finishes.',
        removeProgressTitle: 'Uninstalling {name}',
        removeProgressSub: 'Removing the dependency through the native DSH Plugin Manager. If a restart is reported, restart DSH afterwards.',
        removeConfirmTitle: 'Uninstall {count} plugin(s)?',
        removeConfirmSub: 'These plugins will be removed from the current profile one by one in the current list order:',
        removeConfirmWarn: 'Uninstalling disables the plugin and removes its dependency. A DSH restart may be required, and plugin data or settings are not guaranteed to be removed. This cannot be undone from this page.',
        removeCancel: 'Cancel',
        removeConfirmAction: 'Uninstall ({count})',
        removeListAria: 'Plugins to uninstall',
        removeSummaryOk: 'Uninstall finished: {succeeded} plugin(s) removed',
        removeSummaryPartial: 'Uninstall finished: {succeeded} succeeded, {failed} failed',
        removeSummaryFailed: 'Uninstall failed: {failed} failed',
        loadingBundles: 'Loading installed plugins…',
        loadErrorTitle: 'Could not load the plugin list',
        loadErrorSub: 'Make sure the DSH plugin management service is available, then try again.',
        checkingTitle: 'Checking available versions…',
        checkingSub: 'Reading each plugin release source. This may take a moment.',
        emptySearchTitle: 'No matching plugins',
        emptySearchSub: 'Try another keyword or switch category.',
        emptyUpdateTitle: 'Everything is up to date',
        emptyUpdateSub: 'No compatible stable update is available right now.',
        emptyLatestTitle: 'No up-to-date plugins yet',
        emptyLatestSub: 'Plugins appear here after their updates finish.',
        emptyOtherTitle: 'Nothing was skipped',
        emptyOtherSub: 'Every installed plugin can be checked normally.',
        emptyAllTitle: 'No installed plugins yet',
        emptyAllSub: 'Install plugins from the marketplace, then come back to check for updates.',
        clearFilters: 'Clear filters',
        footerChecked: 'Checked: {time}',
        footerNever: 'Not checked yet',
        footerInstalled: '{count} installed',
        footerPrivacy: 'Update, enable/disable and uninstall actions use native DSH Plugin Manager · this plugin never rewrites configs or runs custom scripts',
        errorBoundaryTitle: 'Something went wrong in this panel',
        errorBoundarySub: 'Refresh the page or reopen the sidebar entry to retry.',
        reloadPage: 'Refresh page',
        timeLocale: 'en-US',
      },
    }

    function makeT(lang) {
      const dict = STRINGS[lang] || STRINGS.zh
      return (key, vars) => {
        let value = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (STRINGS.zh[key] ?? key)
        if (vars) {
          for (const [name, replacement] of Object.entries(vars)) {
            value = value.replace(new RegExp('\\{' + name + '\\}', 'g'), String(replacement))
          }
        }
        return value
      }
    }

    const PALETTES = [
      'linear-gradient(135deg,#3b82f6,#6366f1)',
      'linear-gradient(135deg,#0ea5a5,#10b981)',
      'linear-gradient(135deg,#8b5cf6,#d946ef)',
      'linear-gradient(135deg,#f59e0b,#f97316)',
      'linear-gradient(135deg,#ec4899,#f43f5e)',
      'linear-gradient(135deg,#0ea5e9,#22d3ee)',
    ]

    const KNOWN_TITLES = {
      'dsh-plugin-supervisor': '插件监管中心',
      'dsh-plugin-oneclick-update': '插件一键更新',
      'dsh-ffmpeg': 'FFmpeg 音视频处理',
      'dsh-ppt': 'PPT 演示文稿',
      'dsh-collect': '采文',
      'dsh-free-search': '免费搜索',
      'dsh-blender-studio': 'Blender Studio',
      '@stardustlc/dsh-updates': '插件更新组件',
    }

    const ACRONYMS = new Set(['ppt', 'ai', 'mcp', 'api', 'ui', 'ux', 'sql', 'ssh', 'url', 'pdf', 'csv', 'json', 'http', 'https', 'yaml'])

    function hueOf(text) {
      let hash = 0
      const value = String(text || '')
      for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) % 1000003
      return hash
    }

    function prettyName(name) {
      const raw = String(name || '')
      const base = raw.includes('/') ? raw.slice(raw.lastIndexOf('/') + 1) : raw
      const stripped = base.replace(/^dsh[-_]/, '')
      return stripped.split(/[-_]+/).filter(Boolean).map((word) => {
        if (ACRONYMS.has(word.toLowerCase())) return word.toUpperCase()
        return word.charAt(0).toUpperCase() + word.slice(1)
      }).join(' ') || raw
    }

    function displayNameOf(row) {
      if (!row) return ''
      return row.title || KNOWN_TITLES[row.name] || prettyName(row.name)
    }

    function avatarLetter(name) {
      const label = displayNameOf(name)
      const match = /[\p{L}\p{N}]/u.exec(label)
      return match ? match[0].toUpperCase() : '?'
    }

    // ---- Versions -------------------------------------------------------

    function parseVersion(value) {
      const raw = String(value ?? '').trim()
      const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(raw)
      if (!match) return null
      return {
        raw,
        parts: [Number(match[1]), Number(match[2]), Number(match[3])],
        prerelease: match[4] ? match[4].split('.') : [],
      }
    }

    function comparePrerelease(a, b) {
      if (a.length === 0 && b.length === 0) return 0
      if (a.length === 0) return 1
      if (b.length === 0) return -1
      const length = Math.max(a.length, b.length)
      for (let i = 0; i < length; i += 1) {
        if (i >= a.length) return -1
        if (i >= b.length) return 1
        const x = a[i]
        const y = b[i]
        const xNum = /^\d+$/.test(x)
        const yNum = /^\d+$/.test(y)
        if (xNum && yNum) {
          const diff = Number(x) - Number(y)
          if (diff !== 0) return diff < 0 ? -1 : 1
        } else if (xNum) {
          return -1
        } else if (yNum) {
          return 1
        } else if (x !== y) {
          return x < y ? -1 : 1
        }
      }
      return 0
    }

    function compareParsed(a, b) {
      for (let i = 0; i < 3; i += 1) {
        if (a.parts[i] !== b.parts[i]) return a.parts[i] < b.parts[i] ? -1 : 1
      }
      return comparePrerelease(a.prerelease, b.prerelease)
    }

    function compareVersions(a, b) {
      const pa = parseVersion(a)
      const pb = parseVersion(b)
      if (pa && pb) return compareParsed(pa, pb)
      if (String(a) === String(b)) return 0
      const sa = String(a ?? '')
      const sb = String(b ?? '')
      return sa < sb ? -1 : sa > sb ? 1 : 0
    }

    // ---- Hosted Git and other bundle sources ----------------------------

    const GITHUB_SHA_RE = /^[0-9a-f]{40}$/i
    const GITHUB_COMMIT_SCAN_LIMIT = 20
    const GIT_HOST_LABELS = { github: 'GitHub', gitlab: 'GitLab', bitbucket: 'Bitbucket' }

    function gitHostOf(parsed) {
      const host = parsed && typeof parsed.host === 'string' ? parsed.host.toLowerCase() : 'github'
      return GIT_HOST_LABELS[host] ? host : 'github'
    }

    function gitHostLabel(parsed) {
      return GIT_HOST_LABELS[gitHostOf(parsed)]
    }

    // Parses the widely used owner/repo shorthand for GitHub, GitLab and
    // Bitbucket. GitLab subgroups and self-hosted Git remain unsupported on
    // purpose: they are skipped with a clear notice rather than guessing a
    // reinstall spec that the native DSH manager might reject.
    function parseHostedGitSource(source) {
      const raw = typeof source === 'string' ? source.trim() : ''
      const match = /^(github|gitlab|bitbucket):([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:#([^&]+)(?:&path:(.+))?)?$/i.exec(raw)
      if (!match) return null
      const host = match[1].toLowerCase()
      const owner = match[2]
      const repo = match[3]
      if (!owner || !repo) return null
      let sha = null
      let subPath = ''
      if (match[4] !== undefined) {
        if (!GITHUB_SHA_RE.test(match[4])) return null
        sha = match[4].toLowerCase()
      }
      if (match[5] !== undefined) {
        if (!sha) return null
        subPath = match[5].replace(/^\/+|\/+$/g, '')
        if (!subPath || subPath.split('/').some((part) => !part || part === '.' || part === '..')) return null
      }
      return { host, owner, repo, sha, path: subPath }
    }

    function parseGitHubSource(source) {
      const parsed = parseHostedGitSource(source)
      if (!parsed || parsed.host !== 'github') return null
      return { owner: parsed.owner, repo: parsed.repo, sha: parsed.sha, path: parsed.path }
    }

    function gitPinnedSpec(parsed, sha) {
      if (!parsed || !GITHUB_SHA_RE.test(String(sha || ''))) return ''
      return gitHostOf(parsed) + ':' + parsed.owner + '/' + parsed.repo + '#' + String(sha).toLowerCase() + (parsed.path ? '&path:' + parsed.path : '')
    }

    function githubPinnedSpec(parsed, sha) {
      return gitPinnedSpec({ ...parsed, host: 'github' }, sha)
    }

    function gitCommitsApiUrl(parsed, limit) {
      const host = gitHostOf(parsed)
      const perPage = String(limit || 1)
      if (host === 'gitlab') {
        const project = encodeURIComponent(parsed.owner + '/' + parsed.repo)
        const url = new URL('https://gitlab.com/api/v4/projects/' + project + '/repository/commits')
        url.searchParams.set('ref_name', 'HEAD')
        url.searchParams.set('per_page', perPage)
        if (parsed.path) url.searchParams.set('path', parsed.path)
        return url.toString()
      }
      if (host === 'bitbucket') {
        const url = new URL('https://api.bitbucket.org/2.0/repositories/' + encodeURIComponent(parsed.owner) + '/' + encodeURIComponent(parsed.repo) + '/commits')
        url.searchParams.set('pagelen', perPage)
        return url.toString()
      }
      const url = new URL('https://api.github.com/repos/' + encodeURIComponent(parsed.owner) + '/' + encodeURIComponent(parsed.repo) + '/commits')
      url.searchParams.set('per_page', perPage)
      if (parsed.path) url.searchParams.set('path', parsed.path)
      return url.toString()
    }

    function githubCommitsApiUrl(parsed, limit) {
      return gitCommitsApiUrl({ ...parsed, host: 'github' }, limit)
    }

    function gitPackageRawUrl(parsed, sha) {
      const host = gitHostOf(parsed)
      const shaText = String(sha || '').toLowerCase()
      const encodedPath = parsed.path ? parsed.path.split('/').map(encodeURIComponent).join('/') + '/' : ''
      const owner = encodeURIComponent(parsed.owner)
      const repo = encodeURIComponent(parsed.repo)
      if (host === 'gitlab') return 'https://gitlab.com/' + owner + '/' + repo + '/-/raw/' + shaText + '/' + encodedPath + 'package.json'
      if (host === 'bitbucket') return 'https://bitbucket.org/' + owner + '/' + repo + '/raw/' + shaText + '/' + encodedPath + 'package.json'
      return 'https://raw.githubusercontent.com/' + owner + '/' + repo + '/' + shaText + '/' + encodedPath + 'package.json'
    }

    function githubPackageRawUrl(parsed, sha) {
      return gitPackageRawUrl({ ...parsed, host: 'github' }, sha)
    }

    function extractCommitShas(host, data) {
      if (host === 'bitbucket') {
        const values = data && Array.isArray(data.values) ? data.values : []
        return values.map((commit) => commit && typeof commit.hash === 'string' ? commit.hash.toLowerCase() : '')
      }
      const list = Array.isArray(data) ? data : []
      return list.map((commit) => {
        if (!commit) return ''
        const ref = host === 'gitlab' ? commit.id : commit.sha
        return typeof ref === 'string' ? ref.toLowerCase() : ''
      })
    }

    function classifySource(source) {
      const raw = typeof source === 'string' ? source.trim() : ''
      if (!raw) return 'registry'
      if (/^(github|gitlab|bitbucket):/i.test(raw)) {
        const parsed = parseHostedGitSource(raw)
        if (!parsed) return 'git-other'
        return parsed.sha ? 'git-pinned' : 'git-unpinned'
      }
      if (/^link:/i.test(raw)) return 'link'
      if (/^file:/i.test(raw)) return 'file'
      if (/^(git\+|git:|ssh:|gitlab:|bitbucket:|codeberg:|gitea:|https?:\/\/.*(?:\.git|github\.com|gitlab\.com|bitbucket\.org))/i.test(raw)) return 'git-other'
      return 'registry'
    }

    function shortSha(sha) {
      return String(sha || '').slice(0, 7)
    }

    async function fetchJson(fetchImpl, url, headers) {
      if (typeof fetchImpl !== 'function') {
        const error = new Error('fetch is unavailable')
        error.code = 'github-unavailable'
        throw error
      }
      const init = { headers: headers || { Accept: 'application/json' } }
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') init.signal = AbortSignal.timeout(CHECK_TIMEOUT_MS)
      const response = await fetchImpl(url, init)
      if (!response || response.ok !== true) {
        let detail = 'HTTP ' + (response && response.status !== undefined ? response.status : 'error')
        try {
          const body = await response.json()
          if (body && typeof body.message === 'string' && body.message) detail += ': ' + body.message
        } catch { /* response was not JSON */ }
        const error = new Error(detail)
        error.code = 'github-http'
        throw error
      }
      try {
        return await response.json()
      } catch {
        const error = new Error('invalid JSON response from Git host')
        error.code = 'github-invalid-json'
        throw error
      }
    }

    function codedGitHubError(code, message) {
      const error = new Error(message)
      error.code = code
      return error
    }

    function skippedVerdictForSource(sourceKind) {
      if (sourceKind === 'link') return { status: 'skipped', code: 'local-link' }
      if (sourceKind === 'file') return { status: 'skipped', code: 'local-tarball' }
      if (sourceKind === 'git-other') return { status: 'skipped', code: 'git-unsupported' }
      return null
    }

    // Compares the package.json version at the latest commit with the installed
    // version for GitHub, GitLab and Bitbucket shorthand sources. Only stable,
    // strictly newer versions are offered. No DSH configuration is touched.
    async function checkGitUpdate(row, fetchImpl) {
      const sourceKind = row && row.sourceKind ? row.sourceKind : classifySource(row && row.source)
      if (sourceKind !== 'git-pinned' && sourceKind !== 'git-unpinned') {
        return skippedVerdictForSource(sourceKind) || { status: 'error', code: 'git-unsupported', detail: '' }
      }
      const parsed = parseHostedGitSource(row.source)
      if (!parsed || (sourceKind === 'git-pinned') !== Boolean(parsed.sha)) {
        return { status: 'skipped', code: 'git-unsupported' }
      }
      const host = gitHostOf(parsed)
      const provider = gitHostLabel(parsed)
      const commits = await fetchJson(fetchImpl, gitCommitsApiUrl(parsed, 1))
      const sha = extractCommitShas(host, commits)[0] || ''
      if (!GITHUB_SHA_RE.test(sha)) throw codedGitHubError('github-no-commit', provider + ' returned no commit SHA')
      const pkg = await fetchJson(fetchImpl, gitPackageRawUrl(parsed, sha))
      if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
        throw codedGitHubError('github-invalid-package', 'package.json is not an object')
      }
      if (pkg.name !== row.name) {
        throw codedGitHubError('github-name-mismatch', 'package.json name ' + String(pkg.name || '') + ' does not match ' + row.name)
      }
      if (!pkg.dsh || typeof pkg.dsh !== 'object' || !pkg.dsh.bundle) {
        throw codedGitHubError('github-not-bundle', 'package.json does not declare dsh.bundle')
      }
      const nextVersion = typeof pkg.version === 'string' ? pkg.version.trim() : ''
      const parsedNext = parseVersion(nextVersion)
      if (!parsedNext) {
        throw codedGitHubError('github-invalid-version', String(pkg.version ?? ''))
      }
      const parsedCurrent = parseVersion(row.version)
      if (!parsedCurrent) {
        throw codedGitHubError('invalid-current', String(row.version ?? ''))
      }
      if (parsedNext.prerelease.length > 0) {
        return { status: 'blocked', code: 'git-prerelease', version: nextVersion, noticeKey: 'reasonGitPrerelease', gitSha: sha }
      }
      if (compareParsed(parsedNext, parsedCurrent) <= 0) {
        return {
          status: 'latest',
          latest: nextVersion,
          gitSha: sha,
          notice: { key: 'noticeGitLatest', provider, version: nextVersion, sha: shortSha(sha) },
        }
      }
      const updateKind = sourceKind === 'git-pinned' ? 'git-native' : 'git-reinstall'
      return {
        status: 'update',
        target: nextVersion,
        latest: nextVersion,
        release: { version: nextVersion, git: true, sha },
        registry: null,
        updateKind,
        gitSpec: gitPinnedSpec(parsed, sha),
        gitSha: sha,
        notice: { key: 'noticeGitUpdate', provider, version: nextVersion, sha: shortSha(sha) },
      }
    }

    const checkGitHubUpdate = checkGitUpdate

    async function findGitRollbackSpec(row, parsed, fetchImpl) {
      if (!parsed || !row || typeof row.version !== 'string') return null
      const host = gitHostOf(parsed)
      const commits = await fetchJson(fetchImpl, gitCommitsApiUrl(parsed, GITHUB_COMMIT_SCAN_LIMIT))
      const shas = extractCommitShas(host, commits)
      for (const sha of shas.slice(0, GITHUB_COMMIT_SCAN_LIMIT)) {
        if (!GITHUB_SHA_RE.test(sha)) continue
        try {
          const pkg = await fetchJson(fetchImpl, gitPackageRawUrl(parsed, sha))
          if (pkg && pkg.name === row.name && pkg.version === row.version && pkg.dsh && pkg.dsh.bundle) {
            return gitPinnedSpec(parsed, sha)
          }
        } catch { /* keep looking for the previous release */ }
      }
      return null
    }

    const findGitHubRollbackSpec = findGitRollbackSpec

    function evaluateListing(listing, currentVersion) {
      if (!listing || typeof listing !== 'object') {
        return { status: 'error', code: 'invalid-listing', detail: '' }
      }
      if (listing.status === 'refused') {
        if (listing.problem === 'not-updatable') {
          return { status: 'skipped', code: 'not-updatable', detail: String(listing.reason ?? '') }
        }
        return { status: 'error', code: 'refused', detail: String(listing.problem ?? listing.reason ?? 'refused') }
      }
      if (listing.status !== 'listed') {
        return { status: 'error', code: 'invalid-listing', detail: String(listing.status ?? '') }
      }
      const current = parseVersion(currentVersion)
      if (!current) {
        return { status: 'error', code: 'invalid-current', detail: String(currentVersion ?? '') }
      }
      const versions = Array.isArray(listing.versions) ? listing.versions : []
      const newer = []
      const candidates = []
      for (const item of versions) {
        if (!item || typeof item !== 'object' || typeof item.version !== 'string') continue
        const parsed = parseVersion(item.version)
        if (!parsed || compareParsed(parsed, current) <= 0) continue
        if (item.bundle !== true) continue
        newer.push({ item, parsed })
        if (parsed.prerelease.length === 0 && item.prerelease !== true && item.deprecated === undefined && item.incompatible === undefined) {
          candidates.push({ item, parsed })
        }
      }
      candidates.sort((a, b) => compareParsed(b.parsed, a.parsed))
      if (candidates.length > 0) {
        const chosen = candidates[0]
        return {
          status: 'update',
          target: chosen.item.version,
          latest: chosen.item.version,
          release: chosen.item,
          registry: listing.registry || null,
        }
      }
      newer.sort((a, b) => compareParsed(b.parsed, a.parsed))
      const incompatible = newer.find((x) => x.item.deprecated === undefined && x.item.incompatible !== undefined)
      if (incompatible) {
        return {
          status: 'blocked',
          code: 'incompatible',
          version: incompatible.item.version,
          detail: typeof incompatible.item.incompatible === 'string' ? incompatible.item.incompatible : '',
          release: incompatible.item,
        }
      }
      const deprecated = newer.find((x) => x.item.deprecated !== undefined)
      if (deprecated) {
        return { status: 'blocked', code: 'deprecated', version: deprecated.item.version, release: deprecated.item }
      }
      return { status: 'latest', latest: String(listing.installed?.version ?? currentVersion) }
    }

    function verdictToRowPatch(verdict) {
      switch (verdict.status) {
        case 'update':
          return {
            status: 'update',
            phase: null,
            target: verdict.target,
            release: verdict.release || null,
            registry: verdict.registry || null,
            updateKind: verdict.updateKind || null,
            gitSpec: verdict.gitSpec || null,
            gitSha: verdict.gitSha || null,
            error: null,
            notice: verdict.notice || null,
          }
        case 'latest':
          return {
            status: 'latest', phase: null, target: null, release: null, registry: null,
            updateKind: null, gitSpec: null, gitSha: verdict.gitSha || null, error: null, notice: verdict.notice || null,
          }
        case 'blocked':
          return {
            status: 'blocked',
            phase: null,
            target: null,
            release: null,
            registry: null,
            updateKind: null,
            gitSpec: null,
            gitSha: verdict.gitSha || null,
            error: null,
            notice: {
              key: verdict.noticeKey || (verdict.code === 'deprecated' ? 'reasonDeprecated' : 'reasonIncompatible'),
              version: verdict.version || '',
              detail: verdict.detail || '',
            },
          }
        case 'skipped': {
          const keys = {
            'local-link': 'reasonLocalLink',
            'local-tarball': 'reasonLocalTarball',
            'git-unsupported': 'reasonGitUnsupported',
            'not-updatable': 'reasonNotUpdatable',
          }
          return {
            status: 'skipped', phase: null, target: null, release: null, registry: null,
            updateKind: null, gitSpec: null, gitSha: null, error: null,
            notice: { key: verdict.noticeKey || keys[verdict.code] || 'reasonNotUpdatable' },
          }
        }
        default: {
          const error = { code: verdict.code || 'invalid-listing', detail: verdict.detail || '' }
          return {
            status: 'error',
            phase: null,
            target: null,
            release: null,
            registry: null,
            updateKind: null,
            gitSpec: null,
            gitSha: null,
            error,
            notice: { key: 'reasonCheckFailed', error },
          }
        }
      }
    }

    function checkErrorPatch(error) {
      const normalized = normalizeError(error)
      return {
        status: 'error', phase: null, target: null, release: null, registry: null,
        updateKind: null, gitSpec: null, gitSha: null,
        error: normalized, notice: { key: 'reasonCheckFailed', error: normalized },
      }
    }

    // ---- Remote envelopes and errors ------------------------------------

    function remoteError(error, fallbackCode) {
      const code = (error && typeof error === 'object' && typeof error.code === 'string' && error.code) || fallbackCode || 'operation-failed'
      const message = (error && typeof error === 'object' && typeof error.message === 'string' && error.message) || (typeof error === 'string' ? error : '')
      const wrapped = new Error(message || code)
      wrapped.code = code
      wrapped.remote = error
      return wrapped
    }

    function unwrapRemote(raw) {
      if (raw && typeof raw === 'object') {
        if (raw.ok === false) throw remoteError(raw.error, typeof raw.code === 'string' ? raw.code : undefined)
        if (raw.ok === true && 'value' in raw) return raw.value
        if (!('ok' in raw) && 'value' in raw && !('status' in raw) && !('result' in raw) && !('versions' in raw) && !('bundles' in raw) && !('entries' in raw) && !('items' in raw)) {
          return raw.value
        }
      }
      return raw
    }

    function extractEntries(payload) {
      if (Array.isArray(payload)) return payload
      if (!payload || typeof payload !== 'object') return []
      if (Array.isArray(payload.bundles)) return payload.bundles
      if (Array.isArray(payload.entries)) return payload.entries
      if (Array.isArray(payload.items)) return payload.items
      if (Array.isArray(payload.value)) return payload.value
      return []
    }

    function parseUpdatePayload(raw) {
      let payload = unwrapRemote(raw)
      if (payload && typeof payload === 'object' && !('result' in payload) && !('restore' in payload) && 'value' in payload) {
        payload = unwrapRemote(payload.value)
      }
      const isDirectResult = payload && typeof payload === 'object' && ('application' in payload || 'error' in payload || 'changed' in payload || 'pendingBuilds' in payload)
      const result = payload && typeof payload === 'object'
        ? ('result' in payload && payload.result && typeof payload.result === 'object' ? payload.result : (isDirectResult ? payload : null))
        : null
      const restore = payload && typeof payload === 'object' && 'restore' in payload ? payload.restore : null
      return { result, restore, payload }
    }

    function parseEnablePayload(raw) {
      const parsed = parseUpdatePayload(raw)
      const result = parsed.result || {}
      const application = typeof result.application === 'string' ? result.application : ''
      const pendingBuilds = Array.isArray(result.pendingBuilds) ? result.pendingBuilds : []
      if (result.error) {
        return { ok: false, application, changed: result.changed, error: result.error, pendingBuilds }
      }
      if (application === 'failed') {
        return { ok: false, application, changed: result.changed, error: { code: 'operation-failed', message: '' }, pendingBuilds }
      }
      if (pendingBuilds.length > 0) {
        return { ok: false, application, changed: result.changed, error: { code: 'pending-builds', detail: '' }, pendingBuilds }
      }
      return {
        ok: true,
        application,
        changed: result.changed,
        restart: application === 'restart-required',
        overridden: application === 'overridden',
        pendingBuilds,
      }
    }

    function parseRemovePayload(raw) {
      const parsed = parseUpdatePayload(raw)
      const result = parsed.result || {}
      const application = typeof result.application === 'string' ? result.application : ''
      if (result.error) {
        return { ok: false, application, changed: result.changed, error: result.error }
      }
      if (application === 'applied' || application === 'restart-required' || application === 'overridden') {
        return {
          ok: true,
          application,
          changed: result.changed,
          restart: application === 'restart-required',
          overridden: application === 'overridden',
        }
      }
      const error = application === 'cancelled'
        ? { code: 'cancelled', message: '' }
        : { code: 'operation-failed', message: application || (result.changed === false ? 'no change' : 'remove not applied') }
      return { ok: false, application, changed: result.changed, error }
    }

    function pickFirstSelectableRows(rows, limit = 5, selfName = PACKAGE, skip = null) {
      const names = []
      if (!Array.isArray(rows) || typeof limit !== 'number' || !(limit > 0)) return names
      const skipSet = skip instanceof Set ? skip : (Array.isArray(skip) ? new Set(skip) : null)
      for (const row of rows) {
        if (!row || typeof row.name !== 'string' || !row.name) continue
        if (row.name === selfName || row.phase === 'updating' || row.phase === 'removing' || row.phase === 'removed' || row.switchPhase) continue
        if (skipSet && skipSet.has(row.name)) continue
        if (names.includes(row.name)) continue
        names.push(row.name)
        if (names.length >= limit) break
      }
      return names
    }

    function canUninstallRow(row, selfName = PACKAGE) {
      return Boolean(row && typeof row.name === 'string' && row.name && row.name !== selfName && row.removable === true)
    }

    const AUTO_UPDATE_KEY = 'dsh-plugin-oneclick-update.auto-self-update'

    function browserAutoStorage() {
      try {
        return typeof window !== 'undefined' ? window.localStorage : null
      } catch {
        return null
      }
    }

    function readAutoPreference(storage) {
      try {
        return Boolean(storage && storage.getItem(AUTO_UPDATE_KEY) === '1')
      } catch {
        return false
      }
    }

    // 自动更新只针对本插件自己：返回本插件可更新的版本号，否则 null（其他插件永不自动更新）。
    function pickSelfAutoCandidate(rows, selfName = PACKAGE) {
      const row = Array.isArray(rows) ? rows.find((item) => item && item.name === selfName) : null
      if (!row || row.status !== 'update' || !row.target || row.phase === 'updating') return null
      return row.target
    }

    function writeAutoPreference(storage, enabled) {
      try {
        if (!storage) return false
        if (enabled) storage.setItem(AUTO_UPDATE_KEY, '1')
        else storage.removeItem(AUTO_UPDATE_KEY)
        return true
      } catch {
        return false
      }
    }

    function mapBundleToRow(bundle) {
      if (!bundle || typeof bundle !== 'object') return null
      if (bundle.installed !== true || bundle.availability !== 'profile') return null
      if (typeof bundle.name !== 'string' || !bundle.name) return null
      const source = typeof bundle.source === 'string' ? bundle.source : ''
      return {
        name: bundle.name,
        title: typeof bundle.title === 'string' ? bundle.title : (typeof bundle.displayName === 'string' ? bundle.displayName : ''),
        description: typeof bundle.description === 'string' ? bundle.description : '',
        version: String(bundle.version ?? ''),
        enabled: bundle.enabled !== false,
        removable: bundle.removable === true,
        readOnlyReason: typeof bundle.readOnlyReason === 'string' ? bundle.readOnlyReason : null,
        source,
        sourceKind: classifySource(source),
        status: 'pending',
        phase: null,
        target: null,
        release: null,
        registry: null,
        updateKind: null,
        gitSpec: null,
        gitSha: null,
        error: null,
        notice: null,
        switchPhase: null,
        enableNotice: null,
      }
    }

    function normalizeError(error) {
      if (!error) return { code: 'operation-failed', detail: '' }
      if (typeof error === 'string') return { code: 'operation-failed', detail: error }
      if (typeof error === 'object') {
        let code = ''
        let detail = ''
        if (typeof error.code === 'string') code = error.code
        if (typeof error.message === 'string') detail = error.message
        if (error.error && typeof error.error === 'object') {
          if (!code && typeof error.error.code === 'string') code = error.error.code
          if (!detail && typeof error.error.message === 'string') detail = error.error.message
          if (!detail && typeof error.error.diagnostic === 'string') detail = error.error.diagnostic
        }
        if (!detail && typeof error.diagnostic === 'string') detail = error.diagnostic
        if (!code && typeof error.name === 'string' && error.name !== 'Error') code = error.name
        return { code: code || 'operation-failed', detail }
      }
      return { code: 'operation-failed', detail: String(error) }
    }

    function errorCodeOf(error) {
      if (!error) return ''
      if (typeof error === 'string') return ''
      if (typeof error.code === 'string') return error.code.toLowerCase()
      if (error.error && typeof error.error.code === 'string') return error.error.code.toLowerCase()
      return ''
    }

    function errorDetailOf(error) {
      if (!error) return ''
      if (typeof error === 'string') return error
      if (typeof error.detail === 'string' && error.detail) return error.detail
      if (typeof error.message === 'string' && error.message) return error.message
      if (error.error && typeof error.error.message === 'string') return error.error.message
      if (typeof error.code === 'string') return error.code
      return ''
    }

    function describeError(error, t) {
      const code = errorCodeOf(error)
      const map = {
        busy: 'errBusy',
        'invalid-spec': 'errInvalidSpec',
        'no-update': 'errNoUpdate',
        'release-changed': 'errReleaseChanged',
        'restart-required': 'errRestartRequired',
        'bundle-in-use': 'errBundleInUse',
        'in-use': 'errBundleInUse',
        timeout: 'errTimeout',
        unavailable: 'errUnavailable',
        'not-found': 'errNotFound',
        'github-name-mismatch': 'errSourceNameMismatch',
        'github-not-bundle': 'errSourceNotBundle',
        'github-invalid-version': 'errSourceBadVersion',
        'github-no-commit': 'errSourceNoCommit',
        'pending-builds': 'errPendingBuilds',
        'not-removable': 'errNotRemovable',
        'management-required': 'errManagementRequired',
        'stop-profile': 'errStopProfile',
        cancelled: 'errCancelled',
      }
      if (map[code]) return t(map[code])
      const detail = errorDetailOf(error)
      return t('errGeneric', { detail: detail || t('errUnknown') })
    }

    function timeout(promiseFactory, ms) {
      let timer = null
      const guard = new Promise((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error('timeout')
          error.code = 'timeout'
          reject(error)
        }, ms)
      })
      return Promise.race([Promise.resolve().then(promiseFactory), guard]).finally(() => {
        if (timer !== null) clearTimeout(timer)
      })
    }

    function delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms))
    }

    // createAbortGuard: a promise-based switch used to stop waiting on a native
    // call that has already been handed to DSH. Aborting only means "the panel
    // stops waiting" — the native operation may still be running in DSH.
    function createAbortGuard() {
      let rejectFn = null
      const promise = new Promise((_, reject) => {
        rejectFn = reject
      })
      promise.catch(() => {})
      return {
        promise,
        abort() {
          if (!rejectFn) return
          const error = new Error('aborted')
          error.code = 'aborted'
          const reject = rejectFn
          rejectFn = null
          reject(error)
        },
      }
    }

    function formatChecked(timestamp, t) {
      if (!timestamp) return t('footerNever')
      let locale = 'zh-CN'
      try { locale = t('timeLocale') || 'zh-CN' } catch { locale = 'zh-CN' }
      let time = ''
      try {
        time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(timestamp))
      } catch {
        time = new Date(timestamp).toLocaleTimeString()
      }
      return t('footerChecked', { time })
    }

    function rowRank(row) {
      if (row.status === 'update') return row.phase === 'failed' ? 1 : 0
      if (row.status === 'checking' || row.status === 'pending') return 1
      if (row.status === 'error') return 2
      if (row.status === 'blocked') return 3
      if (row.status === 'restart') return 4
      if (row.status === 'updated') return 5
      if (row.status === 'latest') return 6
      return 7
    }

    function noticeFor(row, t) {
      const n = row.notice
      if (!n) return null
      switch (n.key) {
        case 'reasonCheckFailed':
          return { tone: 'red', text: t('reasonCheckFailed', { detail: describeError(n.error, t) }) }
        case 'reasonIncompatible':
          return { tone: 'amber', text: t('reasonIncompatible', { version: n.version, detail: n.detail || t('reasonIncompatibleBare') }) }
        case 'reasonDeprecated':
          return { tone: 'amber', text: t('reasonDeprecated', { version: n.version }) }
        case 'reasonNotUpdatable':
          return { tone: 'gray', text: t('reasonNotUpdatable') }
        case 'noticeGitUpdate':
          return { tone: 'blue', text: t('noticeGitUpdate', { provider: n.provider || 'GitHub', version: n.version, sha: n.sha }) }
        case 'noticeGitLatest':
          return { tone: 'green', text: t('noticeGitLatest', { provider: n.provider || 'GitHub', version: n.version, sha: n.sha }) }
        case 'reasonLocalLink':
          return { tone: 'gray', text: t('reasonLocalLink') }
        case 'reasonLocalTarball':
          return { tone: 'gray', text: t('reasonLocalTarball') }
        case 'reasonGitUnsupported':
          return { tone: 'gray', text: t('reasonGitUnsupported') }
        case 'reasonGitPrerelease':
          return { tone: 'amber', text: t('reasonGitPrerelease', { version: n.version }) }
        case 'phaseUpdated':
          return { tone: 'green', text: t('phaseUpdated', { version: n.version }) }
        case 'phaseRestart':
          return { tone: 'amber', text: t('phaseRestart', { version: n.version }) }
        case 'phaseOverridden':
          return { tone: 'amber', text: t('phaseOverridden', { version: n.version }) }
        case 'phaseVerified':
          return { tone: 'green', text: t('phaseVerified', { version: n.version }) }
        case 'phaseRestored':
          return { tone: 'amber', text: t('phaseRestored', { reason: describeError(n.error, t), version: n.version }) }
        case 'phaseRestoreFailed':
          return { tone: 'red', text: t('phaseRestoreFailed', { reason: describeError(n.error, t) }) }
        case 'phaseBuildBlocked':
          return { tone: 'red', text: t('phaseBuildBlocked') }
        case 'phaseNotEffective':
          return { tone: 'red', text: t('phaseNotEffective', { version: n.version }) }
        case 'phaseFailed':
          return { tone: 'red', text: t('phaseFailed', { reason: describeError(n.error, t) }) }
        case 'phaseEnabled':
          return { tone: 'green', text: t('phaseEnabled') }
        case 'phaseDisabled':
          return { tone: 'green', text: t('phaseDisabled') }
        case 'phaseEnabledRestart':
          return { tone: 'amber', text: t('phaseEnabledRestart') }
        case 'phaseDisabledRestart':
          return { tone: 'amber', text: t('phaseDisabledRestart') }
        case 'phaseEnabledOverridden':
          return { tone: 'amber', text: t('phaseEnabledOverridden') }
        case 'phaseDisabledOverridden':
          return { tone: 'amber', text: t('phaseDisabledOverridden') }
        case 'phaseToggleFailed':
          return { tone: 'red', text: t('phaseToggleFailed', { reason: describeError(n.error, t) }) }
        case 'phaseToggleNotEffective':
          return { tone: 'red', text: t('phaseToggleNotEffective', { action: t(n.attempted ? 'toggleEnableWord' : 'toggleDisableWord') }) }
        case 'phaseRemoving':
          return { tone: 'blue', text: t('phaseRemoving') }
        case 'phaseRemoved':
          return { tone: 'green', text: t('phaseRemoved') }
        case 'phaseRemoveRestart':
          return { tone: 'amber', text: t('phaseRemoveRestart') }
        case 'phaseRemoveFailed':
          return { tone: 'red', text: t('phaseRemoveFailed', { reason: describeError(n.error, t) }) }
        default:
          return null
      }
    }

    function rowStatusMeta(row, t, restartSet) {
      if (row.switchPhase === 'enabling') return { label: t('enabling'), tone: 'blue', spin: true }
      if (row.switchPhase === 'disabling') return { label: t('disabling'), tone: 'blue', spin: true }
      if (row.phase === 'removing') return { label: t('phaseRemoving'), tone: 'blue', spin: true }
      if (row.phase === 'removed') return { label: t('phaseRemoved'), tone: 'green' }
      if (row.phase === 'updating') return { label: t('statusUpdating'), tone: 'blue', spin: true }
      if (row.status === 'update' && row.phase === 'failed') return { label: t('statusFailed'), tone: 'red' }
      if (restartSet && restartSet.has(row.name) && row.status === 'latest') return { label: t('statusRestart'), tone: 'amber' }
      switch (row.status) {
        case 'pending': return { label: t('statusPending'), tone: 'gray' }
        case 'checking': return { label: t('statusChecking'), tone: 'blue', spin: true }
        case 'update': return { label: t('statusUpdate'), tone: 'blue' }
        case 'latest': return { label: t('statusLatest'), tone: 'green' }
        case 'updated': return { label: t('statusUpdated'), tone: 'green' }
        case 'restart': return { label: t('statusRestart'), tone: 'amber' }
        case 'blocked': return { label: t('statusBlocked'), tone: 'amber' }
        case 'skipped': return { label: t('statusSkipped'), tone: 'gray' }
        case 'error': return { label: t('statusError'), tone: 'red' }
        default: return { label: row.status || '', tone: 'gray' }
      }
    }

    function summarizeRun(run, t) {
      if (!run) return null
      let text
      if (run.aborted) text = t('summaryAborted', { completed: run.completed, total: run.total })
      else if (run.stopped) text = t('summaryStopped', { completed: run.completed, total: run.total })
      else if (run.failed > 0 && run.succeeded > 0) text = t('summaryPartial', { succeeded: run.succeeded, failed: run.failed })
      else if (run.failed > 0) text = t('summaryFailed', { failed: run.failed })
      else text = t('summaryOk', { succeeded: run.succeeded })
      if (!run.stopped && run.restart > 0) text += t('summaryRestartPart', { count: run.restart })
      if (run.automatic) text = t('autoSummaryPrefix') + text
      return { tone: run.failed > 0 ? 'bad' : run.stopped || run.aborted ? 'warn' : 'ok', text }
    }

    function summarizeToggleRun(run, t) {
      if (!run) return null
      const action = t(run.enabled ? 'toggleEnableWord' : 'toggleDisableWord')
      let text
      if (run.failed > 0 && run.succeeded > 0) text = t('toggleSummaryPartial', { action, succeeded: run.succeeded, failed: run.failed })
      else if (run.failed > 0) text = t('toggleSummaryFailed', { action, failed: run.failed })
      else if (run.aborted) text = t('summaryAborted', { completed: run.completed, total: run.total })
      else text = t('toggleSummaryOk', { action, succeeded: run.succeeded })
      if (run.restart > 0) text += t('summaryRestartPart', { count: run.restart })
      return { tone: run.failed > 0 ? 'bad' : run.aborted ? 'warn' : 'ok', text }
    }

    function summarizeRemoveRun(run, t) {
      if (!run) return null
      let text
      if (run.failed > 0 && run.succeeded > 0) text = t('removeSummaryPartial', { succeeded: run.succeeded, failed: run.failed })
      else if (run.failed > 0) text = t('removeSummaryFailed', { failed: run.failed })
      else if (run.aborted) text = t('summaryAborted', { completed: run.completed, total: run.total })
      else text = t('removeSummaryOk', { succeeded: run.succeeded })
      if (run.restart > 0) text += t('summaryRestartPart', { count: run.restart })
      return { tone: run.failed > 0 ? 'bad' : run.aborted ? 'warn' : 'ok', text }
    }

    function restoreSucceeded(restore) {
      if (!restore || typeof restore !== 'object') return false
      return restore.ok === true || restore.status === 'restored' || restore.status === 'success' || restore.restored === true || restore.success === true
    }

    // ---- Icons ----------------------------------------------------------

    const ICONS = {
      refresh: [
        ['path', { d: 'M20 11a8.1 8.1 0 0 0-14.9-4.3L3 9' }],
        ['path', { d: 'M3 4v5h5' }],
        ['path', { d: 'M4 13a8.1 8.1 0 0 0 14.9 4.3L21 15' }],
        ['path', { d: 'M21 20v-5h-5' }],
      ],
      download: [
        ['path', { d: 'M12 3v12' }],
        ['path', { d: 'm7 10 5 5 5-5' }],
        ['path', { d: 'M5 21h14' }],
      ],
      check: [['path', { d: 'm5 12 4.5 4.5L19 7' }]],
      checkCircle: [
        ['circle', { cx: 12, cy: 12, r: 9 }],
        ['path', { d: 'm8 12 2.8 2.8L16 9' }],
      ],
      search: [
        ['circle', { cx: 11, cy: 11, r: 7 }],
        ['path', { d: 'm20 20-3.6-3.6' }],
      ],
      box: [
        ['path', { d: 'M21 8.2 12 3 3 8.2v7.6L12 21l9-5.2V8.2Z' }],
        ['path', { d: 'm3.3 8.3 8.7 5 8.7-5' }],
        ['path', { d: 'M12 13.3V21' }],
      ],
      sparkles: [
        ['path', { d: 'm12 3 1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7L12 3Z' }],
        ['path', { d: 'm19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z' }],
      ],
      layers: [
        ['path', { d: 'm12 3 9 5-9 5-9-5 9-5Z' }],
        ['path', { d: 'm3 12 9 5 9-5' }],
        ['path', { d: 'm3 16 9 5 9-5' }],
      ],
      alert: [
        ['path', { d: 'M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z' }],
        ['path', { d: 'M12 9v4' }],
        ['path', { d: 'M12 17h.01' }],
      ],
      info: [
        ['circle', { cx: 12, cy: 12, r: 9 }],
        ['path', { d: 'M12 11v5' }],
        ['path', { d: 'M12 8h.01' }],
      ],
      arrowRight: [
        ['path', { d: 'M4 12h15' }],
        ['path', { d: 'm13 6 6 6-6 6' }],
      ],
      settings: [
        ['path', { d: 'M4 7h7' }],
        ['path', { d: 'M15 7h5' }],
        ['circle', { cx: 13, cy: 7, r: 2 }],
        ['path', { d: 'M4 17h3' }],
        ['path', { d: 'M11 17h9' }],
        ['circle', { cx: 9, cy: 17, r: 2 }],
      ],
      trash: [
        ['path', { d: 'M4 7h16' }],
        ['path', { d: 'M9 7V4h6v3' }],
        ['path', { d: 'm6 7 1 13h10l1-13' }],
        ['path', { d: 'M10 11v5' }],
        ['path', { d: 'M14 11v5' }],
      ],
    }

    function Glyph({ name, size = 16, strokeWidth = 1.8 }) {
      const shapes = ICONS[name] || ICONS.info
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          className: 'ocu-glyph',
        },
        shapes.map((shape, index) => h(shape[0], { key: index, ...shape[1] })),
      )
    }

    function LogoMark({ size = 28 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': 'true', focusable: 'false' },
        h('path', { d: 'M28.5 15.2A11 11 0 0 0 9.4 11.3L7 13.8', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M7 7.5v6.3h6.3', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M7.5 20.8a11 11 0 0 0 19.1 3.9l2.4-2.5', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M29 28.5v-6.3h-6.3', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M18 11.5v10m0 0 4-4m-4 4-4-4', stroke: 'currentColor', strokeWidth: 2.3, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function SidebarGlyph({ size = 22, active = false }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.75,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          style: { display: 'block' },
        },
        h('path', { d: 'M20 11a8 8 0 0 0-14.2-4.6L4 8.2' }),
        h('path', { d: 'M4 3.8v4.4h4.4' }),
        h('path', { d: 'M4 13a8 8 0 0 0 14.2 4.6L20 15.8' }),
        h('path', { d: 'M20 20.2v-4.4h-4.4' }),
        active ? h('circle', { cx: 12, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }) : null,
      )
    }

    // ---- Styles ---------------------------------------------------------

    const CSS = `
.ocu-root {
  --ocu-bg: var(--dsw-alias-bg-base, #f4f6fb);
  --ocu-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --ocu-soft: var(--dsw-alias-bg-layer-2, #f1f4fa);
  --ocu-text: var(--dsw-alias-label-primary, #18202c);
  --ocu-muted: var(--dsw-alias-label-secondary, #6b7485);
  --ocu-border: var(--dsw-alias-border-l1, #e4e8f0);
  --ocu-accent: var(--dsw-alias-brand-primary, #3474f4);
  --ocu-green: var(--dsw-alias-state-success-primary, #0f9d6e);
  --ocu-amber: var(--dsw-alias-state-warning-primary, #c2740a);
  --ocu-red: var(--dsw-alias-state-error-primary, #d04444);
  position: relative;
  isolation: isolate;
  height: 100%;
  min-height: 0;
  overflow: auto;
  box-sizing: border-box;
  color: var(--ocu-text);
  background: var(--ocu-bg);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.ocu-root *, .ocu-root *::before, .ocu-root *::after { box-sizing: border-box; }
.ocu-root::before {
  content: "";
  position: absolute;
  z-index: -1;
  top: 0; left: 0; right: 0;
  height: 360px;
  pointer-events: none;
  background:
    radial-gradient(60% 100% at 12% 0%, color-mix(in srgb, var(--ocu-accent) 13%, transparent), transparent 68%),
    radial-gradient(50% 90% at 92% 0%, color-mix(in srgb, #1fb6a6 10%, transparent), transparent 70%);
}
.ocu-glyph { display: inline-block; vertical-align: middle; flex-shrink: 0; }
.ocu-shell {
  width: min(100%, 1120px);
  margin: 0 auto;
  padding: calc(26px + var(--dsh-frame-top-clearance, 0px)) max(28px, var(--dsh-frame-leading-clearance, 0px)) 56px;
}
.ocu-hero { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding: 2px 2px 22px; }
.ocu-title { display: flex; align-items: center; gap: 16px; min-width: 0; }
.ocu-logo {
  width: 54px; height: 54px; flex-shrink: 0; border-radius: 17px;
  display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #3d7cf8, #19b3a3);
  box-shadow: 0 10px 24px rgba(47, 111, 237, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.18);
}
.ocu-eyebrow { margin-bottom: 3px; color: var(--ocu-accent); font-size: 10px; font-weight: 750; letter-spacing: 0.17em; text-transform: uppercase; }
.ocu-title h1 { margin: 0; font-size: 26px; line-height: 1.25; font-weight: 720; letter-spacing: -0.02em; }
.ocu-title p { margin: 5px 0 0; max-width: 640px; color: var(--ocu-muted); font-size: 13px; line-height: 1.65; }
.ocu-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.ocu-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 38px; padding: 8px 15px; border-radius: 11px;
  border: 1px solid var(--ocu-border); background: var(--ocu-surface); color: var(--ocu-text);
  font: inherit; font-size: 13px; font-weight: 650; line-height: 1.2; white-space: nowrap;
  cursor: pointer; user-select: none;
  transition: background 0.16s ease, border-color 0.16s ease, filter 0.16s ease, transform 0.1s ease, opacity 0.16s ease;
}
.ocu-btn:hover:not(:disabled) { background: var(--ocu-soft); border-color: color-mix(in srgb, var(--ocu-accent) 32%, var(--ocu-border)); }
.ocu-btn:active:not(:disabled) { transform: translateY(1px); }
.ocu-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.ocu-btn:focus-visible, .ocu-tab:focus-visible { outline: 2px solid var(--ocu-accent); outline-offset: 2px; }
.ocu-btn.primary {
  border-color: transparent; color: #fff;
  background: linear-gradient(135deg, #3b7cf7, #2463e6);
  box-shadow: 0 7px 18px rgba(47, 111, 237, 0.26);
}
.ocu-btn.primary:hover:not(:disabled) { background: linear-gradient(135deg, #4a88fb, #2c6cf0); border-color: transparent; filter: brightness(1.02); }
.ocu-btn.soft {
  color: var(--ocu-accent);
  background: color-mix(in srgb, var(--ocu-accent) 9%, var(--ocu-surface));
  border-color: color-mix(in srgb, var(--ocu-accent) 24%, var(--ocu-border));
}
.ocu-btn.soft:hover:not(:disabled) { background: color-mix(in srgb, var(--ocu-accent) 14%, var(--ocu-surface)); border-color: color-mix(in srgb, var(--ocu-accent) 42%, var(--ocu-border)); }
.ocu-btn.danger {
  color: var(--ocu-red);
  background: color-mix(in srgb, var(--ocu-red) 8%, var(--ocu-surface));
  border-color: color-mix(in srgb, var(--ocu-red) 30%, var(--ocu-border));
}
.ocu-btn.danger:hover:not(:disabled) { background: color-mix(in srgb, var(--ocu-red) 14%, var(--ocu-surface)); border-color: color-mix(in srgb, var(--ocu-red) 48%, var(--ocu-border)); }
.ocu-btn.small { min-height: 32px; padding: 5px 12px; border-radius: 9px; font-size: 12px; }
.ocu-progress-actions { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ocu-auto {
  display: inline-flex; align-items: center; gap: 8px; min-height: 38px; padding: 5px 11px;
  border-radius: 11px; border: 1px solid var(--ocu-border); background: var(--ocu-surface); color: var(--ocu-text);
  font: inherit; cursor: pointer; user-select: none;
  transition: background 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}
.ocu-auto:hover:not(:disabled) { background: var(--ocu-soft); border-color: color-mix(in srgb, var(--ocu-accent) 32%, var(--ocu-border)); }
.ocu-auto:disabled { opacity: 0.55; cursor: not-allowed; }
.ocu-auto:focus-visible, .ocu-check:focus-visible, .ocu-link-btn:focus-visible { outline: 2px solid var(--ocu-accent); outline-offset: 2px; }
.ocu-auto-track {
  position: relative; width: 30px; height: 17px; flex-shrink: 0; border-radius: 99px;
  background: color-mix(in srgb, var(--ocu-muted) 22%, var(--ocu-soft)); transition: background 0.18s ease;
}
.ocu-auto-thumb {
  position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(20, 35, 70, 0.28); transition: transform 0.18s ease;
}
.ocu-auto.on { border-color: color-mix(in srgb, var(--ocu-accent) 30%, var(--ocu-border)); background: color-mix(in srgb, var(--ocu-accent) 7%, var(--ocu-surface)); }
.ocu-auto.on .ocu-auto-track { background: var(--ocu-accent); }
.ocu-auto.on .ocu-auto-thumb { transform: translateX(13px); }
.ocu-auto-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; line-height: 1.15; }
.ocu-auto-copy strong { font-size: 12px; font-weight: 680; }
.ocu-auto-copy small { color: var(--ocu-muted); font-size: 10.5px; font-weight: 550; }
.ocu-auto.on .ocu-auto-copy small { color: var(--ocu-accent); }
.ocu-spinner {
  display: inline-block; width: 13px; height: 13px; flex-shrink: 0;
  border-radius: 50%; border: 2px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: currentColor; animation: ocu-spin 0.8s linear infinite;
}
.ocu-spin { animation: ocu-spin 0.85s linear infinite; }
.ocu-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.ocu-stat {
  display: flex; align-items: center; gap: 13px; min-width: 0; padding: 15px 17px;
  border: 1px solid var(--ocu-border); border-radius: 16px;
  background: color-mix(in srgb, var(--ocu-surface) 93%, transparent);
  box-shadow: 0 4px 16px rgba(20, 35, 70, 0.035);
}
.ocu-stat-icon { width: 38px; height: 38px; flex-shrink: 0; display: grid; place-items: center; border-radius: 11px; }
.ocu-stat-label { color: var(--ocu-muted); font-size: 11.5px; font-weight: 600; line-height: 1.4; }
.ocu-stat-value { margin-top: 1px; font-size: 24px; font-weight: 730; line-height: 1.15; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.ocu-stat-sub { margin-top: 3px; overflow: hidden; color: var(--ocu-muted); font-size: 11px; line-height: 1.4; white-space: nowrap; text-overflow: ellipsis; }
.ocu-tone-blue { --tone: var(--ocu-accent); --tone-bg: color-mix(in srgb, var(--ocu-accent) 11%, transparent); }
.ocu-tone-green { --tone: var(--ocu-green); --tone-bg: color-mix(in srgb, var(--ocu-green) 12%, transparent); }
.ocu-tone-amber { --tone: var(--ocu-amber); --tone-bg: color-mix(in srgb, var(--ocu-amber) 13%, transparent); }
.ocu-tone-red { --tone: var(--ocu-red); --tone-bg: color-mix(in srgb, var(--ocu-red) 11%, transparent); }
.ocu-tone-gray { --tone: var(--ocu-muted); --tone-bg: color-mix(in srgb, var(--ocu-muted) 12%, transparent); }
.ocu-stat-icon { color: var(--tone); background: var(--tone-bg); }
.ocu-banner {
  display: flex; align-items: flex-start; gap: 11px; margin-bottom: 14px; padding: 13px 16px;
  border: 1px solid color-mix(in srgb, var(--tone) 24%, var(--ocu-border)); border-radius: 14px;
  background: color-mix(in srgb, var(--tone) 8%, var(--ocu-surface));
  color: var(--ocu-text); font-size: 13px; line-height: 1.55;
  animation: ocu-fade 0.24s ease both;
}
.ocu-banner-icon { width: 28px; height: 28px; flex-shrink: 0; display: grid; place-items: center; border-radius: 9px; color: var(--tone); background: var(--tone-bg); margin-top: 1px; }
.ocu-banner strong { display: block; font-weight: 680; }
.ocu-banner p { margin: 2px 0 0; color: var(--ocu-muted); font-size: 12px; line-height: 1.55; }
.ocu-banner.ok { --tone: var(--ocu-green); --tone-bg: color-mix(in srgb, var(--ocu-green) 12%, transparent); }
.ocu-banner.warn { --tone: var(--ocu-amber); --tone-bg: color-mix(in srgb, var(--ocu-amber) 13%, transparent); }
.ocu-banner.bad { --tone: var(--ocu-red); --tone-bg: color-mix(in srgb, var(--ocu-red) 11%, transparent); }
.ocu-banner.info { --tone: var(--ocu-accent); --tone-bg: color-mix(in srgb, var(--ocu-accent) 11%, transparent); }
.ocu-wait {
  display: flex; align-items: flex-start; gap: 10px; margin-bottom: 12px; padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--ocu-amber) 32%, var(--ocu-border)); border-radius: 11px;
  background: color-mix(in srgb, var(--ocu-amber) 10%, var(--ocu-surface));
}
.ocu-wait-icon {
  width: 30px; height: 30px; flex-shrink: 0; display: grid; place-items: center; border-radius: 9px;
  color: var(--ocu-amber); background: color-mix(in srgb, var(--ocu-amber) 15%, transparent);
}
.ocu-wait-copy { min-width: 0; }
.ocu-wait-copy strong { display: block; color: var(--ocu-text); font-size: 13px; font-weight: 720; line-height: 1.5; }
.ocu-wait-copy p { margin: 2px 0 0; color: var(--ocu-muted); font-size: 12px; line-height: 1.55; }
.ocu-progress {
  margin-bottom: 14px; padding: 15px 18px; border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--ocu-accent) 22%, var(--ocu-border));
  background: linear-gradient(135deg, color-mix(in srgb, var(--ocu-accent) 8%, var(--ocu-surface)), var(--ocu-surface) 62%);
  box-shadow: 0 6px 22px rgba(47, 111, 237, 0.07);
}
.ocu-progress-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.ocu-progress-title { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; min-width: 0; font-size: 13px; font-weight: 680; }
.ocu-progress-title .ocu-spinner { color: var(--ocu-accent); }
.ocu-progress-title span { color: var(--ocu-muted); font-size: 12px; font-weight: 500; }
.ocu-progress-bar { position: relative; height: 7px; margin-top: 12px; overflow: hidden; border-radius: 99px; background: color-mix(in srgb, var(--ocu-accent) 12%, var(--ocu-soft)); }
.ocu-progress-fill { position: relative; height: 100%; overflow: hidden; border-radius: inherit; background: linear-gradient(90deg, #3474f4, #27b3a3); transition: width 0.35s ease; }
.ocu-progress-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.38), transparent); transform: translateX(-100%); animation: ocu-shimmer 1.5s linear infinite; }
.ocu-progress-note { margin-top: 9px; color: var(--ocu-muted); font-size: 11.5px; line-height: 1.55; }
.ocu-progress-note.stop { color: var(--ocu-amber); }
.ocu-panel {
  overflow: hidden; border: 1px solid var(--ocu-border); border-radius: 18px;
  background: var(--ocu-surface); box-shadow: 0 10px 32px rgba(20, 35, 70, 0.05);
}
.ocu-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
  padding: 13px 18px; border-bottom: 1px solid var(--ocu-border);
  background: linear-gradient(180deg, color-mix(in srgb, var(--ocu-soft) 60%, transparent), transparent);
}
.ocu-toolbar-right { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; min-width: 0; }
.ocu-batch-toggle { flex-shrink: 0; }
.ocu-tabs { display: flex; flex-wrap: wrap; gap: 4px; }
.ocu-tab {
  display: inline-flex; align-items: center; gap: 6px; padding: 7px 11px; border: 0; border-radius: 9px;
  background: transparent; color: var(--ocu-muted); font: inherit; font-size: 12.5px; font-weight: 650; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.ocu-tab:hover { color: var(--ocu-text); background: var(--ocu-soft); }
.ocu-tab.active { color: var(--ocu-accent); background: color-mix(in srgb, var(--ocu-accent) 10%, transparent); }
.ocu-tab-count { min-width: 19px; height: 18px; padding: 0 5px; line-height: 18px; text-align: center; border-radius: 6px; font-size: 10.5px; font-weight: 700; background: color-mix(in srgb, currentColor 10%, transparent); font-variant-numeric: tabular-nums; }
.ocu-search {
  display: flex; align-items: center; gap: 7px; min-width: 230px; height: 34px; padding: 0 11px;
  border: 1px solid var(--ocu-border); border-radius: 10px; background: var(--ocu-bg); color: var(--ocu-muted);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.ocu-search:focus-within { border-color: color-mix(in srgb, var(--ocu-accent) 55%, var(--ocu-border)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ocu-accent) 11%, transparent); }
.ocu-root .ocu-search input {
  width: 100%; min-width: 0; height: auto; margin: 0; padding: 0; border: 0; border-radius: 0; outline: none;
  background: transparent; color: var(--ocu-text); font: inherit; font-size: 12.5px; line-height: 1.4; box-shadow: none;
}
.ocu-root .ocu-search input::placeholder { color: var(--ocu-muted); opacity: 0.82; }
.ocu-batch {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px;
  padding: 9px 18px; border-bottom: 1px solid var(--ocu-border);
  background: color-mix(in srgb, var(--ocu-soft) 42%, transparent);
}
.ocu-batch-left { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
.ocu-check-label { display: inline-flex; align-items: center; gap: 7px; color: var(--ocu-text); font-size: 12.5px; font-weight: 600; cursor: pointer; user-select: none; }
.ocu-check { width: 16px; height: 16px; margin: 0; flex-shrink: 0; accent-color: var(--ocu-accent); cursor: pointer; }
.ocu-check:disabled { opacity: 0.45; cursor: not-allowed; }
.ocu-batch-count { color: var(--ocu-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.ocu-link-btn {
  padding: 2px 4px; border: 0; border-radius: 6px; background: transparent;
  color: var(--ocu-accent); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
}
.ocu-link-btn:hover:not(:disabled) { text-decoration: underline; }
.ocu-link-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ocu-batch-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.ocu-batch-actions .ocu-btn { min-height: 30px; padding: 4px 10px; font-size: 11.5px; border-radius: 8px; }
.ocu-list { display: flex; flex-direction: column; }
.ocu-row {
  display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; gap: 12px; align-items: center;
  padding: 16px 20px; border-bottom: 1px solid color-mix(in srgb, var(--ocu-border) 72%, transparent);
  transition: background 0.16s ease; animation: ocu-fade 0.22s ease both;
}
.ocu-row-batch { grid-template-columns: 22px 42px minmax(0, 1fr) auto; }
.ocu-select { display: grid; place-items: center; width: 22px; height: 42px; cursor: pointer; }
.ocu-select .ocu-check:disabled { cursor: not-allowed; }
.ocu-row:last-child { border-bottom: 0; }
.ocu-row:hover { background: color-mix(in srgb, var(--ocu-soft) 55%, transparent); }
.ocu-avatar {
  width: 42px; height: 42px; align-self: start; margin-top: 1px; border-radius: 13px;
  display: grid; place-items: center; flex-shrink: 0; color: #fff; font-size: 16px; font-weight: 720;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.18), 0 4px 12px rgba(20,35,70,0.12);
}
.ocu-main { min-width: 0; }
.ocu-name-line { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; min-width: 0; }
.ocu-name-line strong { font-size: 14px; font-weight: 680; line-height: 1.5; overflow-wrap: anywhere; }
.ocu-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 99px;
  border: 1px solid color-mix(in srgb, var(--tone) 20%, transparent);
  background: color-mix(in srgb, var(--tone) 11%, transparent);
  color: var(--tone); font-size: 11px; font-weight: 680; line-height: 1.5; white-space: nowrap;
}
.ocu-badge-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.ocu-badge .ocu-spinner { width: 10px; height: 10px; border-width: 1.5px; }
.ocu-badge-disabled { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 99px; background: var(--ocu-soft); color: var(--ocu-muted); font-size: 10.5px; font-weight: 600; line-height: 1.5; }
.ocu-pkg { margin-top: 1px; color: var(--ocu-muted); font-size: 11.5px; font-family: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace; overflow-wrap: anywhere; }
.ocu-desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 6px; color: var(--ocu-muted); font-size: 12.5px; line-height: 1.55; overflow-wrap: anywhere; }
.ocu-note { display: flex; align-items: flex-start; gap: 6px; margin-top: 8px; padding: 7px 10px; border-radius: 9px; color: var(--tone); background: color-mix(in srgb, var(--tone) 8%, transparent); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.ocu-note .ocu-glyph { flex-shrink: 0; margin-top: 2px; }
.ocu-side { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
.ocu-version { display: flex; align-items: center; gap: 7px; font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ocu-ver-old { color: var(--ocu-muted); text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--ocu-muted) 55%, transparent); }
.ocu-ver-arrow { color: var(--ocu-muted); opacity: 0.62; }
.ocu-ver-new { padding: 2px 7px; border-radius: 7px; color: var(--ocu-accent); font-weight: 720; background: color-mix(in srgb, var(--ocu-accent) 9%, transparent); }
.ocu-ver-current { color: var(--ocu-muted); }
.ocu-ver-done { color: var(--ocu-green); font-weight: 650; }
.ocu-row-action { min-width: 58px; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 7px; }
.ocu-toggle { white-space: nowrap; }
.ocu-done { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; color: var(--ocu-green); background: color-mix(in srgb, var(--ocu-green) 11%, transparent); }
.ocu-muted-mark { color: var(--ocu-muted); opacity: 0.55; }
.ocu-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 46px 24px 50px; }
.ocu-empty-icon { width: 54px; height: 54px; display: grid; place-items: center; border-radius: 17px; color: var(--ocu-accent); background: color-mix(in srgb, var(--ocu-accent) 9%, transparent); margin-bottom: 13px; }
.ocu-empty h3 { margin: 0; font-size: 15px; font-weight: 680; }
.ocu-empty p { margin: 5px 0 0; max-width: 380px; color: var(--ocu-muted); font-size: 12.5px; line-height: 1.65; }
.ocu-empty .ocu-btn { margin-top: 14px; }
.ocu-skeleton-row { display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 18px 20px; border-bottom: 1px solid color-mix(in srgb, var(--ocu-border) 62%, transparent); }
.ocu-skeleton-row:last-child { border-bottom: 0; }
.ocu-skel { border-radius: 8px; background: linear-gradient(90deg, var(--ocu-soft) 20%, color-mix(in srgb, var(--ocu-soft) 50%, var(--ocu-border)) 40%, var(--ocu-soft) 60%); background-size: 220% 100%; animation: ocu-wave 1.4s linear infinite; }
.ocu-skel.check { width: 16px; height: 16px; border-radius: 4px; justify-self: center; }
.ocu-skel.avatar { width: 42px; height: 42px; border-radius: 13px; }
.ocu-skel.line { height: 11px; margin: 6px 0; }
.ocu-skel.w40 { width: 40%; } .ocu-skel.w70 { width: 70%; } .ocu-skel.w90 { width: 90%; } .ocu-skel.pill { width: 80px; height: 26px; border-radius: 9px; }
.ocu-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 18px; padding: 16px 4px 0; color: var(--ocu-muted); font-size: 11.5px; line-height: 1.6; }
.ocu-foot span { overflow-wrap: anywhere; }
.ocu-fallback { min-height: 100%; display: grid; place-items: center; padding: 32px; }
.ocu-fallback-card { max-width: 420px; padding: 26px; text-align: center; border: 1px solid var(--ocu-border); border-radius: 18px; background: var(--ocu-surface); }
.ocu-fallback-card h2 { margin: 0 0 6px; font-size: 17px; }
.ocu-fallback-card p { margin: 0 0 16px; color: var(--ocu-muted); font-size: 13px; }
.ocu-modal-backdrop {
  position: fixed; inset: 0; z-index: 10000; display: grid; place-items: center; padding: 24px;
  background: rgba(7, 10, 18, 0.6); backdrop-filter: blur(6px);
  animation: ocu-fade 0.16s ease both;
}
.ocu-modal {
  width: min(520px, 100%); max-height: calc(100vh - 48px); overflow: auto; padding: 22px;
  border: 1px solid var(--ocu-border); border-radius: 20px;
  background: var(--ocu-surface); color: var(--ocu-text);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.36);
}
.ocu-modal-head { display: flex; align-items: flex-start; gap: 13px; margin-bottom: 16px; }
.ocu-modal-icon {
  width: 44px; height: 44px; flex-shrink: 0; display: grid; place-items: center; border-radius: 13px;
  color: var(--ocu-red); background: color-mix(in srgb, var(--ocu-red) 11%, transparent);
}
.ocu-modal-head h2 { margin: 0; font-size: 17px; font-weight: 720; line-height: 1.4; overflow-wrap: anywhere; }
.ocu-modal-head p { margin: 4px 0 0; color: var(--ocu-muted); font-size: 12.5px; line-height: 1.6; }
.ocu-modal-list { list-style: none; margin: 0 0 14px; padding: 0; display: flex; flex-direction: column; gap: 6px; max-height: 260px; overflow: auto; }
.ocu-modal-list li {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px;
  border: 1px solid var(--ocu-border); border-radius: 11px; background: var(--ocu-soft);
}
.ocu-modal-name { display: flex; flex-direction: column; min-width: 0; }
.ocu-modal-name strong { font-size: 13px; font-weight: 650; line-height: 1.45; overflow-wrap: anywhere; }
.ocu-modal-name .ocu-pkg { margin-top: 2px; font-size: 11px; }
.ocu-modal-ver { flex-shrink: 0; color: var(--ocu-muted); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.ocu-modal-warn {
  display: flex; align-items: flex-start; gap: 8px; padding: 11px 12px; border-radius: 11px;
  border: 1px solid color-mix(in srgb, var(--ocu-red) 26%, var(--ocu-border));
  background: color-mix(in srgb, var(--ocu-red) 8%, var(--ocu-surface)); color: var(--ocu-red);
  font-size: 12px; line-height: 1.6;
}
.ocu-modal-warn .ocu-glyph { flex-shrink: 0; margin-top: 2px; }
.ocu-modal-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
@keyframes ocu-spin { to { transform: rotate(360deg); } }
@keyframes ocu-shimmer { to { transform: translateX(100%); } }
@keyframes ocu-wave { 0% { background-position: 220% 0; } 100% { background-position: -220% 0; } }
@keyframes ocu-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 900px) {
  .ocu-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .ocu-shell { padding-left: 18px; padding-right: 18px; }
  .ocu-hero { align-items: flex-start; }
  .ocu-actions { width: 100%; }
  .ocu-actions .ocu-btn.primary { flex: 1; }
  .ocu-row { grid-template-columns: 38px minmax(0, 1fr); padding: 15px 16px; gap: 11px; }
  .ocu-row-batch { grid-template-columns: 20px 38px minmax(0, 1fr); }
  .ocu-select { width: 20px; height: 38px; }
  .ocu-avatar { width: 38px; height: 38px; border-radius: 12px; }
  .ocu-side { grid-column: 2 / -1; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
  .ocu-row-batch .ocu-side { grid-column: 3 / -1; }
  .ocu-row-action { min-width: 0; }
  .ocu-skeleton-row { grid-template-columns: 38px minmax(0, 1fr); padding: 16px; }
  .ocu-skel.avatar { width: 38px; height: 38px; }
  .ocu-skeleton-row .ocu-skel.pill { display: none; }
  .ocu-toolbar { padding: 11px 13px; }
  .ocu-batch { padding: 9px 13px; }
  .ocu-toolbar-right { width: 100%; flex-wrap: nowrap; }
  .ocu-search { flex: 1 1 auto; min-width: 0; }
  .ocu-title h1 { font-size: 23px; }
  .ocu-foot { flex-direction: column; gap: 4px; }
  .ocu-modal-backdrop { padding: 14px; }
  .ocu-modal { padding: 18px; border-radius: 17px; }
  .ocu-modal-actions .ocu-btn { flex: 1; }
}
@media (max-width: 430px) {
  .ocu-stats { gap: 9px; }
  .ocu-stat { padding: 12px; gap: 10px; }
  .ocu-stat-icon { width: 32px; height: 32px; }
  .ocu-stat-value { font-size: 21px; }
  .ocu-stat-sub { display: none; }
  .ocu-title { gap: 12px; }
  .ocu-logo { width: 46px; height: 46px; border-radius: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .ocu-root *, .ocu-root *::before, .ocu-root *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }
  .ocu-spinner, .ocu-spin { animation: none !important; }
}
`

    // ---- Components -----------------------------------------------------

    function StatCard({ tone, icon, label, value, sub }) {
      return h('div', { className: 'ocu-stat ocu-tone-' + tone },
        h('span', { className: 'ocu-stat-icon' }, h(Glyph, { name: icon, size: 19 })),
        h('div', { style: { minWidth: 0 } },
          h('div', { className: 'ocu-stat-label' }, label),
          h('div', { className: 'ocu-stat-value' }, value),
          h('div', { className: 'ocu-stat-sub', title: sub }, sub),
        ),
      )
    }

    function SkeletonList({ label }) {
      return h('div', { className: 'ocu-list', 'aria-label': label, 'aria-busy': 'true' },
        Array.from({ length: 5 }, (_, index) => h('div', { key: index, className: 'ocu-skeleton-row' },
          h('div', { className: 'ocu-skel check' }),
          h('div', { className: 'ocu-skel avatar' }),
          h('div', null,
            h('div', { className: 'ocu-skel line w40' }),
            h('div', { className: 'ocu-skel line w70' }),
            h('div', { className: 'ocu-skel line w90' }),
          ),
          h('div', { className: 'ocu-skel pill' }),
        )),
      )
    }

    function PluginRow({ row, t, busy, onUpdate, onCheck, restartSet, selected = false, onSelect, onToggleEnabled, batchMode = false }) {
      const meta = rowStatusMeta(row, t, restartSet)
      const notice = noticeFor(row, t)
      const toggleNotice = row.enableNotice ? noticeFor({ notice: row.enableNotice }, t) : null
      const title = displayNameOf(row)
      const palette = PALETTES[hueOf(row.name) % PALETTES.length]
      const showNew = row.status === 'update' && row.target
      const isDoneVersion = row.status === 'updated' || row.status === 'restart'
      const isSelf = row.name === PACKAGE
      const updating = row.phase === 'updating'
      const removing = row.phase === 'removing'
      const switchPhase = row.switchPhase || null
      const switchBusy = switchPhase === 'enabling' || switchPhase === 'disabling'
      const rowBusy = busy || updating || removing || switchBusy
      const selectionDisabled = rowBusy || isSelf
      const versionNode = showNew
        ? h(React.Fragment, null,
            h('span', { className: 'ocu-ver-old' }, 'v' + row.version),
            h('span', { className: 'ocu-ver-arrow' }, h(Glyph, { name: 'arrowRight', size: 13 })),
            h('span', { className: 'ocu-ver-new' }, 'v' + row.target),
          )
        : h('span', { className: isDoneVersion ? 'ocu-ver-done' : 'ocu-ver-current' }, 'v' + row.version)

      let action = null
      if (row.status === 'update') {
        const selfRowReady = !isSelf || Boolean(row.target)
        action = h('button', {
          type: 'button',
          className: 'ocu-btn soft small',
          disabled: rowBusy || !selfRowReady,
          onClick: () => onUpdate(row.name),
          title: isSelf ? (selfRowReady ? t('selfUpdateNowHint', { version: row.target }) : t('selfHint')) : undefined,
          'aria-label': (row.phase === 'failed' ? t('rowRetry') : t('rowUpdate')) + ' ' + title,
        }, updating ? h('span', { className: 'ocu-spinner' }) : h(Glyph, { name: 'download', size: 14 }),
        updating ? t('statusUpdating') : (row.phase === 'failed' ? t('rowRetry') : t('rowUpdate')))
      } else if (row.status === 'error') {
        action = h('button', {
          type: 'button',
          className: 'ocu-btn small',
          disabled: busy,
          onClick: () => onCheck(row.name),
          'aria-label': t('rowCheckRetry') + ' ' + title,
        }, t('rowCheckRetry'))
      } else if (row.status === 'latest' || row.status === 'updated' || row.status === 'restart') {
        action = h('span', { className: 'ocu-done', title: t('rowDoneAria') }, h(Glyph, { name: 'check', size: 15, strokeWidth: 2 }))
      } else if (row.status === 'blocked' || row.status === 'skipped') {
        action = h('span', { className: 'ocu-muted-mark', 'aria-hidden': 'true' }, '—')
      }

      const toggleLabel = switchPhase === 'enabling' ? t('enabling')
        : switchPhase === 'disabling' ? t('disabling')
          : row.enabled ? t('rowDisable') : t('rowEnable')
      const toggleButton = h('button', {
        type: 'button',
        className: 'ocu-btn small ocu-toggle' + (row.enabled ? '' : ' soft'),
        disabled: rowBusy || isSelf,
        onClick: () => onToggleEnabled(row),
        title: isSelf ? t('selfHint') : undefined,
        'aria-label': (row.enabled ? t('rowDisableAria', { name: title }) : t('rowEnableAria', { name: title })),
      }, switchBusy ? h('span', { className: 'ocu-spinner' }) : null, toggleLabel)

      return h('article', { className: 'ocu-row' + (batchMode ? ' ocu-row-batch' : ''), 'aria-label': title + ' v' + row.version },
        batchMode
          ? h('label', { className: 'ocu-select', title: isSelf ? t('selfHint') : undefined },
              h('input', {
                type: 'checkbox',
                className: 'ocu-check',
                checked: selected,
                disabled: selectionDisabled,
                onChange: (event) => { if (typeof onSelect === 'function') onSelect(row.name, event.target.checked) },
                'aria-label': t('selectPlugin', { name: title }),
              }),
            )
          : null,
        h('div', { className: 'ocu-avatar', style: { background: palette }, 'aria-hidden': 'true' }, avatarLetter(row)),
        h('div', { className: 'ocu-main' },
          h('div', { className: 'ocu-name-line' },
            h('strong', null, title),
            h('span', { className: 'ocu-badge ocu-tone-' + meta.tone },
              meta.spin ? h('span', { className: 'ocu-spinner' }) : h('span', { className: 'ocu-badge-dot' }),
              meta.label,
            ),
            row.enabled === false ? h('span', { className: 'ocu-badge-disabled' }, t('disabledBadge')) : null,
          ),
          row.name !== title ? h('div', { className: 'ocu-pkg' }, row.name) : null,
          h('div', { className: 'ocu-desc' }, row.description || t('descFallback')),
          notice ? h('div', { className: 'ocu-note ocu-tone-' + notice.tone },
            h(Glyph, { name: notice.tone === 'green' ? 'checkCircle' : notice.tone === 'red' ? 'alert' : notice.tone === 'gray' ? 'info' : 'info', size: 14 }),
            h('span', null, notice.text),
          ) : null,
          toggleNotice ? h('div', { className: 'ocu-note ocu-toggle-note ocu-tone-' + toggleNotice.tone },
            h(Glyph, { name: toggleNotice.tone === 'green' ? 'checkCircle' : toggleNotice.tone === 'red' ? 'alert' : 'info', size: 14 }),
            h('span', null, toggleNotice.text),
          ) : null,
          isSelf ? h('div', { className: 'ocu-note ocu-tone-gray' },
            h(Glyph, { name: 'info', size: 14 }),
            h('span', null, t('selfHint')),
          ) : null,
        ),
        h('div', { className: 'ocu-side' },
          h('div', { className: 'ocu-version' }, versionNode),
          h('div', { className: 'ocu-row-action' }, action, toggleButton),
        ),
      )
    }

    class Boundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error) {
        try { console.error('[oneclick-update] UI error', error) } catch { /* ignore */ }
      }
      render() {
        if (this.state.error) {
          const t = this.props.t
          return h('div', { className: 'ocu-root' },
            h('style', null, CSS),
            h('div', { className: 'ocu-fallback' },
              h('div', { className: 'ocu-fallback-card' },
                h('h2', null, t('errorBoundaryTitle')),
                h('p', null, t('errorBoundarySub')),
                h('button', { type: 'button', className: 'ocu-btn primary', onClick: () => { try { location.reload() } catch { /* ignore */ } } }, t('reloadPage')),
              ),
            ),
          )
        }
        return this.props.children
      }
    }

    function Page({ manager, t }) {
      const [rows, setRows] = useState([])
      const rowsRef = useRef([])
      const restartNamesRef = useRef([])
      const [restartNames, setRestartNames] = useState([])
      const [scanState, setScanState] = useState('loading')
      const [checkedAt, setCheckedAt] = useState(null)
      const [running, setRunning] = useState(false)
      const [progress, setProgress] = useState(null)
      const [stopRequested, setStopRequestedState] = useState(false)
      const [aborted, setAborted] = useState(false)
      const [lastRun, setLastRun] = useState(null)
      const [toggleProgress, setToggleProgress] = useState(null)
      const [lastToggleRun, setLastToggleRun] = useState(null)
      const [removeProgress, setRemoveProgress] = useState(null)
      const [lastRemoveRun, setLastRemoveRun] = useState(null)
      const [removePlan, setRemovePlan] = useState(null)
      const [batchMode, setBatchMode] = useState(false)
      const [selected, setSelected] = useState(() => new Set())
      const [autoSelf, setAutoSelf] = useState(() => readAutoPreference(browserAutoStorage()))
      const [tab, setTab] = useState('all')
      const [query, setQuery] = useState('')
      const runningRef = useRef(false)
      const togglingRef = useRef(false)
      const removingRef = useRef(false)
      const autoAttemptedRef = useRef(false)
      const abortGuardRef = useRef(null)
      const stopRequestedRef = useRef(false)
      const mountedRef = useRef(true)
      const scanGenRef = useRef(0)
      const managerRef = useRef(manager)
      managerRef.current = manager
      const toggling = toggleProgress !== null
      const removing = removeProgress !== null

      const updateRows = useCallback((updater) => {
        const next = typeof updater === 'function' ? updater(rowsRef.current) : updater
        rowsRef.current = next
        if (mountedRef.current) setRows(next)
      }, [])

      const patchRow = useCallback((name, patch) => {
        updateRows((prev) => prev.map((row) => {
          if (row.name !== name) return row
          const changes = typeof patch === 'function' ? patch(row) : patch
          return { ...row, ...changes }
        }))
      }, [updateRows])

      const invoke = useCallback((method, args, limit) => {
        const active = managerRef.current
        if (!active || typeof active[method] !== 'function') {
          const error = new Error('Plugin Manager service unavailable')
          error.code = 'unavailable'
          return Promise.reject(error)
        }
        return timeout(() => active[method](...args), limit)
      }, [])

      const fetchBundle = useCallback(async (name) => {
        try {
          const raw = await invoke('listBundles', [{ names: [name] }], CHECK_TIMEOUT_MS)
          const entries = extractEntries(unwrapRemote(raw))
          return entries.find((bundle) => bundle && bundle.name === name) || null
        } catch {
          return null
        }
      }, [invoke])

      const checkRow = useCallback(async (row) => {
        const skipped = skippedVerdictForSource(row.sourceKind)
        if (skipped) return verdictToRowPatch(skipped)
        if (row.sourceKind === 'git-pinned' || row.sourceKind === 'git-unpinned') {
          try {
            const fetchImpl = typeof fetch === 'function' ? fetch.bind(globalThis) : null
            return verdictToRowPatch(await checkGitUpdate(row, fetchImpl))
          } catch (error) {
            return checkErrorPatch(error)
          }
        }
        try {
          const raw = await invoke('listVersions', [row.name, {}], CHECK_TIMEOUT_MS)
          return verdictToRowPatch(evaluateListing(unwrapRemote(raw), row.version))
        } catch (error) {
          return checkErrorPatch(error)
        }
      }, [invoke])

      const scanAll = useCallback(async (manual) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const generation = ++scanGenRef.current
        setLastRun(null)
        setLastToggleRun(null)
        setLastRemoveRun(null)
        if (manual) {
          autoAttemptedRef.current = false
          setSelected(new Set())
          updateRows((prev) => prev.map((row) => ({
            ...row, status: 'pending', phase: null, target: null, release: null, registry: null,
            updateKind: null, gitSpec: null, gitSha: null, error: null, notice: null,
            switchPhase: null, enableNotice: null,
          })))
        }
        setScanState('loading')
        let installed = []
        try {
          const raw = await invoke('listBundles', [{}], CHECK_TIMEOUT_MS)
          const entries = extractEntries(unwrapRemote(raw))
          if (generation !== scanGenRef.current || !mountedRef.current) return
          installed = entries.map(mapBundleToRow).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name))
          updateRows(installed)
        } catch {
          if (generation !== scanGenRef.current || !mountedRef.current) return
          setScanState('error')
          return
        }
        if (installed.length === 0) {
          if (generation !== scanGenRef.current || !mountedRef.current) return
          setScanState('ready')
          setCheckedAt(Date.now())
          return
        }
        setScanState('scanning')
        let cursor = 0
        const worker = async () => {
          while (true) {
            if (generation !== scanGenRef.current || !mountedRef.current) return
            const index = cursor
            cursor += 1
            if (index >= installed.length) return
            const bundle = installed[index]
            patchRow(bundle.name, { status: 'checking', phase: null, notice: null, error: null })
            const patch = await checkRow(bundle)
            if (generation !== scanGenRef.current || !mountedRef.current) return
            patchRow(bundle.name, patch)
          }
        }
        const workers = Array.from({ length: Math.min(CHECK_CONCURRENCY, installed.length) }, () => worker())
        await Promise.all(workers)
        if (generation !== scanGenRef.current || !mountedRef.current) return
        setScanState('ready')
        setCheckedAt(Date.now())
      }, [checkRow, invoke, patchRow, updateRows])

      const recheckOne = useCallback(async (name) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const row = rowsRef.current.find((item) => item.name === name)
        if (!row) return
        patchRow(name, {
          status: 'checking', phase: null, target: null, release: null, registry: null,
          updateKind: null, gitSpec: null, gitSha: null, notice: null, error: null,
        })
        const patch = await checkRow(row)
        if (!mountedRef.current) return
        patchRow(name, patch)
        setCheckedAt(Date.now())
      }, [checkRow, patchRow])

      useEffect(() => {
        mountedRef.current = true
        void scanAll(false)
        return () => {
          mountedRef.current = false
          scanGenRef.current += 1
        }
      }, [scanAll])

      // Unpinned hosted Git installs need two native steps because DSH only
      // updates Git bundles that are pinned to a full commit SHA. We pin the
      // new target, remove the old dependency, install the new one, and put
      // the previous release back if any step fails.
      const reinstallGitHub = useCallback(async (row, requestId) => {
        const oldVersion = row.version
        const target = row.target
        const parsed = parseHostedGitSource(row.source)
        if (!parsed || row.sourceKind !== 'git-unpinned') {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: { code: 'git-unsupported', message: 'Unsupported Git source' } } }
        }
        const fetchImpl = typeof fetch === 'function' ? fetch.bind(globalThis) : null
        let fresh
        try {
          fresh = await checkGitHubUpdate(row, fetchImpl)
        } catch (error) {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: normalizeError(error) } }
        }
        if (!fresh || fresh.status !== 'update' || fresh.target !== target || !fresh.gitSpec) {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: { code: 'release-changed', detail: '' } } }
        }
        const targetSpec = fresh.gitSpec
        let rollbackSpec = null
        try {
          const found = await findGitRollbackSpec(row, parsed, fetchImpl)
          if (found) rollbackSpec = found
        } catch { /* fall back to the original unpinned source */ }

        let removal = null
        try {
          removal = parseUpdatePayload(await invoke('removeBundle', [row.name], UPDATE_TIMEOUT_MS))
        } catch (error) {
          const actual = await fetchBundle(row.name)
          if (actual) return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: normalizeError(error) } }
        }
        if (removal) {
          const rr = removal.result || {}
          const app = typeof rr.application === 'string' ? rr.application : ''
          const appOk = app === 'applied' || app === 'restart-required' || app === 'overridden'
          if (rr.error || !appOk) {
            const actual = await fetchBundle(row.name)
            if (actual) {
              const error = normalizeError(rr.error || { code: 'operation-failed', message: app || 'remove not applied' })
              return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error } }
            }
            if (rr.error) return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: normalizeError(rr.error) } }
          }
        }

        const rollback = async (error) => {
          const actualBeforeRollback = await fetchBundle(row.name)
          if (!rollbackSpec) {
            // Reinstalling the unpinned source would resolve to the new HEAD,
            // not the previous version. Never pretend that is a rollback.
            if (actualBeforeRollback && actualBeforeRollback.version === oldVersion) {
              return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestored', error, version: oldVersion } }
            }
            return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestoreFailed', error } }
          }
          let restored = false
          try {
            const rbRaw = await invoke('installBundle', [rollbackSpec, { enabled: row.enabled }], UPDATE_TIMEOUT_MS)
            const rb = parseUpdatePayload(rbRaw)
            const rbr = rb.result || {}
            const rba = typeof rbr.application === 'string' ? rbr.application : ''
            const rbPending = Array.isArray(rb.payload && rb.payload.pendingBuilds)
              ? rb.payload.pendingBuilds
              : (Array.isArray(rbr.pendingBuilds) ? rbr.pendingBuilds : [])
            restored = !rbr.error && rbPending.length === 0 && (rba === 'applied' || rba === 'restart-required' || rba === 'overridden')
          } catch { restored = false }
          const actual = await fetchBundle(row.name)
          if (actual && actual.version === oldVersion) restored = true
          if (restored) {
            return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestored', error, version: oldVersion } }
          }
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestoreFailed', error } }
        }

        let installRaw
        try {
          installRaw = await invoke('installBundle', [targetSpec, {
            enabled: row.enabled,
            expected: { name: row.name, version: target },
            requestId,
          }], UPDATE_TIMEOUT_MS)
        } catch (error) {
          const actual = await fetchBundle(row.name)
          if (actual && actual.version === target) {
            return { kind: 'updated', version: target, notice: { key: 'phaseUpdated', version: target } }
          }
          return rollback(normalizeError(error))
        }
        let installParsed
        try {
          installParsed = parseUpdatePayload(installRaw)
        } catch (error) {
          const actual = await fetchBundle(row.name)
          if (actual && actual.version === target) {
            return { kind: 'updated', version: target, notice: { key: 'phaseVerified', version: target } }
          }
          return rollback(normalizeError(error))
        }
        const ir = installParsed.result || {}
        const app = typeof ir.application === 'string' ? ir.application : ''
        const pendingBuilds = Array.isArray(installParsed.payload && installParsed.payload.pendingBuilds)
          ? installParsed.payload.pendingBuilds
          : (Array.isArray(ir.pendingBuilds) ? ir.pendingBuilds : [])
        if (pendingBuilds.length > 0) return rollback({ code: 'pending-builds', detail: '' })
        if (ir.error) return rollback(normalizeError(ir.error))
        const applied = app === 'applied' || app === 'restart-required' || app === 'overridden'
        const actual = await fetchBundle(row.name)
        if (!applied) {
          if (actual && actual.version === target) {
            return { kind: 'updated', version: target, notice: { key: 'phaseVerified', version: target } }
          }
          return rollback(normalizeError({ code: 'operation-failed', message: app || (ir.changed === false ? 'no change' : '') }))
        }
        if (actual && actual.version !== target) {
          return rollback({ code: 'not-effective', detail: actual.version })
        }
        const kind = app === 'restart-required' ? 'restart' : 'updated'
        const key = app === 'restart-required' ? 'phaseRestart' : app === 'overridden' ? 'phaseOverridden' : 'phaseUpdated'
        return { kind, version: target, notice: { key, version: target } }
      }, [fetchBundle, invoke])

      const updateOne = useCallback(async (row) => {
        const target = row.target
        const oldVersion = row.version
        const requestId = 'oneclick-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
        if (row.updateKind === 'git-reinstall') {
          return reinstallGitHub(row, requestId)
        }
        const options = { requestId }
        if (row.registry) options.registry = row.registry
        if (row.updateKind === 'git-native' && row.gitSpec) options.spec = row.gitSpec
        let raw
        try {
          raw = await invoke('updateBundle', [row.name, target, options], UPDATE_TIMEOUT_MS)
        } catch (error) {
          const actual = await fetchBundle(row.name)
          if (actual && typeof actual.version === 'string' && actual.version === target) {
            return {
              kind: 'updated', version: target,
              notice: { key: 'phaseVerified', version: target },
            }
          }
          return {
            kind: 'failed', version: actual && typeof actual.version === 'string' ? actual.version : oldVersion,
            notice: { key: 'phaseFailed', error: normalizeError(error) },
          }
        }
        let parsed
        try {
          parsed = parseUpdatePayload(raw)
        } catch (error) {
          const actual = await fetchBundle(row.name)
          if (actual && actual.version === target) {
            return { kind: 'updated', version: target, notice: { key: 'phaseVerified', version: target } }
          }
          return {
            kind: 'failed', version: actual && typeof actual.version === 'string' ? actual.version : oldVersion,
            notice: { key: 'phaseFailed', error: normalizeError(error) },
          }
        }
        const result = parsed.result || {}
        const application = typeof result.application === 'string' ? result.application : ''
        const pendingBuilds = Array.isArray(parsed.payload && parsed.payload.pendingBuilds)
          ? parsed.payload.pendingBuilds
          : (Array.isArray(result.pendingBuilds) ? result.pendingBuilds : [])
        if (pendingBuilds.length > 0) {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseBuildBlocked' } }
        }
        if (result.error) {
          const normalized = normalizeError(result.error)
          const restored = restoreSucceeded(parsed.restore)
          if (restored) {
            return {
              kind: 'failed', version: oldVersion,
              notice: { key: 'phaseRestored', error: normalized, version: oldVersion },
            }
          }
          if (parsed.restore && !restored) {
            return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestoreFailed', error: normalized } }
          }
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: normalized } }
        }
        if (application === 'applied' || application === 'restart-required' || application === 'overridden') {
          const reportedVersion = parsed.payload && typeof parsed.payload.version === 'string' && parsed.payload.version
            ? parsed.payload.version
            : result.version
          const expected = typeof reportedVersion === 'string' && reportedVersion ? reportedVersion : target
          const actual = await fetchBundle(row.name)
          if (actual && typeof actual.version === 'string' && actual.version !== expected) {
            return {
              kind: 'failed', version: actual.version,
              notice: { key: 'phaseNotEffective', version: actual.version },
            }
          }
          const kind = application === 'restart-required' ? 'restart' : 'updated'
          const key = application === 'restart-required' ? 'phaseRestart' : application === 'overridden' ? 'phaseOverridden' : 'phaseUpdated'
          return { kind, version: expected, notice: { key, version: expected } }
        }
        const normalized = normalizeError(result.error || { code: 'operation-failed', message: application || (result.changed === false ? 'no change' : '') })
        const restored = restoreSucceeded(parsed.restore)
        if (restored) {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestored', error: normalized, version: oldVersion } }
        }
        if (parsed.restore && !restored) {
          return { kind: 'failed', version: oldVersion, notice: { key: 'phaseRestoreFailed', error: normalized } }
        }
        return { kind: 'failed', version: oldVersion, notice: { key: 'phaseFailed', error: normalized } }
      }, [fetchBundle, invoke, reinstallGitHub])

      const runUpdates = useCallback(async (names, options = {}) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const targets = names.filter((name) => {
          const row = rowsRef.current.find((item) => item.name === name)
          return row && row.name !== PACKAGE && row.status === 'update' && row.target && row.phase !== 'updating'
        })
        if (targets.length === 0) return
        runningRef.current = true
        stopRequestedRef.current = false
        setAborted(false)
        abortGuardRef.current = createAbortGuard()
        setRunning(true)
        setStopRequestedState(false)
        setLastRun(null)
        setLastToggleRun(null)
        setLastRemoveRun(null)
        setProgress({ total: targets.length, done: 0, currentName: null, currentVersion: '', target: '' })
        let succeeded = 0
        let restart = 0
        let failed = 0
        let completed = 0
        let stopped = false
        for (let i = 0; i < targets.length; i += 1) {
          if (stopRequestedRef.current) {
            stopped = true
            break
          }
          const name = targets[i]
          const startRow = rowsRef.current.find((item) => item.name === name)
          if (!startRow || startRow.status !== 'update' || !startRow.target) continue
          patchRow(name, { phase: 'updating', status: 'update', notice: null, error: null })
          if (mountedRef.current) {
            setProgress({ total: targets.length, done: i, currentName: name, currentVersion: startRow.version, target: startRow.target })
          }
          let outcome
          try {
            outcome = await Promise.race([updateOne(startRow), abortGuardRef.current.promise])
          } catch (abortError) {
            if (!abortError || abortError.code !== 'aborted') throw abortError
            aborted = true
            setAborted(true)
            patchRow(name, { status: 'update', phase: null, notice: { key: 'progressForceNote' }, error: null })
            completed += 1
            break
          }
          if (outcome.kind === 'updated' || outcome.kind === 'restart') {
            succeeded += 1
            if (outcome.kind === 'restart') {
              restart += 1
              if (!restartNamesRef.current.includes(name)) {
                restartNamesRef.current = [...restartNamesRef.current, name]
                if (mountedRef.current) setRestartNames(restartNamesRef.current)
              }
            }
            patchRow(name, {
              status: outcome.kind === 'restart' ? 'restart' : 'updated',
              phase: null,
              target: null,
              release: null,
              registry: null,
              updateKind: null,
              gitSpec: null,
              gitSha: null,
              version: outcome.version,
              notice: outcome.notice,
              error: null,
            })
          } else {
            failed += 1
            patchRow(name, {
              status: 'update',
              phase: 'failed',
              version: outcome.version || startRow.version,
              notice: outcome.notice,
              error: null,
            })
          }
          completed += 1
          if (mountedRef.current) {
            setProgress({ total: targets.length, done: i + 1, currentName: name, currentVersion: startRow.version, target: startRow.target })
          }
          if (i < targets.length - 1 && !stopRequestedRef.current) await delay(160)
        }
        if (stopRequestedRef.current && completed < targets.length) stopped = true
        abortGuardRef.current = null
        runningRef.current = false
        if (mountedRef.current) {
          setRunning(false)
          setStopRequestedState(false)
          setProgress(null)
          setLastRun({ total: targets.length, completed, succeeded, restart, failed, stopped, aborted, automatic: options.automatic === true })
        }
      }, [patchRow, updateOne])

      // 本插件自我更新专用路径：不进批量队列，不与其他插件并发。
      // updateOne 会按来源（npm / 已固定 Git / 未固定 GitHub）自动选择正确流程。
      const runSelfUpdate = useCallback(async () => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const row = rowsRef.current.find((item) => item.name === PACKAGE)
        if (!row || row.status !== 'update' || !row.target || row.phase === 'updating') return
        runningRef.current = true
        stopRequestedRef.current = false
        if (mountedRef.current) {
          setRunning(true)
          setProgress({ total: 1, done: 0, currentName: PACKAGE, currentVersion: row.version, target: row.target })
        }
        patchRow(PACKAGE, { phase: 'updating', notice: null, error: null })
        const outcome = await updateOne(row)
        runningRef.current = false
        if (!mountedRef.current) return
        setRunning(false)
        setProgress(null)
        if (outcome.kind === 'updated' || outcome.kind === 'restart') {
          patchRow(PACKAGE, {
            status: outcome.kind,
            phase: null,
            target: null,
            release: null,
            registry: null,
            updateKind: null,
            gitSpec: null,
            gitSha: null,
            version: outcome.version,
            notice: { key: 'selfUpdatedNotice', version: outcome.version },
            error: null,
          })
          if (outcome.kind === 'restart' && !restartNamesRef.current.includes(PACKAGE)) {
            restartNamesRef.current = [...restartNamesRef.current, PACKAGE]
            setRestartNames(restartNamesRef.current)
          }
        } else {
          patchRow(PACKAGE, {
            status: 'update',
            phase: 'failed',
            version: outcome.version || row.version,
            notice: outcome.notice,
            error: null,
          })
        }
        setCheckedAt(Date.now())
      }, [patchRow, updateOne])

      const requestStop = useCallback(() => {
        if (!runningRef.current) return
        stopRequestedRef.current = true
        setStopRequestedState(true)
      }, [])

      // requestForceAbort stops waiting on the native call in flight and skips the
      // rest of the queue. It does not (and cannot) cancel work inside DSH: the
      // panel says so and asks for a re-check afterwards.
      const requestForceAbort = useCallback(() => {
        if (!(runningRef.current || togglingRef.current || removingRef.current)) return
        setAborted(true)
        const guard = abortGuardRef.current
        if (guard) guard.abort()
        if (runningRef.current) {
          setProgress((prev) => (prev ? { ...prev, aborted: true } : prev))
        }
        if (togglingRef.current) {
          setToggleProgress((prev) => (prev ? { ...prev, aborted: true } : prev))
        }
        if (removingRef.current) {
          setRemoveProgress((prev) => (prev ? { ...prev, aborted: true } : prev))
        }
      }, [setAborted])

      const changeBundleEnabled = useCallback(async (row, enabled) => {
        const name = row.name
        let outcome = null
        let thrown = null
        try {
          const raw = await invoke('setBundleEnabled', [name, enabled], UPDATE_TIMEOUT_MS)
          outcome = parseEnablePayload(raw)
        } catch (error) {
          thrown = error
        }
        const actual = await fetchBundle(name)
        const actualEnabled = actual ? actual.enabled !== false : null
        const application = outcome ? outcome.application : ''
        const receiptOk = Boolean(outcome && outcome.ok)
        if (actualEnabled === enabled || (receiptOk && (application === 'restart-required' || application === 'overridden'))) {
          const restart = receiptOk && application === 'restart-required'
          const overridden = receiptOk && application === 'overridden'
          const key = enabled
            ? (restart ? 'phaseEnabledRestart' : overridden ? 'phaseEnabledOverridden' : 'phaseEnabled')
            : (restart ? 'phaseDisabledRestart' : overridden ? 'phaseDisabledOverridden' : 'phaseDisabled')
          return { ok: true, enabled, restart, overridden, notice: { key } }
        }
        if (receiptOk && actualEnabled === null) {
          return { ok: true, enabled, restart: false, overridden: false, notice: { key: enabled ? 'phaseEnabled' : 'phaseDisabled' } }
        }
        if (receiptOk && application === 'applied' && actualEnabled !== null && actualEnabled !== enabled) {
          return { ok: false, error: { code: 'operation-failed', detail: 'state unchanged' }, notice: { key: 'phaseToggleNotEffective', attempted: enabled } }
        }
        if (receiptOk && actualEnabled !== null && actualEnabled !== enabled) {
          return { ok: false, error: { code: 'operation-failed', detail: 'state unchanged' }, notice: { key: 'phaseToggleNotEffective', attempted: enabled } }
        }
        const error = normalizeError(thrown || (outcome && outcome.error) || { code: 'operation-failed', message: application || 'toggle did not take effect' })
        return { ok: false, error, notice: { key: 'phaseToggleFailed', error } }
      }, [fetchBundle, invoke])

      const runToggles = useCallback(async (names, enabled) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const targets = names.filter((name) => {
          const row = rowsRef.current.find((item) => item.name === name)
          return row && row.name !== PACKAGE && Boolean(row.enabled) !== enabled && row.phase !== 'updating' && row.phase !== 'removing' && !row.switchPhase
        })
        if (targets.length === 0) return
        togglingRef.current = true
        setAborted(false)
        abortGuardRef.current = createAbortGuard()
        setLastRun(null)
        setLastToggleRun(null)
        setLastRemoveRun(null)
        setToggleProgress({ enabled, total: targets.length, done: 0, currentName: targets[0], currentDone: 0 })
        let succeeded = 0
        let restart = 0
        let failed = 0
        let completed = 0
        let aborted = false
        try {
          for (let i = 0; i < targets.length; i += 1) {
            const name = targets[i]
            const startRow = rowsRef.current.find((item) => item.name === name)
            if (!startRow || Boolean(startRow.enabled) === enabled) continue
            patchRow(name, { switchPhase: enabled ? 'enabling' : 'disabling', enableNotice: null })
            if (mountedRef.current) {
              setToggleProgress({ enabled, total: targets.length, done: i, currentName: name, currentDone: i })
            }
            let outcome
            try {
              outcome = await Promise.race([changeBundleEnabled(startRow, enabled), abortGuardRef.current.promise])
            } catch (abortError) {
              if (!abortError || abortError.code !== 'aborted') throw abortError
              aborted = true
              completed += 1
              setAborted(true)
              patchRow(name, { switchPhase: null, enableNotice: { key: 'progressForceNote' } })
              break
            }
            if (outcome.ok) {
              succeeded += 1
              if (outcome.restart) {
                restart += 1
                if (!restartNamesRef.current.includes(name)) {
                  restartNamesRef.current = [...restartNamesRef.current, name]
                  if (mountedRef.current) setRestartNames(restartNamesRef.current)
                }
              }
              patchRow(name, { enabled, switchPhase: null, enableNotice: outcome.notice })
            } else {
              failed += 1
              patchRow(name, { switchPhase: null, enableNotice: outcome.notice })
            }
            completed += 1
            if (mountedRef.current) {
              setToggleProgress({ enabled, total: targets.length, done: i + 1, currentName: name, currentDone: i + 1 })
            }
            if (i < targets.length - 1) await delay(120)
          }
        } finally {
          togglingRef.current = false
          abortGuardRef.current = null
          if (mountedRef.current) {
            setToggleProgress(null)
            setLastToggleRun({ enabled, total: targets.length, completed, succeeded, restart, failed, aborted })
          }
        }
      }, [changeBundleEnabled, patchRow])

      const runRemoves = useCallback(async (names) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const targets = []
        for (const name of names) {
          if (targets.includes(name)) continue
          const row = rowsRef.current.find((item) => item.name === name)
          if (canUninstallRow(row, PACKAGE)) targets.push(name)
        }
        if (targets.length === 0) return
        removingRef.current = true
        setAborted(false)
        abortGuardRef.current = createAbortGuard()
        setLastRun(null)
        setLastToggleRun(null)
        setRemoveProgress({ total: targets.length, done: 0, currentName: targets[0] })
        let succeeded = 0
        let restart = 0
        let failed = 0
        let completed = 0
        let aborted = false
        try {
          for (let i = 0; i < targets.length; i += 1) {
            const name = targets[i]
            const startRow = rowsRef.current.find((item) => item.name === name)
            if (!canUninstallRow(startRow, PACKAGE)) continue
            patchRow(name, { phase: 'removing', notice: { key: 'phaseRemoving' }, error: null, enableNotice: null })
            if (mountedRef.current) {
              setRemoveProgress({ total: targets.length, done: i, currentName: name, aborted: false })
            }
            let outcome = null
            let thrown = null
            try {
              const raw = await Promise.race([invoke('removeBundle', [name], UPDATE_TIMEOUT_MS), abortGuardRef.current.promise])
              outcome = parseRemovePayload(raw)
            } catch (error) {
              if (error && error.code === 'aborted') {
                aborted = true
                completed += 1
                setAborted(true)
                patchRow(name, { phase: null, notice: { key: 'progressForceNote' }, error: null })
                break
              }
              thrown = error
            }
            const actual = await fetchBundle(name)
            if (actual === null) {
              succeeded += 1
              const restartThis = Boolean(outcome && outcome.ok && outcome.restart)
              if (restartThis) {
                restart += 1
                if (!restartNamesRef.current.includes(name)) {
                  restartNamesRef.current = [...restartNamesRef.current, name]
                  if (mountedRef.current) setRestartNames(restartNamesRef.current)
                }
              }
              patchRow(name, {
                phase: 'removed',
                notice: { key: restartThis ? 'phaseRemoveRestart' : 'phaseRemoved' },
                error: null,
              })
              updateRows((prev) => prev.filter((row) => row.name !== name))
              if (mountedRef.current) {
                setSelected((previous) => {
                  if (!previous.has(name)) return previous
                  const next = new Set(previous)
                  next.delete(name)
                  return next
                })
              }
            } else {
              failed += 1
              const error = normalizeError(thrown || (outcome && outcome.error) || {
                code: 'operation-failed',
                message: (outcome && outcome.application) || 'plugin is still installed',
              })
              patchRow(name, { phase: null, notice: { key: 'phaseRemoveFailed', error }, error: null })
            }
            completed += 1
            if (mountedRef.current) {
              setRemoveProgress({ total: targets.length, done: i + 1, currentName: name, aborted })
            }
            if (i < targets.length - 1) await delay(160)
          }
        } finally {
          removingRef.current = false
          abortGuardRef.current = null
          if (mountedRef.current) {
            setRemoveProgress(null)
            setLastRemoveRun({ total: targets.length, completed, succeeded, restart, failed, aborted })
          }
        }
      }, [fetchBundle, invoke, patchRow, updateRows])

      const toggleOneClick = useCallback((row) => {
        if (!row || runningRef.current || togglingRef.current || removingRef.current) return
        void runToggles([row.name], row.enabled === false)
      }, [runToggles])

      const setRowSelected = useCallback((name, checked) => {
        setSelected((previous) => {
          const next = new Set(previous)
          if (checked) next.add(name)
          else next.delete(name)
          return next
        })
      }, [])

      const toggleBatchMode = useCallback(() => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        setBatchMode((previous) => !previous)
        setSelected(new Set())
      }, [])

      useEffect(() => {
        if (!autoSelf || scanState !== 'ready' || running || toggling || removing || autoAttemptedRef.current) return
        if (pickSelfAutoCandidate(rowsRef.current) === null) return
        autoAttemptedRef.current = true
        void runSelfUpdate()
      }, [autoSelf, scanState, running, toggling, removing, runSelfUpdate])

      useEffect(() => {
        if (!(running || toggling || removing)) return undefined
        const warnBeforeUnload = (event) => {
          event.preventDefault()
          event.returnValue = ''
        }
        window.addEventListener('beforeunload', warnBeforeUnload)
        return () => window.removeEventListener('beforeunload', warnBeforeUnload)
      }, [running, toggling, removing])

      useEffect(() => {
        if (!removePlan) return undefined
        const handleKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          setRemovePlan(null)
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
      }, [removePlan])

      const toggleAutoSelf = useCallback(() => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        const next = !autoSelf
        setAutoSelf(next)
        writeAutoPreference(browserAutoStorage(), next)
        autoAttemptedRef.current = false
      }, [autoSelf])

      const updateAll = useCallback(() => {
        if (runningRef.current || togglingRef.current || removingRef.current || scanState !== 'ready') return
        const names = rowsRef.current.filter((row) => row.name !== PACKAGE && row.status === 'update' && row.target && row.phase !== 'updating').map((row) => row.name)
        if (names.length > 0) void runUpdates(names)
      }, [runUpdates, scanState])

      const updateOneClick = useCallback((name) => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        if (name === PACKAGE) {
          autoAttemptedRef.current = true
          void runSelfUpdate()
          return
        }
        void runUpdates([name])
      }, [runUpdates, runSelfUpdate])

      const startScan = useCallback(() => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        if (scanState === 'loading' || scanState === 'scanning') return
        void scanAll(true)
      }, [scanAll, scanState])

      const restartSet = useMemo(() => new Set(restartNames), [restartNames])
      const counts = useMemo(() => {
        const result = { all: rows.length, update: 0, latest: 0, other: 0 }
        for (const row of rows) {
          if (row.status === 'update') result.update += 1
          else if (row.status === 'latest' || row.status === 'updated' || row.status === 'restart') result.latest += 1
          else if (row.status === 'blocked' || row.status === 'skipped' || row.status === 'error') result.other += 1
        }
        return result
      }, [rows])

      const visibleRows = useMemo(() => {
        const keyword = query.trim().toLowerCase()
        const filtered = rows.filter((row) => {
          if (tab === 'update' && row.status !== 'update') return false
          if (tab === 'latest' && !(row.status === 'latest' || row.status === 'updated' || row.status === 'restart')) return false
          if (tab === 'other' && !(row.status === 'blocked' || row.status === 'skipped' || row.status === 'error')) return false
          if (!keyword) return true
          const haystack = [displayNameOf(row), row.name, row.description, row.version, row.target || '', row.status].join(' ').toLowerCase()
          return haystack.includes(keyword)
        })
        return filtered.slice().sort((a, b) => {
          const diff = rowRank(a) - rowRank(b)
          if (diff !== 0) return diff
          return a.name.localeCompare(b.name)
        })
      }, [rows, tab, query])

      const busy = running || toggling || removing || scanState === 'loading' || scanState === 'scanning'
      const checking = scanState === 'loading' || scanState === 'scanning'
      const progressRow = progress ? rows.find((row) => row.name === progress.currentName) : null
      const progressName = progressRow ? displayNameOf(progressRow) : (progress && progress.currentName) || ''
      const progressPercent = progress && progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0
      const runSummary = summarizeRun(lastRun, t)
      const toggleSummary = summarizeToggleRun(lastToggleRun, t)
      const removeSummary = summarizeRemoveRun(lastRemoveRun, t)
      const restartCount = restartNames.length
      const selectedRows = rows.filter((row) => selected.has(row.name) && row.name !== PACKAGE)
      const selectedUpdateRows = selectedRows.filter((row) => row.status === 'update' && row.target && row.phase !== 'updating' && row.phase !== 'removing' && !row.switchPhase)
      const selectedEnableRows = selectedRows.filter((row) => row.enabled === false && row.phase !== 'updating' && row.phase !== 'removing' && !row.switchPhase)
      const selectedDisableRows = selectedRows.filter((row) => row.enabled === true && row.phase !== 'updating' && row.phase !== 'removing' && !row.switchPhase)
      const selectedUninstallRows = selectedRows.filter((row) => canUninstallRow(row, PACKAGE) && row.phase !== 'updating' && row.phase !== 'removing' && !row.switchPhase)
      const batchUpdatable = rows.filter((row) => row.name !== PACKAGE && row.status === 'update' && row.target && row.phase !== 'updating')
      const batchUpdateCount = batchUpdatable.length
      const selectableVisibleRows = visibleRows.filter((row) => row.name !== PACKAGE && row.phase !== 'updating' && row.phase !== 'removing' && row.phase !== 'removed' && !row.switchPhase)
      const allVisibleSelected = selectableVisibleRows.length > 0 && selectableVisibleRows.every((row) => selected.has(row.name))
      const selectedCount = selectedRows.length
      const selectedUninstallCount = selectedUninstallRows.length
      const removeTargets = removePlan
        ? removePlan.map((name) => rows.find((row) => row.name === name)).filter(Boolean)
        : []
      const toggleProgressRow = toggleProgress ? rows.find((row) => row.name === toggleProgress.currentName) : null
      const toggleProgressName = toggleProgressRow ? displayNameOf(toggleProgressRow) : (toggleProgress && toggleProgress.currentName) || ''
      const toggleProgressPercent = toggleProgress && toggleProgress.total > 0 ? Math.min(100, Math.round((toggleProgress.done / toggleProgress.total) * 100)) : 0
      const toggleAction = toggleProgress ? t(toggleProgress.enabled ? 'toggleEnableWord' : 'toggleDisableWord') : ''
      const removeProgressRow = removeProgress ? rows.find((row) => row.name === removeProgress.currentName) : null
      const removeProgressName = removeProgressRow ? displayNameOf(removeProgressRow) : (removeProgress && removeProgress.currentName) || ''
      const removeProgressPercent = removeProgress && removeProgress.total > 0 ? Math.min(100, Math.round((removeProgress.done / removeProgress.total) * 100)) : 0

      const selectFive = useCallback(() => {
        if (runningRef.current || togglingRef.current || removingRef.current) return
        setSelected((previous) => {
          const next = new Set(previous)
          for (const name of pickFirstSelectableRows(selectableVisibleRows, 5, PACKAGE, previous)) next.add(name)
          return next
        })
      }, [selectableVisibleRows])

      let primaryLabel = t('primaryUpdate', { count: batchUpdateCount })
      let primaryDisabled = false
      let primaryAction = updateAll
      if (running) {
        primaryLabel = t('primaryRunning', { current: progress ? Math.min(progress.done + 1, progress.total) : 1, total: progress ? progress.total : 1 })
        primaryDisabled = true
      } else if (toggling) {
        primaryLabel = t('primaryUpdate', { count: batchUpdateCount })
        primaryDisabled = true
      } else if (removing) {
        primaryLabel = t('primaryRemoving', { current: removeProgress ? Math.min(removeProgress.done + 1, removeProgress.total) : 1, total: removeProgress ? removeProgress.total : 1 })
        primaryDisabled = true
      } else if (checking) {
        primaryLabel = t('primaryChecking')
        primaryDisabled = true
      } else if (scanState === 'error') {
        primaryLabel = t('primaryRetryLoad')
        primaryAction = startScan
      } else if (counts.update === 0) {
        primaryLabel = rows.length > 0 ? t('primaryLatest') : t('primaryNoUpdates')
        primaryDisabled = true
      } else if (batchUpdateCount === 0) {
        primaryLabel = t('primarySelfOnly')
        primaryDisabled = true
      }

      let emptyNode = null
      if (visibleRows.length === 0) {
        let icon = 'search'
        let title = t('emptySearchTitle')
        let sub = t('emptySearchSub')
        if (rows.length === 0) {
          icon = 'box'
          title = t('emptyAllTitle')
          sub = t('emptyAllSub')
        } else if (checking && tab !== 'all') {
          icon = 'refresh'
          title = t('checkingTitle')
          sub = t('checkingSub')
        } else if (!query.trim()) {
          if (tab === 'update') { icon = 'checkCircle'; title = t('emptyUpdateTitle'); sub = t('emptyUpdateSub') }
          else if (tab === 'latest') { icon = 'sparkles'; title = t('emptyLatestTitle'); sub = t('emptyLatestSub') }
          else if (tab === 'other') { icon = 'checkCircle'; title = t('emptyOtherTitle'); sub = t('emptyOtherSub') }
        }
        const canClear = rows.length > 0 && (query.trim() !== '' || (tab !== 'all' && !(checking && tab !== 'all')))
        emptyNode = h('div', { className: 'ocu-empty' },
          h('div', { className: 'ocu-empty-icon' }, h(Glyph, { name: icon, size: 25 })),
          h('h3', null, title),
          h('p', null, sub),
          canClear ? h('button', {
            type: 'button', className: 'ocu-btn small',
            onClick: () => { setTab('all'); setQuery('') },
          }, t('clearFilters')) : null,
        )
      }

      const tabs = [
        { id: 'all', label: t('tabAll'), count: counts.all },
        { id: 'update', label: t('tabUpdate'), count: counts.update },
        { id: 'latest', label: t('tabLatest'), count: counts.latest },
        { id: 'other', label: t('tabOther'), count: counts.other },
      ]

      return h('div', { className: 'ocu-root' },
        h('style', null, CSS),
        h('div', { className: 'ocu-shell' },
          h('header', { className: 'ocu-hero' },
            h('div', { className: 'ocu-title' },
              h('div', { className: 'ocu-logo' }, h(LogoMark, { size: 30 })),
              h('div', { style: { minWidth: 0 } },
                h('div', { className: 'ocu-eyebrow' }, t('eyebrow')),
                h('h1', null, t('heroTitle')),
                h('p', null, t('heroSubtitle')),
              ),
            ),
            h('div', { className: 'ocu-actions' },
              h('button', {
                type: 'button',
                role: 'switch',
                'aria-checked': autoSelf,
                className: 'ocu-auto' + (autoSelf ? ' on' : ''),
                disabled: running || toggling || removing,
                onClick: toggleAutoSelf,
                title: t('autoBannerSub'),
                'aria-label': t('autoUpdate') + ': ' + (autoSelf ? t('autoOn') : t('autoOff')),
              },
              h('span', { className: 'ocu-auto-track', 'aria-hidden': 'true' }, h('span', { className: 'ocu-auto-thumb' })),
              h('span', { className: 'ocu-auto-copy' },
                h('strong', null, t('autoUpdate')),
                h('small', null, autoSelf ? t('autoOn') : t('autoOff'), ' · ', t('autoUpdateScope')),
              )),
              h('button', {
                type: 'button',
                className: 'ocu-btn',
                disabled: busy,
                onClick: startScan,
                'aria-label': t('refresh'),
              }, h(Glyph, { name: 'refresh', size: 15, strokeWidth: 2 }), t('refresh')),
              h('button', {
                type: 'button',
                className: 'ocu-btn primary',
                disabled: primaryDisabled,
                onClick: primaryAction,
                'aria-label': primaryLabel,
              }, running || removing ? h('span', { className: 'ocu-spinner' }) : h(Glyph, { name: 'download', size: 15, strokeWidth: 2 }),
              primaryLabel),
            ),
          ),

          autoSelf ? h('div', { className: 'ocu-banner info ocu-auto-banner', role: 'note' },
            h('span', { className: 'ocu-banner-icon' }, h(Glyph, { name: 'refresh', size: 16 })),
            h('div', null,
              h('strong', null, t('autoBannerTitle')),
              h('p', null, t('autoBannerSub')),
            ),
          ) : null,

          restartCount > 0 ? h('div', { className: 'ocu-banner warn', role: 'status' },
            h('span', { className: 'ocu-banner-icon' }, h(Glyph, { name: 'alert', size: 16 })),
            h('div', null,
              h('strong', null, t('restartBannerTitle', { count: restartCount })),
              h('p', null, t('restartBannerSub')),
            ),
          ) : null,

          running && progress ? h('div', { className: 'ocu-progress', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'ocu-wait', role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' },
              h('span', { className: 'ocu-wait-icon' }, h(Glyph, { name: 'alert', size: 18 })),
              h('div', { className: 'ocu-wait-copy' },
                h('strong', null, t('waitTitle')),
                h('p', null, t('waitSub')),
              ),
            ),
            h('div', { className: 'ocu-progress-head' },
              h('div', { className: 'ocu-progress-title' },
                h('span', { className: 'ocu-spinner' }),
                t('progressTitle', { name: progressName || t('heroTitle') }),
                h('span', null, t('progressCount', { current: Math.min(progress.done + 1, progress.total), total: progress.total })),
              ),
              h('div', { className: 'ocu-progress-actions' },
                h('button', {
                  type: 'button', className: 'ocu-btn small', disabled: stopRequested || Boolean(progress.aborted), onClick: requestStop,
                }, stopRequested ? t('stopping') : t('stopQueue')),
                h('button', {
                  type: 'button', className: 'ocu-btn small danger', disabled: aborted, onClick: requestForceAbort,
                }, aborted ? t('forceAborting') : t('forceAbort')),
              ),
            ),
            h('div', { className: 'ocu-progress-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': progress.total, 'aria-valuenow': progress.done },
              h('div', { className: 'ocu-progress-fill', style: { width: progressPercent + '%' } }),
            ),
            h('div', { className: (progress.aborted ? 'ocu-progress-note stop' : stopRequested ? 'ocu-progress-note stop' : 'ocu-progress-note') },
              progress.aborted ? t('progressForceNote') : stopRequested ? t('progressStopNote') : (progressRow ? t(progressRow.updateKind === 'git-reinstall' ? 'progressSubGit' : 'progressSub', { from: progress.currentVersion, to: progress.target }) : t('progressWaitNote')),
            ),
          ) : null,

          toggling && toggleProgress ? h('div', { className: 'ocu-progress ocu-toggle-progress', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'ocu-progress-head' },
              h('div', { className: 'ocu-progress-title' },
                h('span', { className: 'ocu-spinner' }),
                t('toggleProgressTitle', { action: toggleAction, name: toggleProgressName || t('heroTitle') }),
                h('span', null, t('toggleProgressCount', { current: Math.min(toggleProgress.done + 1, toggleProgress.total), total: toggleProgress.total })),
              ),
              h('button', {
                type: 'button', className: 'ocu-btn small danger', disabled: aborted, onClick: requestForceAbort,
              }, aborted ? t('forceAborting') : t('forceAbort')),
            ),
            h('div', { className: 'ocu-progress-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': toggleProgress.total, 'aria-valuenow': toggleProgress.done },
              h('div', { className: 'ocu-progress-fill', style: { width: toggleProgressPercent + '%' } }),
            ),
            h('div', { className: toggleProgress.aborted ? 'ocu-progress-note stop' : 'ocu-progress-note' }, toggleProgress.aborted ? t('progressForceNote') : t('toggleProgressWaitSub', { action: toggleAction })),
          ) : null,

          removing && removeProgress ? h('div', { className: 'ocu-progress ocu-remove-progress', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'ocu-wait', role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' },
              h('span', { className: 'ocu-wait-icon' }, h(Glyph, { name: 'alert', size: 18 })),
              h('div', { className: 'ocu-wait-copy' },
                h('strong', null, t('removeWaitTitle')),
                h('p', null, t('removeWaitSub')),
              ),
            ),
            h('div', { className: 'ocu-progress-head' },
              h('div', { className: 'ocu-progress-title' },
                h('span', { className: 'ocu-spinner' }),
                t('removeProgressTitle', { name: removeProgressName || t('heroTitle') }),
                h('span', null, t('progressCount', { current: Math.min(removeProgress.done + 1, removeProgress.total), total: removeProgress.total })),
              ),
              h('button', {
                type: 'button', className: 'ocu-btn small danger', disabled: aborted, onClick: requestForceAbort,
              }, aborted ? t('forceAborting') : t('forceAbort')),
            ),
            h('div', { className: 'ocu-progress-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': removeProgress.total, 'aria-valuenow': removeProgress.done },
              h('div', { className: 'ocu-progress-fill', style: { width: removeProgressPercent + '%' } }),
            ),
            h('div', { className: removeProgress.aborted ? 'ocu-progress-note stop' : 'ocu-progress-note' }, removeProgress.aborted ? t('progressForceNote') : t('removeProgressWaitSub')),
          ) : null,

          !running && !toggling && !removing && runSummary ? h('div', { className: 'ocu-banner ' + runSummary.tone, role: 'status', 'aria-live': 'polite' },
            h('span', { className: 'ocu-banner-icon' }, h(Glyph, { name: runSummary.tone === 'ok' ? 'checkCircle' : 'alert', size: 16 })),
            h('div', null, h('strong', null, runSummary.text)),
          ) : null,

          !running && !toggling && !removing && toggleSummary ? h('div', { className: 'ocu-banner ' + toggleSummary.tone, role: 'status', 'aria-live': 'polite' },
            h('span', { className: 'ocu-banner-icon' }, h(Glyph, { name: toggleSummary.tone === 'ok' ? 'checkCircle' : 'alert', size: 16 })),
            h('div', null, h('strong', null, toggleSummary.text)),
          ) : null,

          !running && !toggling && !removing && removeSummary ? h('div', { className: 'ocu-banner ' + removeSummary.tone, role: 'status', 'aria-live': 'polite' },
            h('span', { className: 'ocu-banner-icon' }, h(Glyph, { name: removeSummary.tone === 'ok' ? 'checkCircle' : 'alert', size: 16 })),
            h('div', null, h('strong', null, removeSummary.text)),
          ) : null,

          h('section', { className: 'ocu-stats', 'aria-label': t('statInstalled') },
            h(StatCard, { tone: 'blue', icon: 'box', label: t('statInstalled'), value: scanState === 'loading' && rows.length === 0 ? '—' : rows.length, sub: t('statInstalledSub') }),
            h(StatCard, { tone: 'blue', icon: 'sparkles', label: t('statAvailable'), value: checking && counts.update === 0 ? '—' : counts.update, sub: checking ? t('statScanning') : counts.update > 0 ? t('statAvailableSubHas') : t('statAvailableSubNone') }),
            h(StatCard, { tone: 'green', icon: 'checkCircle', label: t('statLatest'), value: checking && counts.latest === 0 ? '—' : counts.latest, sub: t('statLatestSub') }),
            h(StatCard, { tone: 'gray', icon: 'layers', label: t('statOther'), value: checking && counts.other === 0 ? '—' : counts.other, sub: t('statOtherSub') }),
          ),

          h('section', { className: 'ocu-panel', 'aria-busy': busy ? 'true' : 'false' },
            h('div', { className: 'ocu-toolbar' },
              h('div', { className: 'ocu-tabs', role: 'tablist', 'aria-label': t('heroTitle') },
                tabs.map((item) => h('button', {
                  key: item.id,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': tab === item.id ? 'true' : 'false',
                  className: 'ocu-tab' + (tab === item.id ? ' active' : ''),
                  onClick: () => setTab(item.id),
                }, item.label, h('span', { className: 'ocu-tab-count' }, item.count))),
              ),
              h('div', { className: 'ocu-toolbar-right' },
                h('label', { className: 'ocu-search' },
                  h(Glyph, { name: 'search', size: 15 }),
                  h('input', {
                    type: 'search',
                    value: query,
                    placeholder: t('searchPlaceholder'),
                    'aria-label': t('searchAria'),
                    onChange: (event) => setQuery(event.target.value),
                  }),
                ),
                h('button', {
                  type: 'button',
                  className: 'ocu-btn small ocu-batch-toggle' + (batchMode ? ' primary' : ''),
                  disabled: busy,
                  'aria-pressed': batchMode ? 'true' : 'false',
                  title: batchMode ? t('batchExit') : t('batchSettingsHint'),
                  onClick: toggleBatchMode,
                }, h(Glyph, { name: batchMode ? 'check' : 'settings', size: 14 }), batchMode ? t('batchExit') : t('batchSettings')),
              ),
            ),
            rows.length > 0 && batchMode ? h('div', { className: 'ocu-batch', role: 'group', 'aria-label': t('selectedCount', { count: selectedCount }) },
              h('div', { className: 'ocu-batch-left' },
                h('label', { className: 'ocu-check-label' },
                  h('input', {
                    type: 'checkbox',
                    className: 'ocu-check',
                    checked: allVisibleSelected,
                    disabled: busy || selectableVisibleRows.length === 0,
                    onChange: () => {
                      setSelected((previous) => {
                        const next = new Set(previous)
                        if (allVisibleSelected) {
                          for (const row of selectableVisibleRows) next.delete(row.name)
                        } else {
                          for (const row of selectableVisibleRows) next.add(row.name)
                        }
                        return next
                      })
                    },
                    'aria-label': t('selectAll'),
                  }),
                  h('span', null, t('selectAll')),
                ),
                h('span', { className: 'ocu-batch-count' }, t('selectedCount', { count: selectedCount })),
                h('button', {
                  type: 'button',
                  className: 'ocu-btn soft small ocu-select-five',
                  disabled: busy || selectableVisibleRows.length === 0,
                  title: t('selectFirstFiveHint'),
                  onClick: selectFive,
                }, h(Glyph, { name: 'check', size: 14 }), selectedCount > 0 ? t('selectFirstFiveMore') : t('selectFirstFive')),
                selectedCount > 0 ? h('button', {
                  type: 'button',
                  className: 'ocu-link-btn',
                  disabled: busy,
                  onClick: () => setSelected(new Set()),
                }, t('clearSelection')) : null,
              ),
              h('div', { className: 'ocu-batch-actions' },
                h('button', {
                  type: 'button',
                  className: 'ocu-btn soft small',
                  disabled: busy || selectedUpdateRows.length === 0,
                  onClick: () => { void runUpdates(selectedUpdateRows.map((row) => row.name)) },
                }, h(Glyph, { name: 'download', size: 14 }), t('bulkUpdate', { count: selectedUpdateRows.length })),
                h('button', {
                  type: 'button',
                  className: 'ocu-btn small',
                  disabled: busy || selectedEnableRows.length === 0,
                  onClick: () => { void runToggles(selectedEnableRows.map((row) => row.name), true) },
                }, t('bulkEnable', { count: selectedEnableRows.length })),
                h('button', {
                  type: 'button',
                  className: 'ocu-btn small',
                  disabled: busy || selectedDisableRows.length === 0,
                  onClick: () => { void runToggles(selectedDisableRows.map((row) => row.name), false) },
                }, t('bulkDisable', { count: selectedDisableRows.length })),
                h('button', {
                  type: 'button',
                  className: 'ocu-btn danger small',
                  disabled: busy || selectedUninstallCount === 0,
                  title: t('bulkUninstallHint'),
                  onClick: () => {
                    if (selectedUninstallRows.length === 0) return
                    setRemovePlan(selectedUninstallRows.map((row) => row.name))
                  },
                }, h(Glyph, { name: 'trash', size: 14 }), t('bulkUninstall', { count: selectedUninstallCount })),
              ),
            ) : null,
            scanState === 'loading' && rows.length === 0
              ? h(SkeletonList, { label: t('loadingBundles') })
              : scanState === 'error'
                ? h('div', { className: 'ocu-empty', role: 'alert' },
                    h('div', { className: 'ocu-empty-icon', style: { color: 'var(--ocu-red)', background: 'color-mix(in srgb, var(--ocu-red) 10%, transparent)' } }, h(Glyph, { name: 'alert', size: 25 })),
                    h('h3', null, t('loadErrorTitle')),
                    h('p', null, t('loadErrorSub')),
                    h('button', { type: 'button', className: 'ocu-btn small', onClick: startScan }, h(Glyph, { name: 'refresh', size: 14 }), t('refresh')),
                  )
                : visibleRows.length === 0
                  ? emptyNode
                  : h('div', { className: 'ocu-list' },
                      visibleRows.map((row) => h(PluginRow, {
                        key: row.name,
                        row,
                        t,
                        busy,
                        restartSet,
                        onUpdate: updateOneClick,
                        onCheck: recheckOne,
                        selected: selected.has(row.name),
                        onSelect: setRowSelected,
                        onToggleEnabled: toggleOneClick,
                        batchMode,
                      })),
                    ),
          ),

          h('footer', { className: 'ocu-foot' },
            h('span', null, formatChecked(checkedAt, t) + ' · ' + t('footerInstalled', { count: rows.length })),
            h('span', null, t('footerPrivacy')),
          ),
        ),
        removePlan && removeTargets.length > 0 ? h('div', { className: 'ocu-modal-backdrop', role: 'presentation' },
          h('div', { className: 'ocu-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ocu-remove-confirm-title' },
            h('div', { className: 'ocu-modal-head' },
              h('div', { className: 'ocu-modal-icon' }, h(Glyph, { name: 'trash', size: 22 })),
              h('div', null,
                h('h2', { id: 'ocu-remove-confirm-title' }, t('removeConfirmTitle', { count: removeTargets.length })),
                h('p', null, t('removeConfirmSub')),
              ),
            ),
            h('ul', { className: 'ocu-modal-list', 'aria-label': t('removeListAria') },
              removeTargets.map((row) => h('li', { key: row.name },
                h('span', { className: 'ocu-modal-name' },
                  h('strong', null, displayNameOf(row)),
                  row.name !== displayNameOf(row) ? h('span', { className: 'ocu-pkg' }, row.name) : null,
                ),
                h('span', { className: 'ocu-modal-ver' }, 'v' + row.version),
              )),
            ),
            h('div', { className: 'ocu-modal-warn' },
              h(Glyph, { name: 'alert', size: 16 }),
              h('span', null, t('removeConfirmWarn')),
            ),
            h('div', { className: 'ocu-modal-actions' },
              h('button', { type: 'button', className: 'ocu-btn', onClick: () => setRemovePlan(null) }, t('removeCancel')),
              h('button', {
                type: 'button',
                className: 'ocu-btn danger',
                disabled: busy,
                onClick: () => {
                  const names = removeTargets.map((row) => row.name)
                  setRemovePlan(null)
                  if (names.length > 0) void runRemoves(names)
                },
              }, h(Glyph, { name: 'trash', size: 14 }), t('removeConfirmAction', { count: removeTargets.length })),
            ),
          ),
        ) : null,
      )
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.pluginManager'],
      apply(ctx) {
        let t = makeT('zh')
        try {
          if (ctx.locale && typeof ctx.locale.register === 'function') {
            const register = () => ctx.locale.register(NS, STRINGS)
            if (typeof ctx.effect === 'function') ctx.effect(register, 'plugin-oneclick-update: locale')
            else register()
          }
          if (ctx.locale && typeof ctx.locale.bind === 'function') t = ctx.locale.bind(NS)
        } catch {
          t = makeT('zh')
        }

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: NS,
          order: 41,
          label: () => t('nav'),
          locale: NS,
        }, SidebarGlyph))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: NS,
          locale: NS,
        }, (props) => {
          const translate = props && typeof props.t === 'function' ? props.t : t
          const manager = ctx.remote && ctx.remote.pluginManager
          return h(Boundary, { t: translate }, h(Page, { manager, t: translate }))
        }))
      },
      internals: {
        NS,
        STRINGS,
        makeT,
        parseVersion,
        compareVersions,
        parseHostedGitSource,
        parseGitHubSource,
        gitPinnedSpec,
        githubPinnedSpec,
        gitCommitsApiUrl,
        githubCommitsApiUrl,
        gitPackageRawUrl,
        githubPackageRawUrl,
        extractCommitShas,
        classifySource,
        checkGitUpdate,
        checkGitHubUpdate,
        findGitRollbackSpec,
        findGitHubRollbackSpec,
        skippedVerdictForSource,
        checkErrorPatch,
        evaluateListing,
        verdictToRowPatch,
        unwrapRemote,
        parseUpdatePayload,
        parseEnablePayload,
        parseRemovePayload,
        pickFirstSelectableRows,
        canUninstallRow,
        AUTO_UPDATE_KEY,
        pickSelfAutoCandidate,
        createAbortGuard,
        readAutoPreference,
        writeAutoPreference,
        extractEntries,
        mapBundleToRow,
        normalizeError,
        errorCodeOf,
        describeError,
        noticeFor,
        rowStatusMeta,
        summarizeRun,
        summarizeToggleRun,
        summarizeRemoveRun,
        formatChecked,
        displayNameOf,
        prettyName,
        rowRank,
        restoreSucceeded,
      },
    }
  },
})
