# v314 静态版画分镜

[审片](../../../design/GPT-execution-imprint.html) · [导演记录](../../../docs/42-lord-imprint.md) · [生成清单](prompts/)

在项目根目录执行。Node、ImageMagick 7 和已装 PyAV、NumPy、OpenCV 的 Python 即可。本机可使用现有 Comfy 环境的 Python 解释器，全程不启动推理服务。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
node tools/execution/imprint/plates.cjs
& $py -B tools/execution/imprint/board.py
& $py -B tools/execution/imprint/proof.py
```

所有媒体目录相对于 assets/character/execution/dawn/v314。媒体按项目惯例在本机保存。须备份 raw 八个原始 PNG 及上游输入，Git 只保存制作文件。第一次生成用内置 GPT Image，逐份见 prompts/*.json 的 images 顺序、完整 prompt 和 output。没有可指定的种子。从生成原件可以复做合成，重新生成不会像素相同。

1. K01A、K01B 用 v002 和碎星设计。K03A 用 v002 与 v299 的 F000、F070。K03B 引入 K03A。K02 用 K01A、K03A 和碎星，K02B 用 B 组。K04 用 v002、K03A、F021、F070，K04b 用初稿、F021、v002。两种画风分开引导。
2. plates.cjs 复用 v299 的本地前后景估计，只对 K03A、K03B、K04b 抠色。生成 1664×936 的 alpha 和 #14cc95 绿幕，K04b 发布为 K04。原生成文件保留原尺寸。
3. board.py 从 v312/final/film.mp4、v310/final/film.mp4、v304/actor.mkv 提取静帧。K05 和备选 F027 底稿保留 1920×1080。导演合成用 v001/art/vesper.png、assets/vfx/sovereign/orbit/v001/sprite-large.png。K03A 人物中心为 (740,463)，比例 0.827，B 为 (831,465)，比例 0.86。K04 保持全画幅。layers 下按 sky、blade、actor、facets 顺序叠加，K04 把 blade 放到 actor 前方，最后加 add。精确值使用脚本浮点合成，分层 PNG 仅作复用。sha256.json 记录主要原件和导出。
4. proof.py 输出 review/routeA.jpg、routeB.jpg，索引 index.json，内嵌 WebP 预览的 index.html。浏览器直接打开，无需服务。原图与整条分镜链接需保留相邻文件夹。design 下为同版模板，使用相对路径读原图。研究用接触表未打入页面。

只生成静态文件。运行会刷新 v314 派生稿，不写入 raw 和前版。
