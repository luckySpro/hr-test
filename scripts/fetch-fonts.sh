#!/usr/bin/env bash
# 把思源宋体（Noto Serif SC，SIL OFL 1.1）裁成界面实际用到的字，打包进安装包，离线也有同样的标题字体。
# 下载或裁剪失败时只给出警告：界面会退回系统自带的宋体，不影响使用。
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p ui/fonts
out=ui/fonts/NotoSerifSC-Bold.subset.woff2
tmp=$(mktemp -d)
url="https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf"
warn(){ echo "::warning::$1"; exit 0; }
python3 -m pip install --quiet fonttools brotli || warn "无法安装 fonttools，跳过字体内嵌"
curl -fsSL --retry 3 -o "$tmp/vf.ttf" "$url" || warn "字体下载失败，跳过字体内嵌"
# 界面文字 + 题库里出现的全部字符，再加常用标点与数字
cat ui/*.html ui/*.js > "$tmp/text.txt"
printf '%s' '0123456789%·—–…，。、：；！？“”‘’（）《》' >> "$tmp/text.txt"
python3 - "$tmp/vf.ttf" "$tmp/bold.ttf" <<'PY' || warn "字体实例化失败，跳过字体内嵌"
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
f=TTFont(sys.argv[1]); instantiateVariableFont(f,{"wght":700},inplace=True); f.save(sys.argv[2])
PY
python3 -m fontTools.subset "$tmp/bold.ttf" --text-file="$tmp/text.txt" --flavor=woff2 \
  --layout-features='*' --output-file="$out" || warn "字体裁剪失败，跳过字体内嵌"
echo "已生成 ${out}（$(wc -c < "${out}") 字节）"
