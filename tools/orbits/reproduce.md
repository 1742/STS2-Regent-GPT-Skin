# 人物定稿重建与隔离验证

[定稿目录](README.md) · [资产恢复](../../docs/development/assets.md)

在仓库根目录使用 PowerShell 7、Node、.NET 10 SDK 与 Python。保留 `.godot/rig-analysis/node_modules`。高清导出使用 Pillow、imageio-ffmpeg 和微软雅黑字体。

## 重建

1. `python tools/inventory/check.py --list` 检查清单路径。`node tools/orbits/current.mjs --check` 从人物原画、骨架和制作脚本重新生成双套拆件、Spine 与出牌数据，逐文件比对定稿。压缩素材按解压后的内容比对。
2. `node tools/orbits/current.mjs` 仅输出到 `build/`。确认美术选版后，`node tools/orbits/current.mjs --save` 才会覆盖两套定稿。
3. `python tools/orbits/preview.py` 重建十种动作。单项可用 `python tools/orbits/preview.py idle hurt attack skill`。展示视频为 1440 × 864，左 Lord、右 Astra C。房间、实机片段与发布版对照单独保存，重绘角色不覆盖这些影片。
4. `node tools/orbits/check-page.cjs` 用 Chrome 检查双套动作、发布版对照及视频解码。依赖 `.godot/character-check/node_modules/playwright-core`。直接打开展示页无需这些工具。

## 隔离验证

旧版对照与动作试演仍使用 `build/grip-live/game` 隔离副本、离线档 40004、Godot 4.5.1 Mono、RitsuLib 与 0.2.67 普通包。`./tools/orbits/flat.ps1` 构建 Astra C，`./tools/orbits/flat.ps1 -Lord` 构建 Lord。测试 DLL、PCK、逐帧录制均位于 build，不能发布。

- `./tools/orbits/record.ps1 -Id 69 -Round 27 -Skill -Flat` 检查受击、技能取消、手动与自动拨轮、攻击衔接。用 `-Lord` 替换 `-Flat` 测 Lord。
- 将 `-Skill` 换成 `-Multi` 检查辐射、星尘、天际钻头和天穹之力。每张牌只触发一次攻击动作，逐段核对接触与伤害。
- 在单独的录制进程设置 `GPT_WHEEL_CHAIN=1`，使用 `-Skill` 检查连续手动和自动各三张崇拜。每组三张获得 6 星，最后一次拨轮后回待机。`motions.csv` 中相邻 skill 的帧号重新从头计数也表示新一次拨轮。`GPT_ORBIT_NO_FX=1` 仅关闭该场战斗特效。
