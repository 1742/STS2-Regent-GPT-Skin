# AV1 + dav1d 本地对照

[实验入口](README.md) · [五个场景的滑动对照](../../../build/dav1d-b/v333/view/index.html)

2026-12-18，Windows x64。本机单线程软件解码，七个 RGBA 缓冲区。四段均为 1080p24、BT.709、8 位 4:2:0。A 使用原包 x264 CRF 16，B 使用 SVT-AV1 4.2.0，preset 5、tune 1、无合成颗粒。两套使用同一段 C# 颜色转换。共 839 张编码画面，另外 43 张保留原始 JPEG。战场、敌影、回星和音频不变。两版都不调用系统视频解码器。

| 指标 | A | B 省空间 CRF 17 | B 高画质 CRF 14 |
| --- | ---: | ---: | ---: |
| 四段视频 MiB | 78.508 | 60.702 | 74.965 |
| 安装目录 MiB，含许可 | 299.70 | 281.75 | 296.01 |
| Y-PSNR dB | 45.626 | 45.340 | 46.425 |
| Y-SSIM 平均 | 0.992346 | 0.987981 | 0.989935 |
| Y-SSIM 第 5 百分位 | 0.983810 | 0.968587 | 0.976774 |
| 独立解码进程 CPU 秒 | 8.83 | 8.39 | 9.41 |
| 峰值工作集 MiB | 183.4 | 169.8 | 184.1 |
| 每帧读取与转换耗时 P95 毫秒 | 24.82 | 48.58 | 53.01 |

画质以同一批源 JPEG 经 A 版原有 BT.709 转换后的 YUV 为基准。PSNR 使用全部帧的平均亮度均方误差计算，SSIM 按帧平均。游戏第 364 帧的 Lord 黑白近景中，B 省空间档的浅色颗粒减少，Y-SSIM 从 0.9820 降到 0.9275，高画质档为 0.9511。第 247–282 帧白柱段三者平均分别为 0.9873、0.9820、0.9855。单一亮度指标不能代替对颜色、纹理和运动的主观判断。

独立测试交替启动三个版本，每个三次取中位数。记录在 build/dav1d-b/v333/perf-20261218-204755/。CPU 时间包含影片读取和颜色转换。单帧读取得到一张显示画面，可能需要先解码多个参考帧。后台预读可以抵消部分波动。低配置设备未测。

## 0.115.0 离线实机

沿用 [A 版对照流程](README.md)，1280×720 窗口、Dummy 音频。表中为影片节点出现到指定帧之间整个游戏进程累计的 CPU 时间，每项取一次运行。A 为前一轮记录，B 的省空间 Astra 首轮与画质对照提帧同时进行，改用独立复测。末列为 .godot/game-build/run-20261218- 下对应的时间后缀，先 Lord 后 Astra。

| 版本 | Lord 至 F531 | Astra 至 F308 | 记录 |
| --- | ---: | ---: | --- |
| A | 14.23 s | 8.17 s | 201952、202043 |
| B CRF 17 | 13.75 s | 7.64 s | 204930、205248 |
| B CRF 14 | 15.03 s | 7.64 s | 205107、205159 |

三版都通过结算、卡图放大、退场、音乐恢复和奖励检查。逐次检查 draws.csv，Lord F0–542、Astra F0–319 均连续。游戏测试次数少，不能据此断定小幅 CPU 差异稳定。各组退出时均有 Godot 资源未释放提示。

## 恢复与复测

1. 在 build/dav1d-b/ 解压 [dav1d 1.5.4](https://github.com/videolan/dav1d/releases/tag/1.5.4) 源码，保留目录名 dav1d-1.5.4。取本机 PyAV 19.0.2 的 av.libs/libdav1d-5469d6ef7baf7426269a9483c24587b7.dll，复制为同级 libdav1d.dll。[native-b.ps1](native-b.ps1) 校验 SHA-256 并复用 A 版 LLVM-MinGW。运行时使用同目录的原生接口与解码库，不加载 Python。
2. 准备 [A 版](README.md) 的媒体和构建依赖。prepare 校验两套完整游戏流的 SHA-256。优先用 .godot/game-build/execution-media/，缺失或不符时尝试 build/h264-repro/reference/。本次 Lord 使用后者，与 v333 导出逐字节一致。根目录旧缓存的第 247–282 帧不符，初测作废，仅采用 v333/ 下的结果。
3. 在项目根目录执行以下命令。原生接口文件同名，A、B 目录须分开。游戏测试需要完整隔离副本和离线档 40004。不要将实验包上传工坊。

```powershell
$py='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
./tools/game/ffmpeg/native-b.ps1
foreach($step in 'prepare','A','17-5','14-5'){
    & $py -B tools/game/ffmpeg/av1.py $step
    if($LASTEXITCODE){throw $step}
}
./tools/game/ffmpeg/compare.ps1
./tools/game/ffmpeg/view.ps1 -FFmpeg (& $py -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')
$env:GPT_REGENT_EXECUTION='profile'
foreach($preset in '17-5','14-5'){
    ./tools/game/ffmpeg/stage.ps1 -Av1Preset $preset
    ./tools/game/ffmpeg/stage.ps1 -Smoke -Av1Preset $preset
    foreach($outfit in 'lord','alternate'){
        $env:GPT_REGENT_OUTFIT=$outfit
        ./tools/game/smoke.ps1 -Game 'build/grip-live/game' -TestFolder "dav1d-$preset-smoke"
    }
}
```
