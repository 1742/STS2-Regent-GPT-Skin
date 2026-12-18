# A 版接触帧 JPEG 优化

本地默认使用 A 版解码和有损优化的接触 JPEG。加 `-OptimizeContacts:$false` 可构建原图对照包。保留 0.2.73 发布包和全部原始输入。

| 接触帧 | 张数 | 原始 MiB | 优化 MiB | 最低 RGB PSNR | 最大单通道绝对误差 |
|---|---:|---:|---:|---:|---:|
| Astra F172–204 | 33 | 21.88 | 19.05 | 42.87 dB | 22 |
| Lord v333 F16、292、319、337–339、355、365、368、369 | 10 | 5.36 | 4.38 | 43.93 dB | 14 |
| 合计 | 43 | 27.25 | 23.44 | 42.87 dB | 22 |

[逐帧对照页](../../../build/contacts/final/view/index.html)可拖动分界线，左原图、右优化。放大检查亮部边缘和细纹。PSNR 参考为原始 JPEG 解码结果。43 张均被接受。两份本地非测试包的五文件总量为 299.70 和 295.89 MiB，250 项内嵌资源中仅两份 bin 的哈希不同。

[构建脚本](contacts.py)保留 JPEG 的 1920×1080 分辨率、色度采样与每个 8×8 块左上 2×2 低频系数，削减较弱的高频系数并优化 Huffman 表。若未变小、PSNR 低于 42.5 dB 或单通道误差超过 32，沿用该张原图。逐槽校验其余内容。四段 MP4、独立交互层和音轨不变。运行时沿用原 JPEG 线程池和纹理流程。

## 性能

Godot 4.5.1 Mono 无窗口测试用 [contact-bench.gd](contact-bench.gd) 依次解码 43 张并转 RGBA8，不含文件读取。预热后取三轮中位数，总时间从 967.85 降到 932.59 ms，单张 P95 从 33.05 升至 33.93 ms。WebP 90 初筛可降到约 18.13 MiB，但解码转色耗时约 1.67 秒，因此放弃。仅优化 JPEG 熵编码约省 0.19 MiB。

离线档 40004、游戏 0.115.0、1280×720、Dummy 音频，每组一次。CPU 为演出期间进程累计值，工作集为采样值。绘制间隔按 draws.csv 中处决帧号非负的连续绘制时间戳统计。

| 演出 | 日志 20261218 | 显示帧 | CPU ms | 绘制间隔 P95 / P99 ms | 工作集 MiB |
|---|---|---:|---:|---:|---:|
| Astra 原图 | 212455 | 320/320 | 8187.5 | 21.81 / 26.62 | 2144 |
| Astra 优化 | 212320 | 320/320 | 8187.5 | 22.21 / 25.86 | 2234 |
| Lord 原图 | 212536 | 543/543 | 14968.75 | 21.66 / 24.96 | 3777 |
| Lord 优化 | 212401 | 543/543 | 14187.5 | 21.91 / 24.43 | 3583 |

四轮结算均通过。工作集波动方向不一致，单轮数据不足以判断稳定收益。两组退出时均有 Godot 资源未释放提示。

## 复测

先按 [A 版说明](README.md) 准备解码库。使用已安装 OpenCV 和 NumPy 的制作 Python，另装 `python -m pip install --no-deps --target build/contacts/py jpeglib==1.0.2`。库使用 libjpeg 6b，仅构建时需要。

- 完整构建执行 `./tools/game/build.ps1`。普通包写到 skin，测试包加 `-Smoke` 写到 test。原图对照目录分别为 skin-original 和 test-original。
- 早期对照试验复用已核验的 0.2.73 PCK 和 execution-h264 输入，运行 `./tools/game/ffmpeg/stage.ps1 -OptimizeContacts:$false` 和 `./tools/game/ffmpeg/stage.ps1 -OptimizeContacts`。输出在 .godot/game-build 下的 ffmpeg-local 和 ffmpeg-local-contacts。运行测试时另加 `-Smoke`。
- 从仓库根执行 `python -B tools/game/ffmpeg/contacts.py --samples build/contacts/final` 重建对照页和测试样本。逐帧数据在 `.godot/game-build/execution-contacts/contacts.json`。用 Godot 执行 `--headless --script tools/game/ffmpeg/contact-bench.gd -- 原图目录绝对路径 优化目录绝对路径`，两个目录分别为样本下的 original 和 compact。
