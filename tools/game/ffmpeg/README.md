# A / B / C 版解码实验（Windows x64，本地）

[B 版制作方法和对比结果](av1.md) · [C 版制作和三版对照](theora.md) · [本地画质对照](../../../build/dav1d-b/v333/view-abc/index.html)

本地默认构建使用 A 版，默认开启[接触帧 JPEG 优化](contacts.md)。用 `stage.ps1 -Baseline` 或 `-p:FfmpegA=false` 复测 Media Foundation。指定 `-p:Av1Preset=17-5` 或 `14-5` 时使用 B 版。A、B 要配套使用各自目录中的 GPTRegentVideo.dll。C 版指定 `-p:TheoraC=true`，四段 OGV 放在 Mod 目录。游戏不启动 FFmpeg 进程。原生库缺失、无法加载或读帧失败时沿用 0.2.73 的处决停用逻辑。测试时不回退到系统解码器，以免掩盖错误。

沿用原来四段 1080p24 MP4、43 张接触帧、交互层和七个 RGBA 缓冲区。原生库通过只读内存回调访问内嵌影片，每次只打开一段。单线程软件解码，直接读取 YUV420P 三个平面，按原来的 BT.709 取整方式写入队列。逐帧核对时间戳，保留 B 帧排空。原生库仅供读取本项目构建的影片。

## 2026-12-18 实测

本机 Windows x64，游戏 0.115.0，离线档 40004，1280×720 窗口，Dummy 音频。两组均使用本轮源码和同一份 0.2.73 PCK。新增解码库 2,342,912 字节。四段 MP4 的 839 张 RGBA 画面与 Media Foundation 逐字节一致。

独立进程各跑三次取中位数，解码 CPU 时间从 18.02 秒降至 8.50 秒，进程峰值工作集从 343.9 降至 183.0 MiB。Astra 和 Lord 正片首帧分别从 108.53、82.24 毫秒降至 20.19、16.83 毫秒。单线程连续解码的每帧耗时 P95 从 11.35 升至 23.52 毫秒，最慢一帧约 47 毫秒。七帧队列在本机能吸收波动，低配置机器仍需测试。

实机各一次。CPU 统计从检测到影片节点到 Lord 第 531 帧或 Astra 第 308 帧。工作集为此时的游戏进程读数，受缓存等因素影响。连续帧检查覆盖点击退场前的全部显示帧。记录位于 .godot/game-build/run-20261218-对应时间/。

| 版本 | 时间 | 播放窗口 | 游戏 CPU 时间 | 游戏工作集 | 实际显示 |
| --- | --- | --- | --- | --- | --- |
| Lord A | 201952 | 22.109 s | 14.23 s | 3738 MiB | 0–542 连续 |
| Lord MF | 202127 | 22.101 s | 20.67 s | 3707 MiB | 0–542 连续 |
| Astra A | 202043 | 12.819 s | 8.17 s | 1873 MiB | 0–319 连续 |
| Astra MF | 202217 | 12.830 s | 11.58 s | 2128 MiB | 0–319 连续 |

四轮均通过结算、卡图放大、退场、音乐恢复和奖励领取。两组游戏退出时均有 Godot 资源未释放提示。未验证缺失 Media Foundation 的系统、其他平台和工坊安装。

## 本地重建

从仓库根目录操作。准备 build/ffmpeg-a/，将以下依赖放入该目录。工具和编译产物不加入 Git。

- [FFmpeg 8.0.4 源码](https://ffmpeg.org/releases/ffmpeg-8.0.4.tar.xz) 保留压缩包，脚本校验后解压。需重建干净源码时使用新的工作区。
- [LLVM-MinGW UCRT x86_64](https://github.com/mstorsjo/llvm-mingw/releases/download/20261215/llvm-mingw-20261215-ucrt-x86_64.zip) 解压保留目录名。
- 使用 Git Bash，解压 MSYS2 的 [make 4.4.1](https://repo.msys2.org/msys/x86_64/make-4.4.1-3-x86_64.pkg.tar.zst) 和 [NASM 2.16.03](https://repo.msys2.org/msys/x86_64/nasm-2.16.03-1-x86_64.pkg.tar.zst) 中的 usr/bin/。在 Git Bash 运行 `bash tools/game/ffmpeg/native.sh`。检查 configure 的许可和编解码器列表。

依赖现有 .godot/game-build/execution-h264/ 和 skin/GPTRegent/ 中的 0.2.73 PCK。用 PowerShell 7 执行以下步骤。基准测试复用 Mod 的两个读取器，check 逐帧比较全部 RGBA 字节。mf 和 ff 分开启动，统计完整进程 CPU 时间增量和峰值工作集，避免两个库同时驻留。独立测试机只有 .NET 10 运行时，因此用 Major 运行 net9.0 测试程序。

```powershell
dotnet build tools/game/ffmpeg/Bench.csproj --artifacts-path build/ffmpeg-a/bench -c Release
$bench='build/ffmpeg-a/bench/bin/Bench/release/Bench.dll'
dotnet --roll-forward Major $bench check
foreach($mode in 'mf','ff','ff','mf','mf','ff'){dotnet --roll-forward Major $bench $mode}
./tools/game/ffmpeg/stage.ps1
```

不带 Smoke 的本地 A 版输出到 .godot/game-build/ffmpeg-local-contacts/GPTRegent/。保留四个运行文件和许可说明。0.2.74 发布时再随附 `FFmpeg-source/`，包含 `build/ffmpeg-a/ffmpeg-8.0.4.tar.xz`、[reader.c](reader.c)、[native.sh](native.sh) 和 [NOTICE.txt](NOTICE.txt)。普通 ZIP 使用 GPTRegent 顶层目录，工坊 content 直接放入该目录下的全部文件和子目录。不得将测试 DLL 上传工坊。

## 游戏回归

确保没有游戏进程，使用[独立副本和离线档 40004](../../../docs/development/game.md)。以下路径仅指项目内测试副本。每轮检查 game.log 的 film wall_ms、cpu_ms、working_MiB、execution passed，并用 draws.csv 核对实际显示的连续帧号。

```powershell
$env:GPT_REGENT_EXECUTION='profile'
foreach($mode in 'ffmpeg','mf'){
    ./tools/game/ffmpeg/stage.ps1 -Smoke -OptimizeContacts:$false -Baseline:($mode -eq 'mf')
    foreach($outfit in 'lord','alternate'){
        $env:GPT_REGENT_OUTFIT=$outfit
        ./tools/game/smoke.ps1 -Game 'build/grip-live/game' -TestFolder "$mode-smoke"
    }
}
```
