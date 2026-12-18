# Theora 实验与三版对照

[五个镜头的可放大对照](../../../build/dav1d-b/v333/view-abc/index.html) · [A 版](README.md) · [B 版](av1.md)

2026-12-18，本机 Windows x64、游戏 0.115.0、离线档 40004、1280×720 窗口、Dummy 音频。三版均用 1080p24，839 张视频帧，另有 43 张原始接触帧和相同的音频、战场、敌影、结算与回星。体积为 MiB，安装目录包含解码器、许可与其他 Mod 资源，不是压缩下载量。

| 版本 | 纯视频 | 安装目录 | Y-PSNR dB | Y-SSIM | SSIM 第 5 百分位 |
| --- | ---: | ---: | ---: | ---: | ---: |
| A H.264 | 78.51 | 299.70 | 45.63 | 0.99235 | 0.98381 |
| B AV1 CRF 17 | 60.70 | 281.75 | 45.34 | 0.98798 | 0.96859 |
| B AV1 CRF 14 | 74.97 | 296.01 | 46.43 | 0.98994 | 0.97677 |
| C Theora Q8 | 76.39 | 295.31 | 43.50 | 0.98030 | 0.94487 |
| C Theora Q10 | 127.00 | 345.93 | 48.12 | 0.99187 | 0.98350 |

亮度按 [B 版的测量方法](av1.md) 以同一批编码前 YUV 为基准。色彩转换不计入亮度指标。对照页中 C 版采用 Godot 4.5.1 直接读回的纹理，A、B 和参考图用 FFmpeg 以 BT.709 转换。原生播放器颜色与 BT.709 提取结果有差别。实际游戏仍会叠加交互层。

## 性能

游戏进程 CPU 时间为秒，从检测到影片节点到 Lord 第 531 帧、Astra 第 308 帧。绘制间隔 P95 为毫秒，统计 draws.csv 中当前帧号非负的区间。每个组合一次完整实机样本，取此前 A、B 记录对照。单机结果不代表所有设备。

| 版本 | Lord CPU | Astra CPU | Lord 绘制间隔 P95 | Astra 绘制间隔 P95 |
| --- | ---: | ---: | ---: | ---: |
| A | 14.23 | 8.17 | 21.26 | 22.42 |
| B CRF 17 | 13.75 | 7.64 | 21.89 | 20.99 |
| B CRF 14 | 15.03 | 7.64 | 21.41 | 20.95 |
| C Q8 | 9.36 | 5.95 | 27.72 | 25.33 |
| C Q10 | 11.78 | 6.89 | 30.84 | 27.59 |

C 两档均通过交互、退场、音乐恢复和奖励检查，Lord 连续显示 0–542，Astra 连续显示 0–319。Q8 记录在 .godot/game-build/run-20261218-210346、210436，Q10 为 210521、210612。默认解码路径 Astra 另在 210924 回归。原有退出时 Godot 资源未释放提示仍可见。

C 使用原生 VideoStreamPlayer，按游戏时钟在主线程推进并复用视频纹理，遇到 JPEG 接触帧跳过视频读取，Astra 需要眼神合成时单独读回。相比 A、B 的后台队列，C 总 CPU 时间较低，主线程绘制间隔更不稳定。无窗口 Godot 交替三轮，进程 CPU 中位数为 5.78 / 7.23 秒，采样工作集峰值中位数约 138 / 137 MiB。详见 build/theora-c/bench.txt。此项包含引擎启动且没有实际 GPU 显示，口径与 A、B 独立 .NET 测试不同。

## 复测

先按 [B 版](av1.md) 的 prepare 步骤核对 v333 和 Astra，生成四段原始 YUV。FFmpeg libtheora 的重复画面可能在 Ogg 封装时省去空包。[theora.py](theora.py) 按页末帧号检查缺口，仅当输入画面逐字节相同才恢复空包，重新计算页序号与校验和。Q8 补回两帧，Q10 补回四帧。两档都通过全部 839 帧 64×36 纹理采样和相邻帧错位检查。单独运行纹理读回，避免影响性能数据。

```powershell
$py='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/game/ffmpeg/theora.py 8 10
./tools/game/ffmpeg/theora-test.ps1
./tools/game/ffmpeg/theora-test.ps1 -Audit
& $py -B tools/game/ffmpeg/theora-check.py
./tools/game/ffmpeg/view.ps1 -WithTheora -FFmpeg (& $py -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')
$env:GPT_REGENT_EXECUTION='profile'
foreach($q in 8,10){
    ./tools/game/ffmpeg/stage.ps1 -Theora $q
    ./tools/game/ffmpeg/stage.ps1 -Theora $q -Smoke
    foreach($outfit in 'lord','alternate'){
        $env:GPT_REGENT_OUTFIT=$outfit
        ./tools/game/smoke.ps1 -Game 'build/grip-live/game' -TestFolder "theora-$q-smoke"
    }
}
```

仅非 Smoke 的 theora-8-local 和 theora-10-local 可用于本地手动试用，四段 OGV 随 Mod 放置。工坊交付、跨平台、低配置及其他 Godot 版本尚未验证。
