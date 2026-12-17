# Astra 普通打击试验复现

[回到选留记录](README.md) · [资产与恢复](../../docs/development/assets.md) · [原 B](../aim/README.md)

## 范围与文件

- 当前样片在 `references/astra-orbits/`。点击 `index.html` 试映或直接看 `r21/cut.mp4`。研究资料包在同级 `references/astra-orbits-review.zip`，旁边的 `.sha256` 给出校验值。解压包仅供本机预览，不能用作 Mod。它包含交互试演器、六套骨架数据与贴图共用的一份导出、本轮影片和主要历史样片。没有游戏程序、测试 Mod、存档或外部参考作品。
- 原始实机录制为 `build/orbits-{baseline,live}/.godot/game-build/run-*/` 中的 `fNNNNN.jpg`、`game.log`、`events.txt`、`motions.csv` 和 `study.txt`。三个验证 JSON 的 folder 字段定位每组。复剪不必再开游戏。剪辑按标记取对应组，重新录制同样的组会产生新的原始目录。若保留多次相同标记，取时间较后的一组。
- `build/astra-orbits/` 存导出、离线程序和缓存。制作或复剪会更新本组同名输出。请在独立的还原工作目录中执行，原始定稿、历史目录和本批样片都要保留。试验不用正式构建入口，不往日常安装目录写入内容。
- 本机环境为 PowerShell 7.6.9、Node 26.13.0、.NET SDK 10.0.405、Python 3.13.12。Python 使用 numpy 2.5.4、Pillow 13.0.0、OpenCV 5.0.0。依赖 `.godot/rig-analysis/node_modules` 下的 spine-core 4.2.120、@napi-rs/canvas 0.1.80、FFmpeg 安装包以及 Windows 微软雅黑字体。保留现有本机依赖。工具按项目根目录解析相对路径。

## 角色数据与离线试演

[export.mjs](export.mjs) 只读 v041 的待机和受击、v053–055 的 v017 拆件。导出 40 根骨骼、69 个部件、两段待机采样和受击采样。2048 × 4096 的 RGBA 为直通道。加载后转成预乘浮点纹理。第 21 轮收录的 `stage/rig.json` 和 `stage/atlas.rgba` 与制作目录的导出相同。需要单独重画某个手势时，只改试验导出器。

```powershell
$py='F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/inventory/check.py
node tools/orbits/export.mjs
dotnet build tools/orbits/Orbits.csproj --artifacts-path build/astra-orbits/bin -c Release -p:UseSharedCompilation=false
$actor='build/astra-orbits/bin/bin/Orbits/release/Orbits.exe'
$ids=68,69,70,72,75,76
& $actor 21 audit 60 592 664 @ids
& $actor 21 rates 60 592 664 @ids
& $actor 21 sight 60 592 664 @ids
& $actor 16 sight 60 592 664 76
& $actor 17 sight 60 592 664 76
& $py -B tools/orbits/bounds.py 21
& $py -B tools/orbits/review.py 21 keys
& $py -B tools/orbits/review.py 21 audition
& $py -B tools/orbits/review.py 21 overlap
& $py -B tools/orbits/duet.py 21
& $py -B tools/orbits/trio.py 21
& $py -B tools/orbits/sight.py 21
```

- [Refinement.cs](Refinement.cs) 的 Revision 记录预备、释放、手型和时长。[Phrase.cs](Phrase.cs) 按腰、胸、头、肩、肘、腕分配相位。[Direction.cs](Direction.cs) 从每次输入时的姿态、准备度、速度和星盘可见度接续。[Secondary.cs](Secondary.cs) 处理摆动和回位。
- [Dragon.cs](Dragon.cs) 管九段尾椎、遮挡、交臂和短拖。[Fingertip.cs](Fingertip.cs) 决定校准星珠和托颌的指尖。[Sight.cs](Sight.cs) 处理目光、肩肘腕反解和环面。星仪和光点在 [Constellation.cs](Constellation.cs)。[Puppet.cs](Puppet.cs) 是蒙皮和绘制顺序。
- [Program.cs](Program.cs) 读一条空格分隔的秒数和事件，按帧取最近的时刻。`a` 拿起，`f` 出手，`c` 取消，`h` 受击，`n d u l` 依次对应近、远、高、低，`x` 结束。如 `0.3:a 0.5:n 1.2:d 1.8:c 2.4:x`。程序向标准输出写每帧原始 RGBA。用 [review.py](review.py) 的 play 调用，逐人物、逐帧读取。
- [Audit.cs](Audit.cs) 采样骨骼位置并跑切换测试。[TrackingAudit.cs](TrackingAudit.cs) 的两组实机向量和两组高度探针专门测换目标。CSV 中坐标为骨架空间，StepPx 列已换算到 720p。视线测试时只模拟目标，常规关节测试不喂悬停对象。准备度和发力衰减没有被当作伤害门槛。
- 第一批剪影和影片的还原节点为 bc6161b，第二轮 bd81125，三至四轮 67fc50c，五至七轮 f2ea997，第八轮 08e7a71，九至十四轮 bc6e264。旧片请优先使用保留原件。第十五轮开始修复了尾部纹理采样，重新用当前导出器画早期动作时个别边缘会有差异。

