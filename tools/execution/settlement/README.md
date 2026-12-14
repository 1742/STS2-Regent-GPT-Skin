# Astra 结算交互预览 v003

双击 [v003 启动器](../../../design/GPT-execution-settlement-v003.cmd) 打开独立 Godot 预览，或看 [17 秒掌心循环](../../../assets/character/execution/settlement/v003/demo.mp4)。B 在同一播放进度切换 v003 和 v002。悬停放大、移开复位，P 或右键在掌心和右下角之间切换，滚轮或左右键换牌，R 重播，F 全屏，H 帮助。点击空白进入下一例。保留 [v002 启动器](../../../design/GPT-execution-settlement-v002.cmd)、[v001 启动器](../../../design/GPT-execution-settlement-v001.cmd) 和 [旧版操作演示](../../../assets/character/execution/settlement/v001/demo.mp4)。

用户希望两三轮眨一次眼。v003 复用 v002 的 86 帧，在每五轮中的第 2、4 轮保留原眨眼，其余轮次只在循环局部帧 8–21 叠加同片睁眼区，遮罩见 gaze.gd。发丝、流苏、闪卡仍按原时钟播放。17 秒实录在 F100、208、370 可见闭眼，间隔 4.5、6.75 秒。

用户认可掌心位置，指出循环时反复点头。v002 在 zephyr 绿幕底片抠像前按局部轨迹稳住头部，保留原眨眼、发丝和流苏。以循环第 0 帧为基准，1080p 画面第 14 帧下巴局部匹配的纵向偏移约从 15 px 降至 1 px。循环保持 54 帧、2.25 秒，每轮一次眨眼。实机沿用稳头底片和 v003 的间隔眨眼，原片未覆盖。

独立预览中的五张图取自本项目的高清卡图，结算数据由 preview.gd 的 CASES 示例提供。游戏内共用 panel.gd、gaze.gd 和 foil.gdshader，改由真实斩杀牌提供 Title 和 BigPortrait。[0.2.62 实测与统计口径](../../../docs/09-game.md#execution-062)。

## 素材与验证

从仓库根目录执行。新建素材时使用空的 assets/character/execution/settlement/v001 和 v002 输出目录。两版共用 v001 的闪卡纹理。已有 clean.mp4 可用 --frames-only 仅补建空的 frames 目录。

```powershell
node tools/execution/settlement/plates.mjs --hd --original
node tools/execution/settlement/plates.mjs --hd
node tools/execution/settlement/engrave.mjs
$engine = 'F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64_console.exe'
& $engine --path tools/execution/settlement --headless --script res://test.gd --quit-after 10
& $engine --path tools/execution/settlement --fixed-fps 24 --write-movie "$PWD/.godot/settlement.avi" --quit-after 408 -- --hold
```

- 人物沿用 eclipse/v015 的底片、调色和上栏，只在这次导出时关闭原有斜栏。对应 impact/v015/direct 的 F208 起，共 32 帧入场和 54 帧循环，24 fps。原片保持不变。
- 本机 Godot 4.5.1 播放本次 1080p Theora 测试片时有花屏和交接黑帧。此预览使用同一时钟索引 86 张独立 JPEG，缓存压缩帧，仅更新一张背景纹理。正式接入前仍需测试游戏内开销。
- engrave.mjs 生成固定的纸面与金属遮罩。foil.gdshader 实时处理卡片透视、厚度、插画视差、镀膜和高光。两种位置共用同一组素材。
- 已检查十轮眨眼时序、眼部局部合成、同帧对比、五张卡图、位置切换、翻牌、重播与继续，并在本机 OpenGL 窗口录制 408 帧。
