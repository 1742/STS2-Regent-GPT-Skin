# v293 七帧审片与本地参考

[七帧审片](../../../design/GPT-execution-seven.html) 可直接在浏览器打开。按 0 回总览，1–7 选画格，方向键逐张查看。点击图片可切原寸、两倍并拖动。总览下方试选三帧的其他组合，同步到分镜，刷新即恢复。分镜按原片时间硬切，支持原速和半速。文件名后加 `#story` 直达分镜，`#F079b` 直达越顶 B 稿。浅底、深底、三帧对照图及素材目录始终使用推荐组合。

## 位置与来源

- [reference/](../../../assets/character/execution/dawn/v293/reference/) 中 v002.png 和 acting.mp4 是设定图与 v291 无光视频的原样副本。green 和 alpha 各七张 1664 × 936 PNG，纯色底为 #14CC95。index.json 按 24 fps、零起始帧号列出来源和秒数，F128 在 5.333333 秒开始，片长 5.375 秒。
- [raw/](../../../assets/character/execution/dawn/v293/raw/) 留存内置 GPT Image 的六张整图、一次手部补画。F000 两张为 1254 × 1254 放大底稿，余下五张为 1672 × 941。按 [prompts/](prompts/) 中 images 的顺序给参考图。F000a 先于 F128a，F128b 先于 F000b 和 F128hand。工具未返回种子，靠原图重建。
- pose 是 v291 透明母版解除预乘后的三帧，study 中两张 5 × 5 图为旧片分解，PNG 为定位、局部参考与手部检查。F000 从 1920 × 1080 中取 960 × 960，起点 (416,76)。F128 取 1600 × 900，起点 (140,136)。F079 保留全景框。plates.cjs 沿用 v292 的局部绿底分离算法，在 layout 记录各稿的尺寸和套位。F128c 将 F128hand 缩回原来的 224 × 126 参考区，仅在手腕附近衔接。plates 内是套回镜头后的候选，绿底输出由透明稿合成。
- 仓库继续忽略生成图片和视频。备份需同时保存 v293 本地目录、原设、[v292](../folio/README.md) 与 [v291](../contour/README.md) 依赖。本轮基线为 66efe77。

## 重建与校验

在项目根目录运行 `node tools/execution/seven/check.cjs`，验证 55 项素材散列、帧次、尺寸、背景像素与副本一致性。依赖 Node.js、ImageMagick 7。重建需要 FFmpeg，仅解码已有素材，默认路径见 extract.cjs，支持 FFMPEG 环境变量。下列 PowerShell 会创建一份独立副本，避免覆盖旧稿。

```powershell
$ErrorActionPreference='Stop'
$env:SEVEN_OUT='.godot/lord/seven-test/'
if (Test-Path -LiteralPath $env:SEVEN_OUT){ throw 'exists' }
node tools/execution/seven/extract.cjs
if ($LASTEXITCODE){ throw 'extract' }
Copy-Item -Path 'assets/character/execution/dawn/v293/raw/*.png' -Destination ($env:SEVEN_OUT + 'raw/')
node tools/execution/seven/plates.cjs
if ($LASTEXITCODE){throw 'plates'}
node tools/execution/seven/assemble.cjs
if ($LASTEXITCODE){throw 'assemble'}
```

本机已从旧母版、既有四稿与 raw 独立复建，51 个文件逐字节相同。五张过程检查 JPG 不参与重建。脚本不调用任何生成服务。

## 后续七图实验 v294–298

[experiments/](experiments/) 归档本机 dawn 目录中三份 retime.py、v297/timing.json、v298/compare.py 与 v298/prompt.txt。各文件与本机原件比对后收录，视频与测试图仍在原目录。选版依据见 [横切节奏与 Mini 记录](../../../docs/39-lord-seven.md#v296)。脚本按自身所在位置读取相邻版本并写出同名视频。复剪时请在独立工作目录还原原有 vNNN 结构和所需的 v291、v293、v294、v298 输入，避免覆盖留存影片。
