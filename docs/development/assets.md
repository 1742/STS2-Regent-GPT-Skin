# 资产清单与恢复

[项目入口](../../README.md) · [当前清单](../../assets/catalog.json) · [核对工具](../../tools/inventory/) · [游戏接入](../09-game.md)

项目按单项美术定稿选版。安装包版本由 [GPTRegent.json](../../mod/GPTRegent.json) 决定。当前 0.2.67 的选版入口为 `catalog.json` 的 `current`。`assets` 兼容处决登记脚本及其引用。完整的旧版登记表保存在 assets 备份卷。制作入口见[分类演示](../../design/index.html)、[制作流程](../05-workflow.md)和[目录约定](../06-project-layout.md)。

## 找到制作资产

| 清单 | 制作内容 | 重新制作时要留意的输入 |
| --- | --- | --- |
| [人物](../../tools/inventory/character.json) | [双套人物、动作、房间与手势](../character/README.md) | 外观各自保存战斗、绑定和动作版本。星象仪、白龙和手型在 shared。手势仍读取 tools/vector/knot.path |
| [特效](../../tools/inventory/vfx.json) | [战斗特效与逐卡映射](../vfx/README.md) | 共用场地、七星、白龙和君王之剑等按效果定稿。poses.png 与六张 idle 图集保留原始输入，当前人物重绘与其不同 |
| [卡面](../../tools/inventory/cards.json) | [原画与套框](../cards/README.md) | 按游戏 ID 选 95 张原画。版本、裁切参数、套框文件名在同一张表。普通构建会重新导出 190 张 WebP |
| [界面](../../tools/inventory/ui.json) | [选人](../select/README.md)、[UI](../ui/README.md) 与 [悬停](../expressions/README.md) | 选人场景以外观和版本区分，保留背景、图层、着色器和纹理参数。悬停原画和套框分开 |
| [处决](../../tools/inventory/execution.json) | 镜头、剪辑、声音、动态战场、结算和回星 | Astra 读取 0.2.52 战场及 v005 的 lower.mp4。Lord 读取 v156 母片、v309 剪辑表、v312 声轨、v314 图层、v323 与 v332 影片等 |
| [工程与发布](../../tools/inventory/project.json) | 运行代码、编译入口、实机样片与发布展示 | 普通包和测试包使用不同的编译条件。不得发布包含 CombatTest 的测试包 |

每组以仓库根目录为起点。多个组共用同一文件时，只存一份摘要。

- `build` 为游戏打包所需输入，包含本地依赖。部分文件属于制作流程的导出结果。
- `source` 为进一步修改和重做所需的原始素材、时间表、分层文件与参考设置。
- `tools` 为制作工具、程序绘制逻辑、着色器和运行接入代码。
- `preview` 为视觉审查入口。完整演示还可能需要其他历史素材。
- `references` 和 `review` 标明外部参考、永久对照和需要人工复核的范围。这两个字段本身不展开到校验表。未列入校验表的文件仍可能是复剪输入，不能据此直接删除。

## 核对文件

