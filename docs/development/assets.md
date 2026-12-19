# 资产清单与恢复

[项目入口](../../README.md) · [当前清单](../../assets/catalog.json) · [核对工具](../../tools/inventory/) · [游戏接入](game.md)

项目按单项美术定稿选版。安装包版本由 [GPTRegent.json](../../src/GPTRegent/GPTRegent.json) 决定。当前 0.2.74 的选版入口为 `catalog.json` 的 `current`。`permanent` 单列 Lord v156，原始登记表保存在 assets 备份卷。制作入口见[分类演示](../../design/index.html)、[制作流程与目录约定](README.md)。

## 找到制作资产

人物清单的 `character.current` 组保存 [Lord 与 Astra C 动作定稿](../../tools/orbits/README.md)。两套分别使用各自的 `rig/current` 和 `motions/orbits`。归档时同时保存本机素材与 [展示目录](../../design/character/current/)，Git 源码不能替代这两项。运行 `node tools/orbits/current.mjs --check` 可从原始输入重建并比对定稿。普通构建直接复制两套定稿骨架，将四份动作压缩数据嵌入 DLL。专属动作继续使用各自的 `battle` 组，Astra C 从 style-c 原图和 v041 模板重建。白龙俯冲的 26 张施法帧按发布版单独从 v043 生成，不依赖旧的 alternate-frames 缓存。

| 清单 | 制作内容 | 重新制作时要留意的输入 |
| --- | --- | --- |
| [人物](../../tools/inventory/character.json) | [双套人物、动作、房间与手势](../character/README.md) | 外观各自保存战斗、绑定和动作版本。星象仪、白龙和手型在 shared。手势仍读取 tools/vector/knot.path |
| [特效](../../tools/inventory/vfx.json) | [战斗特效与逐卡映射](../vfx/README.md) | 共用场地、七星、白龙和君王之剑等按效果定稿。poses.png 与六张 idle 图集保留原始输入，当前人物重绘与其不同 |
| [卡面](../../tools/inventory/cards.json) | [原画与套框](../cards/README.md) | 按游戏 ID 选 95 张原画。版本、裁切参数、套框文件名在同一张表。普通构建会重新导出 190 张 WebP |
| [界面](../../tools/inventory/ui.json) | [选人](../select/README.md)、[UI](../ui/README.md) 与 [悬停](../expressions/README.md) | 选人场景以外观和版本区分，保留背景、图层、着色器和纹理参数。悬停原画和套框分开 |
| [共用与永久对照](../../tools/inventory/execution.json) | [处决制作手册](../execution/README.md) · [离线放映室](../../design/execution/index.html) | v156 原目录 789 项与配套播放器、早期同步对照片分别保留。更新清单前会对 v156 原始文件集合单独核验 |
| [Astra](../../tools/inventory/astra.json) | [九段原片、版画、声音和结算](../execution/astra-rebuild.md) | v015 含场景、入场、九段无损镜头、命中与结算。回星声音和奖励样图由两套共用 |
| [Lord 复剪](../../tools/inventory/lord-cut.json) · [游戏导出](../../tools/inventory/lord.json) | [全片、混音与动态层](../execution/lord-rebuild.md) | 普通构建使用 v333 成片与 v332 动态层。基础复剪保留 v332、v156 母版和十二条非音乐分轨。两个 mounts 表分别建立复剪与游戏导出的临时目录。表中左侧为合成器内部路径，右侧为现行输入 |
| [游戏文本](../../tools/inventory/project.json) | [角色与事件](../localization/README.md) · [先古之民](../localization/ancients.md) | 简中和英文各含 16 项角色文本、34 条对白。按键名配对检查四张 JSON 表 |
| [工程与发布](../../tools/inventory/project.json) | 运行代码、编译入口、实机样片与发布展示 | 普通包和测试包使用不同的编译条件。不得发布包含 CombatTest 的测试包 |

每组以仓库根目录为起点。多个组共用同一文件时，只存一份摘要。

- `build` 为游戏打包所需输入，包含本地依赖。部分文件属于制作流程的导出结果。
- `source` 为进一步修改和重做所需的原始素材、时间表、分层文件与参考设置。
- `tools` 为制作工具、程序绘制逻辑、着色器和运行接入代码。
- `preview` 为视觉审查入口。完整演示还可能需要其他历史素材。
- `references` 和 `review` 标明外部参考、永久对照和需要人工复核的范围。这两个字段本身不展开到校验表。未列入校验表的文件仍可能是复剪输入，不能据此直接删除。

