# Astra 回星 · 带声与退场试片 v001

[独立启动器](../../../../design/GPT-execution-echo-v001.cmd) · [带声全片](../../../../assets/character/execution/echo/v001/full.mp4) · [完整超时](../../../../assets/character/execution/echo/v001/auto.mp4) · [旧版淡出与新版退场](../../../../assets/character/execution/echo/v001/compare.mp4) · [三种退出](../../../../assets/character/execution/echo/v001/cases.mp4) · [九格图](../../../../assets/character/execution/echo/v001/exit.jpg)

**审片稿，未安装。** 全片有原版黑白闪切和白场。0.2.64 的游戏逻辑、资源包、安装目录与存档均未改动。独立预览保留 [v015 的反相直切白场](../../../../docs/28-astra-totality.md) 与 [v003 的掌心结算](../README.md)。开场至 F207 来自 impact/v015/direct/astra.mp4，含其示意敌人。F208 起复用 panel.gd、gaze.gd、foil.gdshader，载入稳头底片，F240 起 54 格一轮。七星+ 使用实录对应的 14 伤害、2 段、4 溢出和 1 回合。下面一层是 0.2.64 实测目录 run-20261214-201934 的 rewards.png 原图。奖励不能领取。

## 试用

双击启动器。鼠标停在卡上放大，移开复位。左键包括卡面、Esc、空格、回车、手柄 A 或 B 都退出，开场前 0.35 秒忽略。旧版点击卡面不退出，本预览把卡面点击也作为确认。22 秒从开场算，悬停不暂停计时。退场过程中重复确认无效，结束后停在奖励界面。R 从头重看，I 从甩袖看，L 直达掌心，方向键上下调本次音量，F 全屏，Q 关闭。预览默认增益 70%，不调系统音量。

## 声音

[主声轨](../../../../assets/character/execution/echo/v001/sky.wav)和[退场声](../../../../assets/character/execution/echo/v001/return.wav)均由 [chime.py](chime.py) 从零生成。用正弦振子、非整数分音、固定种子的滤波噪声、短反射和合成房间脉冲，未读取任何音源。48 kHz 立体声 PCM16，合计约 2.46 MiB。两段原创音效供本项目使用、改编及随 Mod 再分发，不含外部采样或素材库署名要求。NumPy 和 SciPy 只在制作端使用。此说明只涉及这两段合成声音，不扩大游戏画面与参考作品的授权范围。

本地分析参考片 A/C 与单独事件的分工、退场双拍和起音衰减。没有核实参考素材是否开源，也没有将其音轨、画面、程序或脉冲响应带入试片。第一稿鼓声滑音太长，袖声盖过高音。第二稿保留更短的鼓头，最后增加玻璃泛音和短空间尾声。

| 24 fps 画格 | 声音与动作 |
| --- | --- |
| 0–17 | 碎纸入场，低频落定后高音分两侧回答。 |
| 43、71–81、90、98 | 抬眸、接住太阳、遮日、眼内反光。 |
| 119–159 | 牵线从高往低，甩袖横穿，日蚀压住。 |
| 171、183 | 先薄而短，裂幕后留缝，第二击下沉并带碎裂尾声。 |
| 193、199、203–205 | 清亮单音、低音收拢、星芒最宽时响高音，跨白场衰减。 |
| 229、235–241 | 掌心亮点、斜栏落印、牌面落定。音轨共 12.2 秒，只播一次，循环不触发。 |

## 退场与移植边界

[departure.gd](departure.gd) 的 begin 只接受一次退出，读取已显示的卡片位置和缩放。提前跳过时用原命中点附近作起点。旧声当即降至 24%，随后在 75 ms 内衰减至零并停止。独立的退场声从零开始，第二拍已写在同一 WAV 内。新声音播放期间保留其播放器直到尾声结束。

- 0–5 格，卡片保持当前倾斜起点，绕自身枢轴缩为四芒星。底片与信息栏停止更新。
- 3–10 格，斜边纸片扫过，月牙与星心汇合。首稿的中段过黑，第二稿改为紫色网点。最终稿给白星加深边，提前跳过浅色镜头时也可见。
- 第 10 格全覆盖时隐藏旧画面，第 11 格从中心开星，露出下层。第 24 格结束。手动与超时共用同一个时钟。
- [fold.gdshader](fold.gdshader) 只用一个全屏 ColorRect，不读屏、不另建视口、不生成转场序列。保留实时卡节点和上一张人物纹理即可。独立预览的 lead、奖励截图、演示视频和测试脚本均不打入 Mod。
- [0.2.65 实机记录](../../../../docs/09-game.md#execution-065) 包含真实战斗录音与领奖测试。游戏播放器在 1280 × 720 画布内将退场节点置顶，退出后停止请求新画格，覆盖时同时移除原黑底，完成才释放输入与恢复 BGM。退场声独立保留最后 0.25 秒余音。两条声轨接游戏 SFX 总线，战斗预判失败继续走原有取消清理。

## 复核

Godot 4.5.1，OpenGL，1280 × 720，固定 24 fps。输出音频取自 Godot 自身录音。全片 F340 点击，F364 交还。自动版从零计时到 F528，F552 交还。三例依次为放大卡面点击、自动退出、第二击 F184 按 Esc。对照左侧使用静音实录 0.2.64，右侧使用新预览，按退出时刻对齐，循环相位不同，声音来自右侧。

[test.gd](test.gd) 用合成输入和状态检查覆盖 54 个循环相位、不同放大程度、防误触、提前跳过、重复确认与超时，共 68 次完成。独立录制时另走真实 22 秒计时和放大情况下的点击。不是人工手柄操作测试。[verify.py](verify.py) 核对各片时间戳、声音与下层奖励。主片和自动版峰值约 −4.92 dBFS，开场音偏差约 1.4 ms，退场起音偏差约 7–11 ms。自动版第 13 秒到退场前一格无落牌重响。第二击时按 Esc 的旧声经修整后，退场声与独立波形的相关系数从 0.77 到 0.96。该指标用于排查混音遮盖。

## 本机复现

从仓库根目录用项目现有 Python 环境和 Godot 运行。媒体按项目惯例仅留本机。仅重建空目录时运行 prepare.py 提取首段，运行 chime.py 生成两段 WAV。export.py 读取 .godot/echo 下的四份 AVI，拒绝覆盖成片。复测可直接执行以下两条。

```powershell
$engine = 'F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
& $engine --headless --path tools/execution/settlement --script res://echo/test.gd --quit-after 6
& 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe' -B tools/execution/settlement/echo/verify.py
```

录制命令示例，须使用新的 AVI 路径。

```powershell
& $engine --path tools/execution/settlement res://echo/stage.tscn --fixed-fps 24 --write-movie "$PWD/.godot/echo/full.avi" --quit-after 388 -- --record --click=340
```

另三份录制保留相同参数，auto.avi 共 576 格，只用 --record。look.avi 共 100 格，追加 --at=244 --hover --click=52。duck.avi 共 80 格，追加 --at=145 --click=39。
