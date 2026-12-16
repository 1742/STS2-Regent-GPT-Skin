# 回星与声音

[独立启动器](../../../../design/execution/astra/echo.cmd) · [带声预览](../../../../assets/execution/astra/v015/preview/full.mp4) · [复剪与双轨导出](../../../../docs/execution/astra-rebuild.md) · [声音手册](../../../../docs/execution/sound.md)

点击或按 Esc 退场，R 重播，L 跳至掌心，I 跳至命中，方向键调音量，F 全屏，Q 关闭。含快速闪白。卡面放大时退出也应从当前位置收拢。第 10 格完全覆盖旧画面，随后打开星心，24 格完成，保留尾音。

[departure.gd](departure.gd) 与 [fold.gdshader](fold.gdshader) 供游戏和独立预览共用。独立预览的 208 格缓存放在 build/astra-echo/lead，奖励图和示例数值只在审片时使用。

## 验收

仓库根目录运行。prepare.py 可以重复执行。Godot 测试覆盖全部 54 个循环相位、部分放大、提前跳过、重复确认与自动退出，应收到 68 次完成信号。verify.py 核对保留的 388 帧带声预览与两份原始 WAV，确认起音、音量、静默停留和奖励图。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$engine = 'F:/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
& $py -B tools/execution/settlement/echo/prepare.py
& $engine --headless --path tools/execution/settlement --script res://echo/test.gd --quit-after 6
& $py -B tools/execution/settlement/echo/verify.py
```

## 录制

使用空的 build/astra-echo 输出目录，先生成预览缓存。启动 Godot 录制主片。

```powershell
& $engine --path tools/execution/settlement res://echo/stage.tscn --fixed-fps 24 --write-movie "$PWD/build/astra-echo/full.avi" --quit-after 388 -- --record --click=340
```

另三份 AVI 保持 24 fps 和相同的录制目录。auto.avi 共 576 格，只用 `--record`。look.avi 共 100 格，追加 `--at=244 --hover --click=52`。duck.avi 共 80 格，追加 `--at=145 --click=39`。完成四份录制后运行 `python -B tools/execution/settlement/echo/export.py`，导出主片、超时片和三组交互对照，保留原定稿不变。