## 核对文件

以下命令从仓库根目录运行，需要 Python 3.11 或更高版本。打包还使用 Pillow、PyAV、OpenCV、NumPy、SciPy、imageio-ffmpeg、[jpeglib 1.0.2 的 libjpeg 6b 组件](../../tools/game/ffmpeg/contacts.md)、[A 版解码库和许可](../../tools/game/ffmpeg/README.md)、支持 node:zlib 的 Zstd 同步接口的 Node.js（本机 26.13.0）、Godot 4.5.1 Mono、支持 net9.0 的 .NET SDK、游戏程序集与 RitsuLib 编译引用。保留本地的 `.godot/rig-analysis/` 与 `.godot/lord/py/`。前者含 Spine、Canvas、FFmpeg 和 GIF 工具，后者含 OpenGL 合成依赖。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/inventory/check.py --list
& $py -B tools/inventory/check.py
```

第一条检查各组路径和卡面选版，第二条逐项核对 [SHA-256](../../tools/inventory/files.sha256)。清单同时检查每张原画与 [卡面选版表](../../tools/inventory/cards.json) 的版本、游戏 ID、套框和 190 张大小图文件名。通配符新增或减少匹配项也会报告变化。确认变更符合预期后使用 `--record`。写入新基线前会自动备份清单中的文件，并复核每个内容对象。

## 从备份恢复

执行以下命令时使用项目根目录和支持 hashlib.file_digest 的 Python。先核对改动，再记录新基线。恢复目标必须不存在。

```powershell
& $py -B tools/inventory/check.py --record
& $py -B tools/inventory/restore.py build/restored
& $py -B tools/inventory/restore.py build/old071 --backup backups/0.2.71
```

每个版本的 files.sha256 指向最近一次登记，snapshots/ 下按清单摘要保存历次记录。指定历史清单可在恢复命令中再加 `--snapshot backups/版本/snapshots/摘要.sha256`。恢复时复制独立文件，逐项校验 SHA-256 并写回清单。使用当前工程的恢复脚本处理旧版本。只备份工程清单中的内容，临时输出、第三方软件和未登记的制作文件不自动入库。

**跨版本共享**　文件存放于 `backups/objects/摘要前两位/完整摘要`。同一份内容只保存一次。不要直接编辑、删除对象或只搬走版本目录。异盘备份时完整复制 backups/，单独保存恢复工具。同盘备份不能防范磁盘故障。

0.2.69 至 0.2.75 的原始 inventory.zip 已迁移为共享对象。旧卷的 JSON 仍保留原始路径和摘要，各版 snapshots/ 保存迁移基线。0.2.68 只有从 local068 保存的构建输入与 before-local069 下的原安装文件（恢复后在 installed/GPTRegent），缺少当时的完整制作清单。0.2.67 使用 attack-v053-v055-inventory 卷内的清单，原始分卷独立保留。旧普通包仍在 backups/releases/，公开版在 dist/。0.2.75/retired 为另存的旧包和录像，按其 index.json 的原路径运行 `python backups/0.2.75/retire.py restore "原路径"`。旧目录中的一次性 snapshot.py 不用于新备份。

需要找回未列入当前清单的历史文件时，按卷内相对路径提取到独立目录。每个卷的同名 JSON 保存文件字节数与 SHA-256，`.verified` 保存该 JSON 的摘要和 ZIP 大小。用备份内的 `snapshot.py` 加卷名可以重新逐文件验读，例如 `& $py -B backups/0.2.67/snapshot.py project assets`。

| 卷 | 内容 |
| --- | --- |
| project | 整理前的源码、工具、设定、文档与发布展示 |
| assets | 卡面、人物、战斗特效、实机记录及原始登记表 |
| astra | Astra 处决和处决共用素材 |
| lord-early、lord-v156、lord-late | Lord 处决三个分卷，永久对照 v156 独立保存 |
| support | Node、OpenGL 依赖，部分本地工程和脚本、处决导出基准、工坊元数据及回退文件 |
| inventory | 整理时建立的清单与登记入口 |
| current | 校准选人纹理和导入标识后的构建脚本、初始清单、核对工具与说明 |
| phase2 | 分类整理后的新文件、修改项与校验表。其余未变化文件由此前各卷提供 |
| phase2-safety | 未在旧卷中的临时特效样片 |
| phase3 | 两套处决的版本目录、复剪工具、分类文档、放映室和清单。v156 仍由原始独立卷恢复 |
| phase3-final | 计入独立播放器战场、敌影与备用卡框的最终清单和校验表 |
| manuals | 制作与开发手册、游戏文本专题、更新后的演示入口和校验表 |

各卷独立于游戏发布包。手工恢复整理前的工作区时使用前七卷。恢复当前分类目录优先使用 restore.py，避免直接覆盖旧卷引入已退役的文件。外部 references/、本机安装的软件与游戏、测试副本和大部分渲染缓存不在备份范围内。

## 从处决镜头复剪

复剪从已选原片、关键帧、分层与声音素材开始，工作区选用未占用的名称。无需重新运行生成模型。按[手册](../execution/README.md)准备本机依赖，再在根目录执行。

```powershell
& $py -B tools/execution/astra/rebuild.py astra-recut
if ($LASTEXITCODE) { throw 'Astra 复剪失败' }
& $py -B tools/execution/lord/verify_actor.py
if ($LASTEXITCODE) { throw 'Lord 人物透明层不一致' }
& $py -B tools/execution/lord/rebuild.py lord-recut
if ($LASTEXITCODE) { throw 'Lord 复剪失败' }
```

复剪工作区保留在 build/。普通打包从已核对的影片重新导出游戏媒体流，独立复剪另行核对全部中间剪辑。不要在 v156 的永久目录内运行制作脚本。历史对照的独立制作工具与原始目录结构保存在 [v156 制作包](../execution/v156.md)内。

## 隔离重建

选用一个新名称。核对通过后，工具会在 build/ 内创建独立副本，仅带入构建输入、工具及选定卡面原画。第一次运行不加 `-ReuseSheets`。核对人物和界面制作源时，以下前两条命令另建临时目录并比较输出。

```powershell
& $py -B tools/rig/rebuild.py
if ($LASTEXITCODE) { throw '人物重建失败' }
& $py -B tools/inventory/verify-ui.py
if ($LASTEXITCODE) { throw '界面重建失败' }
& $py -B tools/inventory/check.py --stage rebuild074
if ($LASTEXITCODE) { throw '资产校验失败' }
Push-Location build/rebuild074
try {
    ./tools/game/build.ps1 -ExecutionPython $py
} finally { Pop-Location }
./tools/inventory/compare.ps1 -Rebuilt build/rebuild074/.godot/game-build/skin/GPTRegent
```

使用 PowerShell 7 运行比较工具。它从普通包读取 JSON、DLL 和 Godot 4.5 PCK，默认严格核对 JSON、DLL 内嵌资源和方法体，以及每项 PCK 资源的路径和摘要。0.2.74 还要核对随包解码库和许可。发布时另按[分发说明](../../tools/game/ffmpeg/README.md)随附解码器源码。PCK 的文件排列与对齐、DLL 中的 Git 提交号等会影响整体摘要。保留原发布 ZIP 作为安装依据。

## 战斗资源存储

0.2.71 默认从本次渲染的透明序列生成资源，无需旧包或试验目录。[bake.gd](../../tools/game/bake.gd) 按索引将透明图转为 BC7。[storage.cjs](../../tools/game/storage.cjs) 读取这些数据，压缩后逐项解压比对。Zstd 这一步无损，原图转 BC7 仍沿用原来的编码。

1. 两套人物动作共 42 页，每页独立压缩，保留 2048 × 2048 和原时序。
2. 15 份特效索引的 2,738 张贴图按原顺序合为 133 段，每段原始 BC7 数据最多 3 MiB。索引保留前九列，追加段路径、偏移和段总字节数。星翼与格挡的独立 PNG 不变。
3. [FrameCache.cs](../../src/GPTRegent/FrameCache.cs) 按需创建纹理，优先淘汰最久未使用的项。缓存按 BC7 字节计最多 64 MiB，另保留最多六个打开的段。最后一名储君离开战斗节点时清空。此上限不包括场上精灵仍引用的纹理、人物图集、解压缓冲和引擎开销。

[pack.gd](../../tools/game/pack.gd) 按本轮生成的 `storage/files.txt` 加入压缩资源及索引。[verify-storage.gd](../../tools/game/verify-storage.gd) 独立挂载 PCK，按偏移读回并核对每张贴图的 SHA-256，成功后才更新输出目录。数量以本次输入为准。可查 `skin/storage/groups.json`、`skin/verify.log`。测试包对应目录为 `test/`。

## 0.2.70 历史验收

[处决导出](../execution/review.md#打包前核对)保留两套完整流供复剪核对，打包时仅嵌入稀疏索引、四段 H.264 和对应音轨。四段视频依次为 Astra 207 + 54 帧、Lord 410 + 168 帧。43 帧使用原图插回。两套动作索引应排除 attack 和 skill，白龙迫降的施法帧仍在特效内。旧动作配置列入 source，预览工具按需重建。核对专属动作的取帧、节奏、位置和透明边缘。

## 0.2.69 历史验收

运行上面的比较工具，核对发布包清单、DLL 的 250 项嵌入资源，以及 PCK 的 273 个资源路径和摘要。双套待机与受击、实时攻击与技能、Astra C 专属动作、Lord v333 均随普通构建导出。Astra C 的 alternate/regent-study 贴图在 rooms.ps1 中固定为发布版的 Godot UID，避免新建工程时随机生成不同的导入标识。

## 0.2.67 历史验收基线

用 `check.py --list` 查看当前组数和去重后的文件总数。清单涵盖 95 张选定卡面及其 190 张导出。隔离副本从清单开始，重新渲染两套动作、特效与处决，使用本机 .NET 10.0.405 SDK 和 net9.0 引用包。导入前先生成选人图层，Astra 的 alternate/select 需与六张骨架贴图一起开启 mipmaps。Godot 日志写到构建工作区。

| 对照项目 | 与发布包的比较结果 |
| --- | --- |
| GPTRegent.json | SHA-256 一致 |
| DLL | 239 个嵌入资源、736 个有方法体的方法逐项一致。程序集信息中的 Git 提交号不同 |
| PCK | 2,888 个资源路径及 SHA-256 全部一致。整体文件顺序与对齐不作验收条件 |
| 人物与界面 | 126 项人物输出、47 项界面制作输出、3 张预览、13 项选人文件逐字节一致 |
| 卡面与特效 | 190 张游戏图与总览一致。95 张套框由离线实机重新采集。21 项特效的 29 段演示可完整解码，游戏特效随 PCK 逐项比对 |
| 单人离线 | 独立游戏副本、离线档 40004 核验十种动作、选人、UI、95 张卡图与七星。七星的末敌提前击杀用例单独关闭处决，避免替代正常多段表现 |
| Astra | 129 项输出、四段影片、主声和回星共两条 WAV、353 项游戏流一致。独立检查包含 68 次回星交还 |
| Lord | 八版成片共 3,973 帧、三份 WAV、两份剪辑表和两项游戏导出一致。v156 五条母版与 59 项独立交互核对通过 |
| 未覆盖项 | 真实联机、右侧站位和实体音频设备仍需实测 |

## 保留与清理

- [0.2.74](../../dist/0.2.74/) 为当前普通包，[0.2.71](../../backups/releases/0.2.71/) 供回退，工坊公开条目已上传 0.2.74。各目录包含原始 ZIP 和 SHA256SUMS.txt，后者同时记录 ZIP 与包内各文件的摘要。
- 旧包的清理范围见本机 [构建文件表](../../backups/0.2.67/old-builds.csv) 和 [旧测试副本中的 Mod](../../backups/0.2.67/test-mod-051.csv)。游戏安装目录和存档独立于这些路径。
- 人物、特效、卡面和界面的历史素材、演示与旧实机记录见本机 [退役文件表](../../backups/0.2.67/phase2-retired.csv)。表中记录各文件原路径、摘要与可恢复的备份卷。处决的旧源与演示按 [处决退役表](../../backups/0.2.67/phase3-retired.csv) 逐项恢复。v156、依赖的历史对照片和播放器不在退役范围。
- 迁移素材时，先将选定输入和共享依赖放入新的版本目录，更新脚本、清单和文档。使用独立目录重做并对照。涉及原画、音轨、镜头或合成时，还需验证相应制作流程，保留未验证的原件和指定的永久对照。
