#!/usr/bin/env bash
# 一次性设置“升级签名密钥”：生成密钥对，把公钥写进 tauri.conf.json，
# 把私钥和口令存进 GitHub 仓库的 Actions secrets，然后提交并推送公钥。
# 需要：Node.js（npx）、已登录的 GitHub CLI（gh auth login）、本仓库的本地检出。
# 私钥保存在 ~/.tauri/wuwei.key（口令在 wuwei.key.password），请另外备份：丢失后旧版本将无法再升级。
set -euo pipefail
cd "$(dirname "$0")/.."
repo=luckySpro/hr-test
key="$HOME/.tauri/wuwei.key"
mkdir -p "$HOME/.tauri"
if [ -f "$key" ]; then
  echo "已存在 ${key}，沿用这把密钥（不要重新生成，否则已发布的版本无法验证新包）。"
else
  pw=$(openssl rand -hex 24)
  printf '%s' "$pw" > "$key.password"; chmod 600 "$key.password"
  npx --yes @tauri-apps/cli@2 signer generate --ci -p "$pw" -w "$key"
fi
pw=$(cat "$key.password")
pub=$(cat "$key.pub")
python3 - "$pub" <<'PY'
import json,sys
p="src-tauri/tauri.conf.json"; c=json.load(open(p,encoding="utf-8"))
c["plugins"]["updater"]["pubkey"]=sys.argv[1]
open(p,"w",encoding="utf-8").write(json.dumps(c,ensure_ascii=False,indent=2)+"\n")
PY
gh secret set TAURI_SIGNING_PRIVATE_KEY --repo "$repo" < "$key"
gh secret set TAURI_SIGNING_PRIVATE_KEY_PASSWORD --repo "$repo" --body "$pw"
git add src-tauri/tauri.conf.json
git commit -m "chore: 写入升级签名公钥" || true
git push
echo "完成：公钥已写入并推送，私钥已存进 $repo 的 Actions secrets。"