## 人物交互试演

```powershell
dotnet publish tools/orbits/preview/Stage.csproj -c Release --artifacts-path build/astra-orbits/preview -o references/astra-orbits/r21/stage --no-self-contained -p:UseSharedCompilation=false
dotnet references/astra-orbits/r21/stage/AstraStage.dll --proof build/astra-orbits/ui21
```

第二行直接驱动试演器的输入状态、渲染并检验回位、近远和高低换向，不注入桌面鼠标或键盘。单看时只绘制所选演员。六列共用场景时钟。CPU 负载过高会影响预览帧率。

## 隔离游戏与复剪

先按[原试演手册](../aim/README.md)准备专用副本 `build/grip-live/game`、空的 mods、RitsuLib 和 B 的 `build/reach-live/high`。若恢复到空工作区，在 high 的素材缺失时使用 `node tools/aim/reach.mjs high` 生成。保留原有 high。编译脚本只给 build 下的源码副本打补丁，测试目录从已有 0.2.67 包取 PCK。路径变更时核对 [compile.ps1](compile.ps1) 的游戏数据和 RitsuLib 路径。

```powershell
./tools/orbits/compile.ps1 -Baseline
./tools/orbits/record.ps1 -Id B -Round 3
./tools/orbits/compile.ps1
foreach($id in 76,68,75,69,70,72){
    ./tools/orbits/record.ps1 -Id $id -Round 21
}
foreach($id in 76,68,75,69,70,72){
    ./tools/orbits/record.ps1 -Id $id -Round 21 -Burst
}
foreach($id in 76,68,75){
    ./tools/orbits/record.ps1 -Id $id -Round 21 -Sustain
}
```

[record.ps1](record.ps1) 固定副本和离线档 40004，检查关闭 Steam 和固定步进参数。测试共用一份隔离副本，逐个运行。[Exercise.cs](Exercise.cs) 内标记为 survey 的长瞄用游戏实际悬停节点，固定 30 帧移开。其余场次使用同一套脚本的常规与密集分支。[Aim.cs](Aim.cs) 只挂在战斗试验的 Astra 分支，保留原始命中、队列、出牌和受击处理。

```powershell
& $py -B tools/orbits/reel.py 21 r21 B 68 69 70 72 75 76 --full
& $py -B tools/orbits/rush.py 21
& $py -B tools/orbits/sustain.py 21
& $py -B tools/orbits/cut.py
& $py -B tools/orbits/verify.py
& $py -B tools/orbits/decisions.py
Copy-Item tools/orbits/gallery.html references/astra-orbits/index.html
node tools/orbits/check-page.cjs
& $py -B tools/orbits/package.py
```

1. 原速统一 60 fps。B 的首次确认和六套方案均为第 606 帧，七列共同裁取 288 × 324 的人物区等比放大。四窗按原图等比缩小到 960 × 540，排列 B、68、75、76。全景慢放各选 585–654、727–783、893–1050 帧，每帧显示四次。只重做慢放可在全景与四连打原速片就绪后执行 `reel.py 21 --slow`。
2. [verify.py](verify.py) 验证实机和关节摘要、逐片解码、核对尺寸和帧数。将每个慢放帧与预期源帧缩成 180 × 80，检查色值平均绝对误差小于 2。只检查输入与结算时加 `--runs-only`。剪辑片段边界和来源记录在 `cut.json`。
3. [check-page.cjs](check-page.cjs) 使用本机 Chrome 和 `build/astra-orbits/gallery-test/node_modules/playwright-core` 1.66.0，只打开本地 HTML 并禁止网络请求。覆盖播放、逐帧、章节、倍率、保留进度、图片加载与窄屏。可用 `npm install --prefix build/astra-orbits/gallery-test --no-save --ignore-scripts playwright-core@1.66.0` 在独立目录恢复测试依赖。
4. [package.py](package.py) 检查试映页依赖的历史影片和图片，再生成资料包并逐文件回读校验。第 1–20 轮的历史片从本机保留件或已有试映包恢复。若仅需复现第 21 轮人物或战斗，可只运行相应部分。核验时不用 Python 的 -O 选项，它会关闭脚本中的 assert。
