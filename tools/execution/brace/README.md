# v299 · 触光与蓄势

从仓库根目录运行。见[作画判断](../../../docs/40-lord-brace.md)与[本地审片](../../../design/GPT-execution-brace.html)。以下步骤不联网，也不调用任何生成模型。需 Node、ImageMagick 7 和已有本地媒体。仅提取参考时需要 FFmpeg，若没有 study.cjs 中的本机路径可设置环境变量 `FFMPEG`。

```powershell
node tools/execution/brace/study.cjs
node tools/execution/brace/guides.cjs
node tools/execution/brace/plates.cjs
node tools/execution/brace/check.cjs
```

- `study.cjs` 用 FFmpeg 解码 v291、v296、v297、v298 的本地原片，按帧号取 PNG 或按行做 JPG 选帧表。已有选帧会跳过。输出在 `assets/character/execution/dawn/v299/study/`。
- [prompts](prompts/) 每个 JSON 对应一次内置 GPT Image 调用，`images` 为输入顺序，`prompt` 为实发文本，`output` 是原样保存的 PNG。使用非透明绿底，工具未给出可复用种子。重建使用已有 `v299/raw/`，提示词不能保证再生成相同像素。
- 若重新画，先按 F092a → b、c → d、e 的依赖取参考。先有 A，再运行 `guides.cjs`，提取 A 左手以及 v293 的触光脸、入场伸臂。F092palm 的第二张参考沿用 v293 的 refhand。F021a、b、c 可分别绘制，再按 d、e、f 顺序。所有旧版素材只读。重新实验请另建版本。
- `plates.cjs` 将局部手稿按 384 × 216 还原到 A 的原取景，沿腕斜接。继承 seven 的局部边缘估计与反混色，再处理 C、D 暗绿缝隙。保留 Alpha 后统一套到 1664 × 936，相同透明版再铺纯绿。重新输出本版 `plates/`、`green/`、`reference/` 和三张 JPG。重建时还需 v297/timing.json。脚本不写旧目录。
- `reference/alpha` 和 `reference/green` 各八张，用户选定 F021a 平伸、F092c 掠肩侧影，另六张复制 v293，文件名无候选字母。只放静帧，时间从索引读取。页面的预览选项不写回目录。已有全部候选时可用 `node tools/execution/brace/plates.cjs --select-only` 只更新参考包、索引和八图联页。
- `check.cjs` 验证 PNG 规格、透明区对应的绿底像素、逐字节沿用关系、提示词依赖与 SHA-256。首次归档用 `check.cjs record`，只允许新建清单。复核直接用上面的末行。媒体仍由原有忽略规则管理，需要在本机保留 raw 和老版本。

审片页可直接双击，或在地址末尾使用 `#F021`、`#arm`、`#F092`、`#bridge`、`#motion`。原片选帧只供目测。没有补帧或时间插值。
