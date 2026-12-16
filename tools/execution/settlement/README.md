# Astra 结算交互

[结算启动器](../../../design/execution/astra/settlement.cmd) · [循环演示](../../../assets/execution/astra/v015/preview/demo.mp4) · [完整复剪](../../../docs/execution/astra-rebuild.md) · [回星](echo/README.md)

## 操作与素材

悬停放大卡面，移开复位。P 或右键在掌心和右下角之间切换，滚轮或左右键换牌，R 重播，F 全屏，H 帮助。点击空白进入下一例。B 在同一画格对比每轮眨眼和间隔眨眼。

稳头底片共 86 张 JPEG，前 32 格入场，后 54 格循环。每五轮第 2、4 轮保留眨眼，其余轮次在循环局部第 8–21 格叠加同片睁眼区，遮罩见 [gaze.gd](gaze.gd)。发丝、流苏和闪卡维持原时钟。检查五轮中眨眼间隔是否交替为 4.5 秒和 6.75 秒。

[preview.gd](preview.gd) 使用五张项目高清卡图和示例数值。游戏内共用 [panel.gd](panel.gd)、[gaze.gd](gaze.gd) 和 [foil.gdshader](foil.gdshader)，读取实际斩杀牌与战斗结果。纸面、镀膜和上栏由工具独立导出。

## 检查

在仓库根目录运行。检查十轮眨眼、眼区遮罩、切牌、位置、放大与继续，确认控制台显示 `OK: blink laps`。此测试不需要启动游戏。

```powershell
$engine = 'F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
& $engine --headless --path tools/execution/settlement --script res://test.gd --quit-after 10
```
