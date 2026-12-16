# v292 静态画稿复核

[审片页](../../../design/GPT-execution-folio.html) 可直接在本机打开。0 回总览，1–4 和方向键选画格。单格右栏选择候选，再回总览会保留组合。点画面可原寸、两倍和拖动查看，Esc 返回。可用文件名后缀 `#F048b` 直接进入指定候选。

## 本地素材

[目录](../../../assets/character/execution/dawn/v292/) 由项目的 Git 忽略规则保存在本机。单独备份时应连同 [v291](../contour/README.md) 母版、[原设](../../../design/character/v002.png)、[剑](../../../assets/vfx/sovereign/design/v002/shattered-star.png) 和本目录一起保存。

- `pose/` 为 v291/master/actor.mkv 选出的四张 1920 × 1080 直通透明图。按零起始编号，在解除预乘前比对 timing.json 的 sha256_rgba。
- `study/` 内 PNG 是彩色、灰度、头像、三视图和局部引导。JPG 是过程对照，含早期组合，送审以根目录的 overview、night、faces、sheet 四张 JPG 为准。
- [raw](../../../assets/character/execution/dawn/v292/raw/) 为 GPT Image 直接返回的 12 张整幅与 2 张局部稿，均保留完整 1672 × 941 绿底。每份 [JSON](prompts/) 记录输入图顺序、原提示词和输出路径。工具没有提供可设定的复现种子，重新生成会有变化，确定性复建从已保存原图开始。
- `plates/` 是 14 张透明候选。F070d 用 F070c 与 F070cross，F112c 用 F112b 与 F112hand。局部在原裁切位置放回，边界在布面或腕部过渡。以绿幕邻域估计抗锯齿边缘透明度，统一到 1664 × 936。没有给人物整体去线、调色或模糊。
- [keys](../../../assets/character/execution/dawn/v292/keys/) 为四张 16:9 统一纯色底图，底色 #14CC95。对应的透明稿依次为 F021c、F048d、F070d、F112c。

## 本机复核

在仓库根目录运行 `node tools/execution/folio/check.cjs`。校验 14 组生成记录、候选尺寸与 58 项 SHA-256。实际重画时按 JSON 中的依赖先后加载。可按 F048a/b → F021a/b → F048c → F070a → F112a/b → F070b → F048d → F021c → F070c 的顺序复盘。局部以 F112b、F070c 为底。输出另存新版本。

## 从原始生成图独立重建

需要 Node.js、ImageMagick 7 与 FFmpeg。extract 默认指向本机已有 FFmpeg 对应的可执行文件，其他环境用 FFMPEG 指定。仅做无损母版解码与静图处理。以下 PowerShell 命令限定在新目录，环境变量保留到当前终端关闭。

```powershell
$env:FOLIO_OUT = '.godot/lord/folio-test/'
if (Test-Path -LiteralPath $env:FOLIO_OUT) { throw '请选择空的新路径' }
node tools/execution/folio/extract.cjs
if ($LASTEXITCODE) { throw '提取失败' }
Copy-Item -Path 'assets/character/execution/dawn/v292/raw/*.png' -Destination ($env:FOLIO_OUT + 'raw/')
node tools/execution/folio/plates.cjs
if ($LASTEXITCODE) { throw '分离失败' }
node tools/execution/folio/assemble.cjs
```

本机独立重建后，14 张源图和 42 张派生图逐项核对。11 张引导图文件元数据不同，解码后像素相同，其余文件逐字节一致。旧版 aurora、retouch、contour 三份清单去重后 398 项散列均匹配。本轮沿用已提交的 v291 基线 2077f30，未改写旧版。
