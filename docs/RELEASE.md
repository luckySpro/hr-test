# 发布与强制升级

## 第一次发布前：设置升级签名密钥（只做一次）

在自己电脑上，进入本仓库的本地检出，确认已安装 Node.js 和 GitHub CLI（并已 `gh auth login`），运行：

```sh
scripts/setup-updater-key.sh
```

脚本会：生成密钥对（私钥 `~/.tauri/wuwei.key`，口令 `~/.tauri/wuwei.key.password`）→ 把公钥写进 `src-tauri/tauri.conf.json` → 把私钥和口令存进仓库的 Actions secrets → 提交并推送公钥。

**请另外备份私钥和口令。** 丢失后，已经发出去的版本将无法验证新的升级包，只能让用户手动重装。不要重新生成密钥。

没有设置密钥时，发布照常出安装包，但这些安装包不会检查升级，事后也无法强制它们升级。

## 发版

1. 把 `src-tauri/tauri.conf.json` 与 `src-tauri/Cargo.toml` 的版本号改成新版本（例如 `0.1.1`），提交推送。
2. GitHub → Actions → Release → Run workflow：
   - `tag` 填 `v0.1.1`（必须与版本号一致）；
   - 需要所有旧版本必须升级时勾选 `force`；
   - `notes` 写更新说明，会显示在升级弹窗里。
3. 工作流在 macOS 与 Windows 上分别构建，全部成功后签名 `policy.json`，再公开 Release。

也可以直接推送 `v0.1.1` 标签触发（此时不强制，`minimum` 取 `src-tauri/update-policy.json`）。

## 升级如何工作

- 启动约 3 秒后、此后每 6 小时，客户端下载 `policy.json` 与签名（先 GitHub，后 gh-proxy 镜像），用内置公钥验签后才采信。
- 当前版本低于 `minimum`：弹出不可关闭的升级窗口（没有“以后再说”，Esc、点背景、答题快捷键都无效），只能“立即升级”或“前往下载页面”。
- 低于最新版但不低于 `minimum`：每个新版本提示一次，可以稍后再说。
- 网络失败本身绝不触发强制；已验证过的最低版本会缓存，断网或旧镜像无法降低它。
- 撤销强制：发布一个更高的版本，不要删除 Release。

测试时可设置环境变量 `WUWEI_UPDATE_BASE=/本地/目录` 指向放有 `latest.json`、`policy.json`、`policy.json.sig` 和安装包的文件夹。

## 签名现状

macOS 与 Windows 安装包目前都未做系统代码签名（没有 Apple Developer ID / Windows 证书），首次打开会有系统提示，见 README。
