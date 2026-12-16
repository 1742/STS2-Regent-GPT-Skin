# 执月遮幕的完整复剪与验证

[镜头与画风](astra.md) · [制作清单](../../tools/inventory/astra.json) · [一键复剪](../../tools/execution/astra/rebuild.py) · [结算预览](../../tools/execution/settlement/README.md) · [回星验收](../../tools/execution/settlement/echo/README.md)

## 从九段原片开始

在仓库根目录运行。准备好 [本机依赖与清单](../development/assets.md)，包括 Node.js、项目自带版本的 FFmpeg、Canvas、Spine 和带 NumPy、SciPy 的 Python。以下命令只在空的 `build/astra-recut` 中合成媒体，已存在时换一个目录名。使用当前保留的镜头不需要启动生成模型。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/execution/astra/rebuild.py astra-recut
if ($LASTEXITCODE) { throw '复剪未通过' }
```

复剪工具只复制原片、原画、场景、待机骨架、生成脚本和本地依赖。影片、静帧、命中片段、金属纹理、音轨和游戏媒体流全部由空目录重做。末尾自动比对，已有输出也能单独执行 `python -B tools/execution/astra/rebuild.py astra-recut --verify-only`。

所有材料在 [Astra v015](../../assets/execution/astra/v015/) 内。旧镜头编号保留在 `film/vNNN/keys` 与 `film/vNNN/raw`，用于追溯参考顺序、工作流与推理记录。定稿按以下依赖关系合成。

| 工序 | 输入与处理 | 产出和核对 |
| --- | --- | --- |
| 复原工作流 | [镜头表](../../tools/execution/astra/eclipse/shots/) 与 [关键姿势提示词](../../tools/execution/astra/eclipse/prompts/)。对九段逐一生成 API 配置并核对原记录 | 配置的种子、指引帧、原画及文件名应匹配。复剪只读现有无损输入 |
| 合成人物 | [原生 RGB](../../assets/execution/astra/v015/film/rgb/) 与 [高清修复](../../assets/execution/astra/v015/film/clean/) 各九段。按 [director.mjs](../../tools/execution/astra/eclipse/director.mjs) 调配，叠加 [开场人物](../../tools/execution/astra/eclipse/prologue.mjs)、星象仪、天幕与光照 | [人物母片](../../assets/execution/astra/v015/film/cut/astra.mp4) 284 帧，[取帧表](../../assets/execution/astra/v015/film/cut/timing.csv) 中遮日面积和牵幕坐标应与镜头吻合 |
| 共享命中段 | [版画原件](../../assets/execution/astra/v015/impact/art/) 与母片静帧，通过 [v012](../../tools/execution/astra/impact/v012.mjs) 重画 43 格，再按帧校验拼接 | [291 帧共享片](../../assets/execution/astra/v015/impact/return/astra.mp4)。游戏重画 F159–188 敌影时也依赖这套脚本 |
| 直切 | [v015](../../tools/execution/astra/impact/v015.mjs) 继承 F000–192，重画 12 帧后接三帧白场。比较 [曝光表](../../assets/execution/astra/v015/impact/direct/exposure.csv) 和 [拼接记录](../../assets/execution/astra/v015/impact/direct/splice.json) | [294 帧直切片](../../assets/execution/astra/v015/impact/direct/astra.mp4)。最终白场从 F205 开始 |
| 结算 | [稳头](../../tools/execution/astra/settlement/steady.mjs) 在抠像前校正眼睛和下巴位置。[版面](../../tools/execution/astra/settlement/engrave.mjs) 输出纸面和金属纹理 | [无字底片](../../assets/execution/astra/v015/settlement/clean.mp4) 与 86 张 JPEG。运行时控制眨眼、出牌结果与悬停 |
| 声音 | [chime.py](../../tools/execution/astra/settlement/echo/chime.py) 按 24 fps 事件表和固定种子 29017 合成 | [sky.wav](../../assets/execution/astra/v015/audio/sky.wav) 585,600 个立体声采样帧，[return.wav](../../assets/execution/astra/v015/audio/return.wav) 60,000 个。均为 48 kHz |
| 游戏导出 | [execution.mjs](../../tools/game/execution.mjs) 分别绘制开场的黑白底和命中的定位图 | `.godot/game-build/execution-media/astra.bin` 353 项，含 208 张前段图、27 张战场遮罩、30 张投影坐标图、86 张收尾图和两张纹理。两条 WAV 另行嵌入 |

## 判断能否替换定稿

0.2.67 的复剪标准为 129 个输出逐字节一致，四段影片的全部画格按顺序解码一致，游戏流与 [清单](../../tools/inventory/astra.json) 中的 `streamSHA256` 一致。更换素材后应复核剪辑边界和目标可读性。旧片段的哈希锁在 [splice.mjs](../../tools/execution/astra/impact/splice.mjs) 和 [render-inversion.mjs](../../tools/execution/astra/impact/render-inversion.mjs)，需要在确认新母片和剪切点后单独更新。随后按 [实机验收](review.md) 核对结算、声音、跳过和领奖。

**补拍镜头时**，先在独立副本核对 [render.py](../../tools/execution/astra/eclipse/render.py) 的 `--dry-run --dest` 输出，模型和 ComfyUI 配置另行准备。新推理用原日志对应的工作目录归档无损帧，[plates.py](../../tools/execution/astra/eclipse/plates.py) 的 `archive` 读取新日志对应的 PNG，`refine` 将无损帧修复至 1080p。现有 351 格原生 RGB 已随项目备份。重新推理存在环境差异，验收基线从无损帧开始。
