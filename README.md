# 五维 · 大五人格分段测试

离线运行的大五人格测试桌面客户端（macOS / Windows）。三套量表按长度分开，题目多也不会让人做不下去：

| 测试 | 量表 | 题数 | 用时 |
| --- | --- | --- | --- |
| 快测 | TIPI（Gosling 等 2003；中文 Lu 等 2020） | 10 | 约 1 分钟 |
| 标准版 | CBF-PI-B 中国大五人格问卷简式版（王孟成等 2011） | 40 | 约 5 分钟 |
| 深度版 | IPIP-NEO-120（Johnson 2014），按维度拆成 5 个 24 题单元 | 120 | 每单元约 3 分钟 |

- **一条路线做到底**：快测 → 标准版 → 深度版 5 个单元，共 7 小段。每段结束立刻看到这一段的结果，8 秒后自动进入下一段（点任意处可停下）。
- 一题一屏，点选或按数字键后自动跳题，← 返回上一题；进度条、剩余时间和阶段鼓励。
- 轻快的背景音乐与答题音效：五声音阶旋律由 Web Audio 实时合成，不含音频文件；侧栏喇叭按钮一键开关。
- 每次作答立即保存，随时“先存着，稍后继续”。
- 总览页的五维雷达图自动采用已完成的最精确版本；深度版还给出 30 个细分侧面。
- **综合解读**：按“稳定性 / 可塑性”两个高阶因子给出总体画像，对照适应型 / 过度控制型 / 控制不足型轮廓，挑出最有特点的维度组合，并列出可以发挥和可以留意的地方（依据见“关于与说明”）。
- 答案只存在本机，不联网上传；浅色 / 深色主题。
- 内置版本检查与强制升级（见 [docs/RELEASE.md](docs/RELEASE.md)）。

## 截图

| | |
| --- | --- |
| ![总览](docs/screenshots/home-light.png) 总览与全程路线 | ![答题](docs/screenshots/quiz-light.png) 答题 |
| ![段落完成](docs/screenshots/segment-done.png) 一段完成，自动进入下一段 | ![全部完成](docs/screenshots/final-light.png) 全部完成 |
| ![综合解读](docs/screenshots/summary-light.png) 综合解读 | ![深度版](docs/screenshots/deep-dark.png) 深色模式 |
| | ![窄窗口](docs/screenshots/quiz-narrow.png) 窄窗口 |

## 下载安装

在 [Releases](https://github.com/luckySpro/hr-test/releases/latest) 下载：

- **macOS**：`.dmg`（Apple 芯片与 Intel 通用）。安装包暂未经 Apple 签名，首次打开如提示“无法验证开发者”，到“系统设置 → 隐私与安全性”点“仍要打开”。
- **Windows**：`-setup.exe`。暂未做代码签名，若出现 SmartScreen 提示，点“更多信息 → 仍要运行”。

## 计分与使用边界

反向题按各量表规则换算；结果以量表分数区间的 40% / 60% 为界粗分“偏低 / 中等 / 偏高”，**不是常模百分位**。仅供自我了解，不作心理诊断、招聘或录用依据。CBF-PI-B 原文注明仅供研究使用，商业使用请联系原作者。

## 开发

```sh
# 需要 Rust stable 与 Node.js
npx @tauri-apps/cli@2 dev          # 开发运行（界面在 ui/，无需前端构建）
cargo test --manifest-path src-tauri/Cargo.toml
npx @tauri-apps/cli@2 build        # 本机生产包
```

界面是纯静态页面（`ui/index.html`、`ui/app.css`、`ui/app.js`），题库在 `ui/data.js`，由原始 Excel 题库导出。也可以直接用浏览器打开 `ui/index.html` 试用（此时没有升级功能）。

## 署名

M&J Group · 473276@qq.com。标题字体为思源宋体（Noto Serif SC，SIL Open Font License 1.1），在发布时裁剪内嵌。