以下命令从仓库根目录运行，需要 Python 3.11 或更高版本。打包还使用 Pillow、PyAV、OpenCV、NumPy、SciPy、imageio-ffmpeg、Node.js、Godot 4.5.1 Mono、支持 net9.0 的 .NET SDK、游戏程序集与 RitsuLib 编译引用。保留本地的 `.godot/rig-analysis/` 与 `.godot/lord/py/`。前者含 Spine、Canvas、FFmpeg 和 GIF 工具，后者含 OpenGL 合成依赖。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/inventory/check.py --list
& $py -B tools/inventory/check.py
```

第一条检查各组路径和卡面选版，第二条逐项核对 [SHA-256](../../tools/inventory/files.sha256)。清单同时检查每张原画与 [卡面选版表](../../tools/inventory/cards.json) 的版本、游戏 ID、套框和 190 张大小图文件名。通配符新增或减少匹配项也会报告变化。只有确认新资产和清单均正确并已备份时才使用 `--record` 写入新基线。

## 从备份恢复

本机 [备份目录](../../backups/0.2.67/) 和 [普通包目录](../../dist/) 由 Git 忽略。备份与工程位于同一磁盘，可用于撤销本次整理，无法防范整盘故障。恢复时使用一个尚不存在的目录。

```powershell
& $py -B tools/inventory/restore.py build/restored
```

恢复程序根据校验表从本地 ZIP64 分卷中提取匹配项，核对卷清单与每个写入文件的摘要，遇到已有目标目录会停止。若使用另一份本地快照，追加 `--backup <快照目录>`。恢复范围是当前清单，校验表本身不会递归包含自身。独立核验时将 files.sha256 一并复制到目标目录的 tools/inventory/。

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

各卷独立于游戏发布包。手工恢复整理前的工作区时使用前七卷。恢复当前分类目录优先使用 restore.py，避免直接覆盖旧卷引入已退役的文件。外部 references/、本机安装的软件与游戏、测试副本和大部分渲染缓存不在备份范围内。

## 隔离重建

选用一个新名称。核对通过后，工具会在 build/ 内创建独立副本，仅带入构建输入、工具及选定卡面原画。第一次运行不加 `-ReuseSheets`。核对人物和界面制作源时，以下前两条命令另建临时目录并比较输出。

```powershell
& $py -B tools/rig/rebuild.py
if ($LASTEXITCODE) { throw '人物重建失败' }
& $py -B tools/inventory/verify-ui.py
if ($LASTEXITCODE) { throw '界面重建失败' }
& $py -B tools/inventory/check.py --stage verify067
if ($LASTEXITCODE) { throw '资产校验失败' }
Push-Location build/verify067
try {
    ./tools/game/build.ps1 -ExecutionPython $py
} finally { Pop-Location }
./tools/inventory/compare.ps1 -Rebuilt build/verify067/.godot/game-build/skin/GPTRegent
```

使用 PowerShell 7 运行比较工具。它从普通包读取 JSON、DLL 和 Godot 4.5 PCK，核对 JSON 摘要、DLL 内嵌资源和方法体，以及每项 PCK 资源的路径和摘要。PCK 的文件排列与对齐、DLL 中的 Git 提交号等会影响整体摘要。保留原发布 ZIP 作为安装依据。

## 0.2.67 验收基线

63 组制作清单共 2,673 个去重项，涵盖 95 张选定卡面及其 190 张导出。隔离副本从清单开始，重新渲染两套动作、特效与处决，使用本机 .NET 10.0.405 SDK 和 net9.0 引用包。导入前先生成选人图层，Astra 的 alternate/select 需与六张骨架贴图一起开启 mipmaps。Godot 日志写到构建工作区。

| 对照项目 | 与发布包的比较结果 |
| --- | --- |
| GPTRegent.json | SHA-256 一致 |
| DLL | 239 个嵌入资源、736 个有方法体的方法逐项一致。程序集信息中的 Git 提交号不同 |
| PCK | 2,888 个资源路径及 SHA-256 全部一致。整体文件顺序与对齐不作验收条件 |
| 人物与界面 | 126 项人物输出、47 项界面制作输出、3 张预览、13 项选人文件逐字节一致 |
| 卡面与特效 | 190 张游戏图与总览一致。95 张套框由离线实机重新采集。21 项特效的 29 段演示可完整解码，游戏特效随 PCK 逐项比对 |
| 单人离线 | 独立游戏副本、离线档 40004 核验十种动作、选人、UI、95 张卡图与七星。七星的末敌提前击杀用例单独关闭处决，避免替代正常多段表现 |
| 未覆盖项 | 处决按现有输入参与打包，原始镜头复剪与旧源清理单独处理。联机、右侧站位和实体音频设备仍需实测 |

## 保留与清理

- [0.2.67](../../dist/0.2.67/) 为本机普通包，[0.2.66](../../dist/0.2.66/) 供回退，[0.2.61](../../dist/0.2.61/) 对应工坊私密发布。各目录包含原始 ZIP 和 SHA256SUMS.txt，后者同时记录 ZIP 与包内三文件的摘要。
- 旧包的清理范围见本机 [构建文件表](../../backups/0.2.67/old-builds.csv) 和 [旧测试副本中的 Mod](../../backups/0.2.67/test-mod-051.csv)。游戏安装目录和存档独立于这些路径。
- 人物、特效、卡面和界面的历史素材、演示与旧实机记录见本机 [退役文件表](../../backups/0.2.67/phase2-retired.csv)。表中记录各文件原路径、摘要与可恢复的备份卷。处决共用路径由 project.execution-references 和处决清单保护。
- 迁移素材时，先将选定输入和共享依赖放入新的版本目录，更新脚本、清单和文档。使用独立目录重做并对照。涉及原画、音轨、镜头或合成时，还需验证相应制作流程，保留未验证的原件和指定的永久对照。
