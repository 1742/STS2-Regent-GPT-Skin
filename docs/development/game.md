# 储君游戏接入与回归

[制作流程](README.md) · [资产清单与恢复](assets.md) · [运行代码](../../src/GPTRegent/) · [测试入口](../../tools/game/CombatTest.cs)

当前普通包为 [0.2.76](../../dist/0.2.76/GPTRegent-0.2.76.zip)。[0.2.71](../../backups/releases/0.2.71/GPTRegent-0.2.71.zip) 用于回退，[工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)已上传 [0.2.82 四包](../../build/workshop-082-vfx/SHA256SUMS.txt)，包含落星、陨石、彗星、轰击与打击卡面更新。最低游戏版本为 0.114.0，已在 0.115.0 验证单人和模拟四人选人。真实联机和实体音频设备仍待实测。

## 本机版 0.2.94

[完整四包](../../build/void-094/GPTRegent-0.2.94.zip) · [20 项校验](../../build/void-094/SHA256SUMS.txt) · [悬停表情](../expressions/README.md)

- 沿用 v093 的人物与场景输入。运行 `./tools/game/build.ps1 -VoidLord -ReuseSheets` 输出到 build/void-094。与 0.2.93 相比只更新人物 DLL 与四份版本清单。
- 加 `-Smoke` 构建隔离测试包。设置 `GPT_REGENT_VOID=1`、`GPT_REGENT_GUARD_CAPTURE=1`、`GPT_REGENT_NO_JPG=1`、`GPT_REGENT_TRIGGER=hover`，运行 `./tools/game/smoke.ps1 -TestFolder void-094`。检查打出创世纪前后的人物与手牌悬停。清除触发变量后重复运行可检查连牌、回合切换与清场。
- 使用 `./tools/game/wardrobe/install.ps1 -QuietLord -CheckOnly` 核对 ZIP。关闭游戏后去掉 `-CheckOnly` 从 0.2.93 升级。备份在 backups/installations/before-094-hover，回退使用 `./tools/game/wardrobe/install.ps1 -QuietLord -Rollback`。

## 本机版 0.2.93

[四包 ZIP](../../build/void-093/GPTRegent-0.2.93.zip) · [20 项校验](../../build/void-093/SHA256SUMS.txt) · [选效与长连段](../vfx/void-lord.md#selection)

- 在仓库根目录运行 `./tools/game/build.ps1 -VoidLord -ReuseSheets`，输出到 build/void-093。先从 [v093 原件](../../assets/character/lord/void/v093/README.md) 生成角色与场景输入，核对脚本指纹和辅助图层 SHA-256 后复用验收版。无需预先生成其他版本的 build 目录。
- 去掉 `-ReuseSheets` 可从绘图脚本完整重绘。脚本有变化时即使指定复用，也会按新指纹生成或读取对应缓存。重绘只写 build，正式验收的 base/ink.bin 与 ink.json 需成对维护。Chrome 光栅化可能有微小差异，本次隔离重绘在 Iterate 的第 457 和 458 帧共差 3 个索引像素。复用验收图层后 PCK 与本机 0.2.93 一致。
- 加 `-Smoke` 构建隔离包，设 `GPT_REGENT_VOID=1`、`GPT_REGENT_GUARD_CAPTURE=1`、`GPT_REGENT_NO_JPG=1` 后用 `./tools/game/smoke.ps1 -TestFolder void-093`。新测试检查 2,000 轮选效、6 种前序对应的优先项、三组技能类作图、回合切换和清场。不要把 Smoke 包装入 Steam。
- 加 `GPT_REGENT_LONG_HITS=1` 并给上述测试命令加 `-CaptureFrames`。两只敌人各 1,200 血，星尘用 50 星、辐射 50 波、连续三张天际钻头各用 25 能量。每张后接打击。检查 300 个伤害落点、含格挡的伤害总量和三种单体多段各一次。结束后清除长连段开关。[实机节选](../../design/character/void-lord/v093/media/long.mp4)
- 用 `./tools/game/wardrobe/install.ps1 -Chains -CheckOnly` 核对四包。关闭游戏后去掉 `-CheckOnly` 从 0.2.92 安装。备份在 backups/installations/before-093-chains，回退用 `./tools/game/wardrobe/install.ps1 -Chains -Rollback`。只更换人物 DLL 和四份版本清单。

## 本机版 0.2.92

[四包 ZIP](../../build/void-092/GPTRegent-0.2.92.zip) · [20 项校验](../../build/void-092/SHA256SUMS.txt) · [六套草稿](../vfx/void-lord.md#drafts)

- 构建用 `./tools/game/build.ps1 -VoidLord -ReuseSheets`。输出在 build/void-092，人物 PCK 与 0.2.91 相同。0.2.91 构建入口见提交 5a85481。
- 加 `-Smoke` 构建隔离测试版。设 `GPT_REGENT_VOID=1`、`GPT_REGENT_GUARD_CAPTURE=1`、`GPT_REGENT_DRAFTS=1`，执行 `./tools/game/smoke.ps1 -TestFolder void-092 -CaptureFrames`。离线档 40004 连打六组相同的五张打击，第三组后停 2.7 秒，检查六套草稿依次显现。清除 `GPT_REGENT_DRAFTS` 后再跑常规出牌、随机换页和清场。正式包不含固定顺序的测试开关。
- 长连段回归使用相同的隔离测试版。清除 `GPT_REGENT_DRAFTS`，保留 `GPT_REGENT_VOID=1` 和 `GPT_REGENT_GUARD_CAPTURE=1`，加 `GPT_REGENT_LONG_HITS=1` 后运行上面的录像命令。两只敌人各 1,200 血，星尘用 50 星，辐射补至本回合 50 次，天际钻头用 25 能量。每张后接一次打击。三张牌分别核对 50、100、50 次命中及掉血与消耗格挡之和。此次实测三张牌分别造成 250、300、400 点伤害，均不计后接打击。[0.2.92 实机](../../build/void-092/long.mp4)
- `./tools/game/wardrobe/install.ps1 -Drafts -CheckOnly` 校验四包。关闭游戏后去掉 `-CheckOnly` 从本机 0.2.91 安装，备份在 backups/installations/before-092-drafts。只更新人物 DLL 和四份版本清单。回退用 `./tools/game/wardrobe/install.ps1 -Drafts -Rollback`。

## 本机版 0.2.91

[四包 ZIP](../../build/void-091/GPTRegent-0.2.91.zip) · [20 项校验](../../build/void-091/SHA256SUMS.txt) · [实测](live-ink.md) · [作图格式](../vfx/void-lord.md#runtime)

- 构建用 `./tools/game/build.ps1 -VoidLord`，加 `-ReuseSheets` 可复用本版本未过期的图层。游戏包写入 build/void-091。0.2.90 的构建入口对应历史提交 3f750f8。
- 隔离测试用 `./tools/game/build.ps1 -VoidLord -Smoke` 和 `./tools/game/smoke.ps1 -TestFolder void-091`。将 GPT_REGENT_INK_CHECK 指向本版 build/void-091/plates/ink.bin 的绝对路径可检查 579 帧与主作图空槽。清除后用 GPT_REGENT_VOID=1、GPT_REGENT_GUARD_CAPTURE=1 验证实际出牌。仅 Smoke 构建包含计时和固定的失同步种子。不要安装 Smoke 构建。
- `./tools/game/wardrobe/install.ps1 -Live -CheckOnly` 校验四包。关闭游戏后去掉 `-CheckOnly` 从本机 0.2.87 安装，保存 backups/installations/before-091-live。回退用 `./tools/game/wardrobe/install.ps1 -Live -Rollback`。覆盖前和写入后核对 20 项哈希，人物 DLL 与 PCK 要同时更新。

## 本地测试版 0.2.90

[四包 ZIP](../../build/void-090/GPTRegent-0.2.90.zip) · [20 项校验](../../build/void-090/SHA256SUMS.txt) · [作图格式](../vfx/void-lord.md#runtime)

在提交 3f750f8 构建用 `./tools/game/build.ps1 -VoidLord`。中间数据为 build/void-090/plates/ink.bin，压缩后写到 assets/ink.bin，再由 astra.py 拆成 PCK 内的索引和 Zstd 块。加 `-ReuseSheets` 可复用未变的作图，每次仍会解压核对全部像素与元数据。此次直接复用 0.2.89 原始图层。人物包必须成对更新 DLL 和 PCK。用 `./tools/game/wardrobe/install.ps1 -Compact -CheckOnly` 复核四包。安装和回退入口以本机 0.2.87 为基线。

在 0.115.0 隔离副本使用离线档 40004。先构建 `-VoidLord -Smoke`，再将 `GPT_REGENT_INK_CHECK` 设为原版图层文件的绝对路径，运行 `./tools/game/smoke.ps1 -TestFolder void-090`。清除这个环境变量，设 `GPT_REGENT_VOID=1` 和 `GPT_REGENT_GUARD_CAPTURE=1` 后再跑一次验证实战。此次 1,930 帧顺序和 386 次逆向隔帧读取全部与旧版逐字节一致。连续出牌、七组衔接、跨回合及清场通过。

本机单次读取测试包含文件访问、解压和像素还原，不含纹理上传。顺序平均耗时由 0.264 降至 0.251 ms，95 分位由 1.045 升至 1.083 ms，逆向每五帧抽一帧的平均耗时由 0.267 升至 0.504 ms。较大分块能再节省约 2.2 MiB，顺序读取的 95 分位上升到 1.581 ms，因此选用小分块。

## 本地测试版 0.2.89

[四包 ZIP](../../build/void-089/GPTRegent-0.2.89.zip) · [20 项校验](../../build/void-089/SHA256SUMS.txt) · [触发与持续时间](../vfx/void-lord.md#runtime)

运行 `./tools/game/build.ps1 -VoidLord`，输出至 build/void-089。加上 `-Smoke` 构建隔离测试 DLL，配合 `./tools/game/smoke.ps1 -TestFolder void-089` 使用。只在作图素材未变时加 `-ReuseSheets` 复用 ink.bin。四包以校验过的 0.2.86 ZIP 为输入，更新人物 DLL、人物 PCK 与四份清单。两套处决媒体沿用旧包。工坊与 dist 未更换。

[人物包整理](../../tools/game/void/astra.py)保留王城露台、Astra 商店与篝火、手势，去除旧 Lord 选人分层、房间、手势、立绘、常驻星翼和宇宙冷漠旧人物帧。Astra 只保留 Spine 骨骼时钟及锚点，实际人物来自 build/c1-local/c1.bin。旧 Lord 骨架制作记录移到 [历史代码](../../tools/rig/lord-study/LordRig.cs.txt)，不参与编译。旧切换器变体与战斗换装已退役。

0.115.0 隔离副本、离线档 40004 验证选人、四牌分别首发、重复出牌、虚空形态跨回合叠加、移除能力和战后清场。RitsuLib 0.6.28 验证中英文标签与变身开关保存。最低伤害设为 0 测试普通攻击、君王之剑与变身后的致胜攻击。真实联机和第三方切换器旧存档迁移仍待验证。

使用 `./tools/game/wardrobe/install.ps1 -Astra -CheckOnly` 校验 ZIP。移除 `-CheckOnly` 可由已安装的 0.2.87 升级，备份在 backups/installations/before-089-astra，使用 `-Astra -Rollback` 恢复。以下旧版构建记录对应各自当时的提交。

## 试验版 0.2.88

[四包 ZIP](../../build/void-088/GPTRegent-0.2.88.zip) · [20 项校验](../../build/void-088/SHA256SUMS.txt) · [原速实机](../../build/void-088/E2-game.mp4) · [动作对照](../../build/void-088/compare.mp4) · [运行细节](../vfx/void-lord.md#runtime)

当前 `./tools/game/build.ps1 -VoidLord` 输出 build/void-088。沿用 .86 基础包和角色数据。Chrome 读取 rules、relay 和 singularity 等预览源，分别导出绘图层、过渡、命中、草稿和动作数据。ink.bin 共 69,890,250 字节，按帧压缩为索引色。运行时仅读取相应帧，在着色器里按调色板还原。未打包战场截图、敌人或 HUD。默认重新导出，加 `-ReuseSheets` 可复用有效缓存。使用 `./tools/game/wardrobe/install.ps1 -Ink -CheckOnly` 校验。去掉 `-CheckOnly` 从 .87 升级，添加 `-Rollback` 从 .88 回退。试验版尚未覆盖本机 Steam 的 .87，未上传工坊。

隔离副本使用 0.115.0 离线档 40004。通过 `-VoidLord -Smoke` 构建，设置与下文相同的三个测试环境变量，使用 `./tools/game/smoke.ps1 -TestFolder void-088 -CaptureFrames`。测试专用人物包覆盖两组连牌、19 项作图、七种衔接、重复虚空形态、移除能力及胜利清理。[日志](../../.godot/game-build/run-20261230-185626/game.log)记录 2,465 帧。对照剪辑为便于比较按动作重排和变速，完整录像按固定 40 fps 输出。正式四包已回读 20 项。进程退出仍有引擎资源提示，其他站位、长局和联机待核验。

## 本机版 0.2.87

[实机录像](../../build/void-087/E2-game.mp4) · [四包 ZIP](../../build/void-087/GPTRegent-0.2.87.zip) · [ZIP 摘要](../../build/void-087/zip.sha256) · [数学特效](../vfx/void-lord.md#runtime)

`./tools/game/build.ps1 -VoidLord` 生成本机四包，保留 `-LocalWardrobe` 作为同一入口。沿用 0.2.86 的 GPU 人物、缓存和 Theora。保留 [0.2.86 ZIP](../../build/compat086/GPTRegent-0.2.86.zip)、校验表、build/compat086/actors 三份数据、两套 rig、Lord v334 的 dawn.wav 和 .godot/character-check 的 Playwright 环境。[构建](../../tools/game/void/build.ps1)先核对旧包的固定 SHA-256，再从旧 DLL 读取两套处决接触帧。[导出](../../tools/game/void/bake.cjs)使用本机 Chrome 读取 J 的预览资源，写入 E2 原画、24 秒待机位移场、抬腕增量、草稿与拱廊。实机截图和 UI 不进包。正式版 275,190,781 字节，回读 20 项，只变更人物 DLL 和四份清单。

`./tools/game/wardrobe/install.ps1 -VoidLord -CheckOnly` 复核 ZIP。退出游戏后去掉 `-CheckOnly` 安装，添加 `-Rollback` 回退。安装前后核对 20 项，保留 [0.2.86 安装备份](../../backups/installations/before-087-void/)。本机 Steam 已安装 0.2.87。普通发布目录和工坊未更新。

单包回归用 `./tools/game/build.ps1 -VoidLord -Smoke`。设置 `GPT_REGENT_VOID=1`、`GPT_REGENT_OUTFIT=alternate` 或 `lord` 后运行 `./tools/game/smoke.ps1 -TestFolder void-087`。加 `-CaptureFrames` 保存逐帧截图，录制时设 `GPT_REGENT_GUARD_CAPTURE=1` 固定 40 fps。只使用隔离游戏副本和离线档 40004。测试脚本会调节血量、能量、星辉和手牌，结尾清场验证胜利回收。正式版排除这些钩子。

[Lord 日志](../../.godot/game-build/run-20261230-183615/game.log)和 [Astra 日志](../../.godot/game-build/run-20261230-183800/game.log)覆盖两套开局、19 种作图、手动防御、被动得盾、掉血和重复虚空形态。原版层数 2 → 4，测试移除能力后仍保持 E2，胜利时场景与角色节点均释放。Astra 另测铸剑和使用君王之剑。离线进程退出仍有引擎资源清理提示。真实联机、长局、右侧站位和所有逐卡组合待核验。

[正式四包回归](../../build/compat086/void087Release.log)在独立副本使用原生外观设置，通过 12 次换装点击和下一场战斗检查。测试直接赋予能力时仍走原星翼分支，只有实际打出卡牌才进入 E2。隔离目录 0.2.86 → 0.2.87 → 0.2.86 往返各核对 20 项。

## 本机版 0.2.86

0.2.86 的构建步骤对应 Git 版本 `3d1f5d4`，使用该版本的 `./tools/game/build.ps1 -LocalWardrobe`。本机分支使用 [Theora、GPU 人物与特效缓存配置](../../tools/game/wardrobe/release.ps1)，不带 Smoke 或探针。保留 build/c1-local、build/lord-081 两套人物数据和 [0.2.85 回退包](../../build/compat085/GPTRegent-0.2.85.zip)。[打包脚本](../../tools/game/wardrobe/package.py)先校验回退 ZIP，只替换人物 DLL 和四份清单，最后回读全部 20 个文件。[完整四包](../../build/compat086/GPTRegent-0.2.86.zip)共 266,502,412 字节。

旧版换装逻辑在单人战斗准备两套 Motions，共用角色、Spine 时钟、战斗监听和特效。攻击、防御、受击、活动特效或动作队列未结束时暂存点击，回到待机后交接星象仪和立绘。再次点击可撤销请求。本场选择随人物离场清除，不写入原生设置或切换器偏好。联机沿用原有方案。

[预处理](../../tools/game/wardrobe/bake.py)调用本机 Godot，按原有步骤处理 14 张 Astra 贴图和 106 张 Lord 附图，逐张压缩并移除重复载荷。旧版纹理读取复用三组同尺寸解压缓冲区，Lord 保留最近 12 个附图键。[隔离计时](../../build/wardrobe-perf/README.md)中首场两套动作准备由 2,451–2,471 ms 降至 330–405 ms。该计时仅覆盖动作构建，正式包不带计时日志。

0.115.0 离线档 40004 使用正式四包分别从 [Skin Changer 1.0.48 的 Lord 选项](../../build/compat086/reverseRelease.log)及[关闭切换器的 Lord](../../build/compat086/reverseNative.log)开局。两轮各点击按钮 12 次，覆盖连切、取消、打击、防御、受击、剑圣、瞄准、商店与下一场。前者还切过哈基米 0.3.3、游戏默认及 GPT。两轮均未重现旧版抽牌时的三条句柄异常，根因仍未确认。前者进战前记录一次 Invalid Task ID，两轮退出时有引擎资源清理提示。实际长局和联机仍待验证。

游戏退出后运行 `./tools/game/wardrobe/install.ps1` 安装，使用 `./tools/game/wardrobe/install.ps1 -Rollback` 回退。安装脚本直接读四包 ZIP，核对 20 项摘要后只替换 5 项。`-CheckOnly` 可单独检查 ZIP。安装前还会核对现有 0.2.85，保留[完整四包备份](../../backups/installations/before-086-wardrobe/)。已在隔离目录验证 .85 → .86 → .85，往返各 20 项校验通过。未上传工坊。

## 本机版 0.2.85

[四包目录](../../build/compat085/content/)沿用 0.2.84 的卡面、文本、界面 PCK 与人物演出资源。四份清单统一为 0.2.85。在项目根目录运行[正式编译](../../build/compat085/compile.ps1)，用项目 Python 执行[打包脚本](../../build/compat085/package.py)时需使用空的 content 和 ZIP 输出位置。采用 0.2.83 的 Theora、GPU 角色与缓存参数，关闭 Smoke，使用 C1 和 Lord v081 的人物数据。人物 PCK 只增加 [regent.tscn](../../src/GPTRegent/regent.tscn)，274 项资源经读回核对。四包 ZIP 有 20 个文件，261,381,699 字节。

旧版变体声明用显式默认值让 Skin Changer 1.0.48 将 GPTRegent 映射为 Astra，GPTRegent::variant:1 映射为 Lord。不要将枚举值直接当成切换器下标。托管选择与原有 alternateOutfit 分开。战斗中只替换视觉节点时，根据当前玩家重新挂接人物和已有的剑，迁移虚空形态时更新骨骼跟随目标。界面扩展保留原贴图及按钮缓存，离开 GPT 时撤回自身修改，重绘现有手牌。

[隔离验证](../../build/variant-lab/phase2/README.md)覆盖启用及关闭切换器、哈基米 0.3.3、游戏默认和两套衣装。正式包[复测日志](../../build/compat085/releaseBase.log)使用 0.115.0 和离线档 40004，测试探针独立于四包。Astra → Lord → 哈基米 → Astra → 游戏默认，继续并结束回合后检查[第二回合](../../build/compat085/releaseBase-next.png)，7 个检查点通过。引擎退出时仍有资源提示。真实联机和长时间运行待验证。[安装脚本](../../build/compat085/install.ps1)先核对并备份 0.2.84，再替换 7 个变更文件，本机和备份各 20 项校验通过。

## 本机版 0.2.84

[四包](../../build/compat084/content/)以 0.2.83 为基底，仅替换 GPTRegentText 的 DLL、PCK、清单及 GPTRegentUI 的 DLL、清单。两个扩展分别编入 [AppearanceOwner](../../src/GPTRegent/AppearanceOwner.cs)，按切换器的 regent 选择决定是否写入，不依赖人物 DLL。切换器返回空值时让出界面与文本。未启用切换器时沿用独立扩展行为。语言表只在取值时替换，选人介绍框先撤回自身的排版，再判断当前人物。卡图优先级由切换器管理。

0.115.0 离线档 40004，Skin Changer 1.0.48 与哈基米 0.3.3。[旧版](../../build/compat084/before.log)选默认或哈基米仍显示白龙介绍。[新版](../../build/compat084/after.log)两轮切换均通过选人名称、介绍、先古对白、打击牌框、费用角标和正文图标检查。哈基米显示「哈基米」与「群星王座的继承人。」。战斗检查按 GPT 实际材质和纹理对象比对，其他皮肤可自行替换牌框。见[哈基米](../../build/compat084/hajimi.log)、[GPT](../../build/compat084/managed.log)和[关闭切换器](../../build/compat084/native.log)。真实联机未测。

## 本机版 0.2.83

2026-12-28 已将五张防御牌的定稿安装到本机 Steam 游戏目录。只替换了 `mods/GPTRegent/` 下的 GPTRegent.pck、GPTRegent.dll 和 GPTRegent.json。安装后四包共 20 个文件与[构建清单](../../build/defense-083/SHA256SUMS.txt)逐一核对一致，尚未启动本机游戏。工坊保留 0.2.82。

回退到 0.2.82 时先退出游戏，从[安装前备份](../../backups/installations/before-083-defense/)按相对路径恢复上述三个文件，再按备份内的 SHA256SUMS.txt 核对四包。校验清单留在备份目录。

[四包 ZIP](../../build/defense-083/GPTRegent-0.2.83.zip)从已核对摘要的 0.2.82 工坊四包生成。运行 `./tools/vfx/defense/package.ps1` 恢复定稿，按 BC7 和 Zstd 压缩、编译正式人物 DLL、回读 PCK 和 ZIP。输出目录 `build/defense-083` 应为空缺，重建前先保留已有候选。构建脚本只生成本地文件，不会自动安装或上传。

| 项目 | 0.2.82 | 0.2.83 | 增加 |
| --- | ---: | ---: | ---: |
| ZIP 字节 | 244,120,238 | 261,376,105 | 17,255,867 |
| 解压字节 | 252,763,160 | 270,104,480 | 17,341,320 |

20 个文件仅人物包 DLL、PCK、JSON 变化。四组素材在 PCK 内的索引与压缩块分别为粒子墙 3,945,855、铸墙 4,464,261、所向无敌 5,267,766、宇宙冷漠 3,642,862 字节（两套人物 2,409,197，共用护罩及碎岩 1,233,665）。倒映由代码生成。测试入口未编入候选 DLL。

隔离复测使用离线档 40004。宇宙冷漠可用 `./tools/vfx/particle-wall/test-build.ps1 -Cosmic` 与测试目录 `cosmic-writing`，设置 `GPT_REGENT_GUARD=1` 和 `GPT_REGENT_COSMIC=1`。A 版两套均通过手动得盾测试，格挡增加 6，弃牌放回抽牌堆顶，收笔后恢复待机及星象仪。Astra 录制于 142357，Lord 录制于 142422，见[归档](../../backups/production/cosmic-30-20261228/README.md)。

所向无敌双外观复录使用 0.2.83 的 PCK 和同一套角色资源编译的测试 DLL。仅测试 DLL 包含 `CombatTest`。隔离目录为 `.godot/game-build/invincible-083-gallery/GPTRegent`，启动脚本结束后恢复隔离副本原文件。用单独的 PowerShell 会话执行下列命令。固定 40 帧录制按游戏帧号写入时间，避免受抓图耗时影响。

```powershell
$env:GPT_REGENT_GUARD='1'
$env:GPT_REGENT_GUARD_CAPTURE='1'
$env:GPT_REGENT_INVINCIBLE='1'
$env:GPT_REGENT_INVINCIBLE_VOID='1'
foreach($skin in 'alternate','lord'){
    $env:GPT_REGENT_OUTFIT=$skin
    ./tools/game/smoke.ps1 -Game (Resolve-Path build/grip-live/game) -TestFolder invincible-083-gallery
}
```

手动得盾 10，升级牌自动触发后累计 23。虚空形态剩余次数从 2 降为 1，合翼前后持续检查环翼背层与常驻翼是否恰好显示一套，结束后检查星象仪、常驻翼和临时节点清理。见[录制与校验记录](../../backups/production/invincible-live-20261228/README.md)和[收翼半速对照](../../design/vfx/invincible/v002/void-return.mp4)。正式 DLL 编译通过，ZIP 全部 20 个文件已回读校验。

## 工坊版 0.2.82

2026-12-28 本机安装和[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)更新已完成。[Steam 回执](../../build/workshop-082-vfx/steam-confirmation.log)为 ManifestID 884958349828129556。英、简中标题与简介保持不变，四包 252,763,160 字节。只更新人物包的 DLL、PCK、JSON 和卡面包的 PCK、JSON。界面和文本包保留原版本。安装后复核 20 个文件，未启动游戏。

[四包目录](../../build/workshop-082-vfx/content/)以 0.2.81 工坊版为基础，使用正式人物 DLL、三组重新压缩并回读的 BC7 特效和 95 对卡图。回退时退出游戏，从[更新前备份](../../backups/installations/before-082-vfx/)按相对路径恢复变更文件并按该目录 SHA256SUMS.txt 复核。不要将备份清单复制到 mods。

## 0.2.81 构建记录

[定稿目录](../../assets/execution/lord/v334/selected/)包含打包用的 lord.layers 与 lord.start.ogv。复核人物层时，在项目根目录使用制作环境运行 `python -B tools/execution/settlement/layers.py --lord-only build/c1-local/content/GPTRegent/GPTRegent.pck --output build/lord-blade/selected`。输出目录须为新目录，已有目录时先在别处重建再核对。此步骤只取 lord.layers，人物 PCK 由下方构建生成。另用同一 Python 执行 `python -B tools/execution/settlement/landing.py` 重绘 F200–242，保留前 200 帧原始 Ogg 页。复剪输出在 build/lord-blade 下。pack.mjs 直接读取 assets 中的定稿并校验两项摘要。

以 [0.2.80 四包目录](../../build/c1-local/content/) 及同级的 C1 骨架数据为基底，保留 [Lord 连续动作导出](../../build/lord-flow-c1/export/)。在项目根目录依次运行下列命令。第一步生成共用图集、商店和新版人物包，编译隔离测试 DLL。第二步编译不含测试入口的 DLL。最后一步校验两个构建使用相同 PCK，复核与上版的文件差异并回读 ZIP。

```powershell
./tools/rig/lord-study/local.ps1 -Rebuild -Smoke
./tools/rig/lord-study/local.ps1
python tools/rig/lord-study/package.py
```

隔离测试使用 `tools/game/smoke.ps1 -Game (Resolve-Path build/grip-live/game) -TestFolder lord-081`，离线档 40004。测试目录和正式安装目录分开。[本机升级脚本](../../tools/rig/lord-study/install.ps1) 默认从已备份的 0.2.80 升级。加 `-BladeUpdate` 从 before-lord-081-blade 对应的 0.2.81 仅更新人物 PCK 与 lord.start.ogv。关闭游戏后核对 20 项及待替换文件的备份，随后复核所有文件。

## 运行入口

[Skin.Init](../../src/GPTRegent/Skin.cs) 注册选人、房间、牌框和战斗界面。在储君的战斗节点就绪后装配骨架，战斗特效与处决分别监听事件。优先沿用原生节点的挂载、目标位置、朝向与结算。接入新表现时核对以下边界。

| 模块 | 实现和输入 | 验收重点 |
| --- | --- | --- |
| 外观 | [AppearanceSelect](../../src/GPTRegent/AppearanceSelect.cs) 与 [选人导出](../../tools/game/select-animated.cjs) | 首次为 Astra，保存后尊重玩家选择。切换服装、切人再返回时，背景与角色同步，深靛过场 0.52 秒 |
| 商店、篝火、手势 | [RoomSkin](../../src/GPTRegent/RoomSkin.cs) 与 [房间导出](../../tools/game/rooms.ps1) | 两套外观的商店缩放均为 0.306，篝火保持 0.9。多人选择遗物时，手势跟随本机服装 |
| 动作 | [Motions](../../src/GPTRegent/Motions.cs) 与 [透明图集](../../tools/game/motions.mjs) | 待机、受击走实时 Spine。通用攻击和技能用 [实时动作](../../src/GPTRegent/Aim.cs)，专属动作和死亡走图集。复归接实时待机和星象仪。与帝皇蟹相遇时跟随原版转向 |
| 战斗特效 | [BattleEffects](../../src/GPTRegent/BattleEffects.cs) 与 [逐卡映射](../vfx/mapping.md) | 原版伤害、格挡、增益和出牌次数保持一致。检查单体、群攻、重复施放、提前击杀和跨回合打出 |
| 本地化 | [双语表](../../src/GPTRegentText/localization/) 与 [游戏文本](../localization/README.md) | 中英文角色表键集合一致，各有 16 项。先古之民各 34 条，历史线沿用原文 |

## 玩家设置

[SkinSettings](../../src/GPTRegent/SkinSettings.cs) 使用 `user://gpt_regent_settings.json`。统一版将已启用的人物、界面、卡面选项合在 RitsuLib「GPT 储君美化」中。按人物、界面、卡面的顺序由首个已初始化的包注册，文本包没有设置项。各包继续独立读写原配置。界面设置写入 `user://gpt_regent_ui_settings.json`，首次读取旧设置中的 cardFrames 和 combatHud。构建需要其引用程序集，运行时无库也能使用默认设置。独立测试包可以将设置写到测试输出目录。

| 选项 | 默认值与生效时机 |
| --- | --- |
| 自定义卡面（`cardArt`） | 开启。在「卡面」分组切换，重新打开卡牌页面生效。启用 Skin Changer 后由其接管，隐藏此分组 |
| 自定义卡牌框（`cardFrames`） | 开启。关闭后，下次加载卡牌时恢复原版牌框和费用角标。卡面插画和正文图标不受影响 |
| 自定义战斗界面（`combatHud`） | 开启。下一场战斗生效，控制抽牌堆、弃牌堆、消耗堆、能量与星辉计数器和结束回合按钮。关闭后使用原版外观 |
| 替换篝火休息按钮（`restButton`） | 开启。下次进入篝火显示「重置 / Reset」，关闭后沿用原版图标和文字。均由原版结算回血 |
| 战斗悬停、房间悬停 | 均开启，切换时刷新当前悬停 |
| 战斗特效 | 开启，进入下一场战斗时读取 |
| Lord 第二形态（`lordForm`） | 开启，单人且开启战斗特效时生效。进入下一场战斗时读取，含快速闪烁 |
| 单人处决 | 开启，默认按攻击牌（`byCard`）。君王之剑、锻打成型、战火铸就用《碎星开天》，其他用《执月遮幕》。可固定任一演出或关闭。变身后暂停处决 |
| 最低伤害 | 新安装默认 100，已保存的值优先，允许 0 至 500，出牌时读取 |

离线档 40004 已在游戏 0.115.0 上验证两项开关。设置 `GPT_REGENT_SETTINGS=visuals` 检查默认外观，设为 `stock` 检查关闭两项后的原版界面。两轮测试均通过 RitsuLib 读写设置，检查简中和英文标签，并在同一张手牌上切换牌框、重新加载，确认角标随牌框变化且自定义卡画保留。

## 四包测试版

[build.ps1](../../tools/game/build.ps1) 输出四个并列目录。工坊准备目录应只包含这四个目录，不能包含测试探针、第三方 Mod、参考作品或工作区。不要上传本地测试版。各包有独立清单、DLL、PCK 和 512×512 的 `mod_image.png`。游戏详情页通过 `res://<Mod ID>/mod_image.png` 读取导入资源，目录另附原 PNG。切换器隔离未选中的人物或卡面包时，对应图标资源路径可能暂时不可用。

普通构建后用项目 Python 执行 `tools/game/bundle.py .godot/game-build/skin build/local-four`，输出路径必须是新目录。生成四个单包、一个合集和 SHA256SUMS.txt，按白名单收集文件并验证 ZIP。不要对外分发带 COMBAT_TEST 的测试构建。跑 smoke 时先在隔离副本启用待测扩展，smoke 脚本只接管主包。界面开关测试需要同版 UI、RitsuLib，语言测试需要文本包。

### 工坊更新与中英文文案

2026-12-26 [0.2.81 Lord 与多人选人](../../build/workshop-081-lord/workshop.json) 已更新原条目 3854309228，ManifestID 1268161548683483263。以 build/lord-081/content 为基底，只替换正式构建的 GPTRegent.dll。[最终 ZIP](../../build/GPTRegent-0.2.81.zip) 已逐项回读，20 项与本机及上传目录一致。回退本次选人改动时退出游戏，从 [before-081-lobby](../../backups/installations/before-081-lobby/) 恢复人物 DLL，按同目录旧清单核验。工坊上一版保留在 build/workshop-080-c1。重新构建请在独立输出目录执行下方流程，勿覆盖已发布文件。

2026-12-26 [Astra C1](../../build/workshop-080-c1/workshop.json) 已更新原条目 3854309228，ManifestID 4722360582588448830。Steam 客户端回查简中与英文标题、简介均未变。相对 0.2.78 统一设置版仅替换 GPTRegent.dll、GPTRegent.pck 和 GPTRegent.json，四包合计 259,292,452 字节。使用 [C1 专项构建](../../tools/rig/c1-study/local/build.ps1) 和 [README 重建说明](../../README.md)。[清理记录](../../build/workshop-080-c1/cleanup.csv) 列出已删除的中间试稿和过期测试输出。

2026-12-25 [统一设置版](../../build/workshop-078-unified/workshop.json) 已上传至 3854309228，ManifestID 8747381687595015987。正式构建保留 `-p:GpuActors=true -p:GpuFxCache=true -p:Smoke=false`。本机四包与上传目录一致，仅人物 PCK 和人物、界面、卡面三个 DLL 有变动。Steam 客户端查询的简中、英文名称与简介均与上传前一致。

2026-12-24 使用 [上传配置](../../build/workshop-078-portrait/workshop.json) 更新原条目 3854309228，Steam 返回 ManifestID 6202781215268485609。相较[上一版](../../build/workshop-078-compact/SHA256SUMS.txt)仅更换 GPTRegent.pck 与 GPTRegentText.dll。四包同属一个条目，共用一张 image.png 和一份 mod_id.txt。

仅更新内容时，workshop.json 只填双语 changeNote 和原 visibility，省略 title 与 description。上传后分别检查[英文](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228&l=english)和[简中](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228&l=schinese)。[Steamworks 语言规则](https://partner.steamgames.com/doc/api/ISteamUGC#SetItemUpdateLanguage)规定未指定语言时标题与简介默认写入英文。四个 Mod 目录中的 JSON 仍保留各自的游戏内名称与简介。

### 0.2.76 工坊构建

[工坊规则](https://megacrit.com/sts2-mod-rules/)要求可审核的代码。工坊人物包用 Godot 内置 Theora 播放两套处决，从 PCK 加载五份 GDScript。工坊热修将处决最低伤害默认值改为 100，原普通包仍为 0，开发构建仍可测试 H.264。

0.2.76 将 Astra 的 33 张和 Lord 的 9 张命中图并入各自 Q8 正片，星翼与护盾采用 WebP Q90。卡面打包由 [card_pack.py](../../tools/game/card_pack.py) 复用大图 Q94、小图 Q96 的 WebP 数据，保留导入映射。190 张图解码像素逐一比对一致，隔离游戏已打开全部 95 张卡。四包共 243.78 MiB。[本地画质对比](../../build/workshop-075/quality/index.html) · [动态对比](../../build/workshop-075/quality/motion.html)

1. 准备普通四包、Astra 的 H.264 和优化接触帧，以及 [Lord v334](../execution/lord-redesign.md#本机游戏包) 的 `build/lord-v334-local`。用 `python -B tools/game/ffmpeg/workshop.py build/workshop-media` 在新目录生成带脚本的 PCK 和四段 1080p24 Q8 OGV 和两份无损重压 PNG 的 bin。保留独立的实时敌影映射、眼神采样和结算交互。
2. 用 `dotnet build src/GPTRegent/GPTRegent.csproj -c Release -p:Workshop=true "-p:WorkshopMediaDir=$PWD/build/workshop-media" -p:LordMarquee=true -p:OptimizeContacts=true "-p:GameData=$Game/data_sts2_windows_x86_64" --artifacts-path build/workshop-release` 编译。另用 `-p:Smoke=true` 和独立输出目录构建隔离测试版。
3. 工坊 `GPTRegent/` 只放正式 DLL、JSON、图标、带脚本的 PCK 和四段 OGV。保留同级卡面、界面、文本三包，各四个文件。共 20 个文件，不带本机解码库或测试代码。校验摘要放在上传目录外。
4. 本轮在 0.115.0 隔离副本、离线档 40004 下分别验证 Lord 和 Astra 的「七星+」。两套都结算 14 伤害、4 溢出，正常退出并进入奖励。工坊预览 `08-lord.jpg` 使用 Lord 结算实机截图。上传前工作区备份在 [workshop-before-076](../../backups/maintenance/workshop-before-076/)。

工坊构建通过 [workshop_fx.py](../../tools/game/workshop_fx.py) 和 [workshop-fx.cjs](../../tools/game/workshop-fx.cjs) 处理人物 PCK。仅战斗特效分段使用 Zstd 22，每组对比去重和保留重复帧的实际体积，采用较小结果。帧索引保留原始时间、缩放与位置，复用时只共享压缩包内相同的 BC7 字节。保持 3 MiB 分段上限和 64 MiB 纹理缓存。用 Godot 运行 `tools/game/verify-storage.gd`，参数为生成的 PCK 与同目录 `checks.tsv`，后者不上传。

四张星翼图集、星点和前后两张护盾图集从原始 PNG 直接转为 WebP Q90，逐像素核对透明度，加载器同时兼容本地 PNG。BC7 分段已通过 2,738 帧哈希校验。当前使用[同步对比](../../build/workshop-075/fx-lossless/view/index.html)右侧的 Q90 版。

[Astra D 版](../../build/workshop-075/astra-merge/index.html) 为本地工坊默认方案。F172–204 已并入 240 帧 Q8 正片，保留眼神采样。用 `--no-merge-astra` 复现原独立帧方案。

[Lord 并帧对比](../../build/workshop-075/lord-merge/index.html) 的右侧为当前默认版。Lord 正片从 234 帧变为 243 帧，F177 沿用 F176 画面，保留该帧时长和实时投影。用 `--no-merge-lord` 复现独立帧版。两套方案均须配套使用对应的 DLL 与正片。两套并帧版分别通过隔离档 40004 的「七星+」处决和奖励回归。

### 0.2.75 四包离线验收

选人页使用 [AppearanceOwner](../../src/GPTRegent/AppearanceOwner.cs) 反射查询 Skin Changer 的角色提供者和玩家席位。切换器缺席时保留原生换装。只在 GPT 人物生效时将储君选人标题和介绍指向 REGENT 的本地化键，避免前一个皮肤卸载后残留失效键。文本扩展仍独立控制 REGENT 对应的文案，选原版人物时也可使用 GPT 文案。[选人预览](../../src/GPTRegent/Skin.cs) 只挂待机骨架，换装时在淡场中刷新，不初始化战斗事件、处决和悬停。不要通过拦截其他 Mod 的音频、隐藏其菜单或改写切换器配置来处理第三方行为。

隔离实测记录见 `build/cardcompat/`。未装 CZN 兼容补丁时，`beforeSC` 复现海德玛丽切回 GPT 串名，`keysSC` 验证默认人物、海德玛丽、GPT、换装、铁甲战士、返回 GPT 的选人路径，`keysNative` 验证不启用切换器时的换装。`keysOff` 验证关闭文本扩展后切回 GPT 显示原版储君文案。操作下拉框采用选项信号。CZN 侧栏及说明滚动区域仍可能留下，测试用静音驱动，未验证语音和独立兼容补丁。

游戏 0.115.0，离线档 40004。通过保存的 Mod 启用列表和切换器配置启动游戏，创建储君单人战斗，检查手牌、牌框、角标、正文图标、计数器、牌堆和结束回合按钮。单测探针和第三方 Mod 均不在安装包内。

| 组合 | 实测结果 |
| --- | --- |
| 人物、卡面、界面、文本分别单装 | 四轮均进入战斗。人物包单装保留原版界面，界面包单装保留原版人物与卡图。文本包单装两语种各 16 项角色文本和 34 条先古对白匹配 |
| 四包共存 | 四个 512×512 图标资源均可加载。95 张卡刷新成功，95 张大图匹配。小图逐一在等尺寸视口渲染，95 张像素一致。直接读取带 mipmaps 的 GPU 小图会得到不同数据，验收使用视口输出 |
| 切换器 1.0.47、海德玛丽 2.4.2、CZN Core 2.5.4 | GPT 人物配 GPT 卡图、海德玛丽配 GPT 卡图均比对 95 张通过。反向选择 GPT 人物与海德玛丽卡面时 95 张节点跟随选图，「七星」详情同步。界面包可独立启用 |
| 文本冲突 | 只用 PCK 且选海德玛丽时，两种语言各仅 11 项角色文本匹配、先古对白 0 条。调整顺序仍有冲突。独立文本 DLL 在语言刷新前合并两张表，复测两种语言均 50/50。关闭文本扩展后两种语言均无 GPT 覆盖 |
| 不使用切换器 | 海德玛丽配 GPT 卡面、UI 和文本可进入战斗。若两个人物包同时启用，实测出现 GPT 战斗人物配海德玛丽头像，建议只开其中一个人物包 |

本机日志和截图在 `build/cardcompat/`，四包原生组合见 `fAll`，切换器组合见 `finalCross`、`fReverse`、`fManaged`，文本关闭对照见 `fOff`。部分运行记录了 Godot 线程任务或退出时资源未释放的提示，未阻断这些检查。未核验联机、局中热切换或完整通关。

## 独立卡面扩展

单独重打卡面时，先导出 95 对 WebP，再用 [cards.ps1](../../tools/game/cards.ps1) 指定游戏目录 `-Game`、Godot 控制台程序 `-Godot` 和绝对输出目录 `-Work`。主包不依赖扩展。跑 `GPT_REGENT_ART=1` 前，在隔离副本中安装并启用同版扩展，关闭切换器，以检查原生大小图。

- [扩展 PCK](../../tools/game/pack-cards.gd) 包含大图的 Godot 导入映射与纹理、小图 WebP 和 ID 表。切换器 1.0.47 会隔离此包并按卡图分组加载。单独塞入 WebP 文件未被识别。
- [扩展 DLL](../../src/GPTRegentCards/Portraits.cs) 在原生加载时处理小图和详情图。CZN Core 在模型取图后还会写入卡牌节点，扩展在该回调后同步节点。使用切换器时由它处理卡图和详情页。处决取图跟随切换器对 Portrait 的选择。
- [卡面设置](../../src/GPTRegentCards/RitsuSettingsPage.cs) 单独读写 `user://gpt_regent_cards_settings.json`。首次从旧主包迁移 `cardArt`，无记录默认开启。关闭时跳过模型大小图和卡牌节点的全部写入，不强制覆盖其他皮肤。Skin Changer 隔离卡面包时不注册页面，不读取或改写原生偏好。
- 离线档 40004，游戏 0.115.0，海德玛丽 2.4.2，CZN Core 2.5.4。旧主包单装时「七星」为 250×190。两皮肤原生共存时取图仍是 GPT，刷新后节点变为 CZN 的 375×285。使用切换器时旧主包识别为 0 张，扩展为 95 张。测试分开选择人物及卡图，核对模型、卡牌节点和详情页。切换器的 `cards:regent` 只覆盖储君组，完整配置还需 `cards:misc`、`cards:ancients`。
- 实测以切换器保存的配置启动游戏。GPT 和海德玛丽人物各搭配 GPT 卡面，95 张模型纹理解码后逐像素匹配，95 张卡完整执行 `NCard.UpdateVisuals` 后节点纹理与模型一致。「七星」另测详情页，切到海德玛丽图和原版图均可生效。只调用内部 `UpdatePortrait` 时，海德玛丽人物仍可暂时写回 CZN 图，所以验收要看完整刷新后的结果。
- 工坊四包已提交。切换器下拉框的手动操作、局中热切换、联机和处决动画内的卡面仍需玩家回归。

## 卡面、悬停与界面

卡面按 [95 张选版](../cards/catalog.md) 导出 190 张 WebP。每个游戏 ID 对应一大一小两张。调整构图时用 [export.py](../../tools/cards/export.py) 导出，再从 [套框画廊](../../design/cards/index.html) 检查标题遮挡，两张先古牌使用单独的竖幅处理。费用角标、计数器和牌堆图片嵌入 GPTRegentUI.dll，正文图标由 [pack.gd](../../tools/game/pack.gd) 连同导入映射写入 GPTRegentUI.pck。

- 实机核对图鉴、奖励选牌、手牌和详情页。覆盖普通费用、双费用、星辉 X 费，确认正文能量和星辉图标在战斗外也可见。
- 顶栏头像由 `node tools/game/select-portrait.cjs` 从选人 v003 原图同步导出，地图标记用 B。计数器为六瓣星环，费用角标为 Sol 和 Luna。结束回合按钮表现日落月升，消耗堆漩涡顺时针 18 秒一圈。
- 人物血量使用四档分段额度表情。储君篝火回血选项使用亮绿切角卡面，中文显示「重置」，英文显示 Reset。离线测试设置 GPT_REGENT_RESET=1 检查按钮切换与原版回血，另设 GPT_REGENT_HOVER=1 单独检查四档表情。手牌悬停覆盖 26 张，商店与篝火共八张日常插画。切换开关、离开节点或更换房间时旧图应收起。右侧站位仍需复测。

## 战斗表现的验收条件

- 完全格挡不触发受击。破盾与受击共用动作。只有手动打出直接给自己格挡的防御类牌才翻掌，被动与跨回合得盾只表现天球。
- 化龙和复归时，缩小只改变人形比例。正在施放的白龙保留原本大小。检查一次攻击中提前击杀、转身和目标移除。
- 多段攻击按真实命中推进。星尘从第二发开始用实时握拳保持呼吸，七星落点在敌人脚边固定错开。虚空形态独立显示最多四对翼，施放能力时改用无翼人物。
- 君王之剑累计铸造达到 15、30、50、70 时增剑，最多五把。追踪之刃群攻覆盖整个敌方区域，剑圣多段只播放一次演出。其他卡片的动作与特效见 [逐卡表](../vfx/mapping.md) 和 [特效设计](../vfx/README.md)。

## 多人处决测试

[0.2.78 本机四包](../../build/local-078/GPTRegent-0.2.78.zip) · [预判版与实测](../../build/forecast-077/report.md) · [旧版胜利后播放](../../build/coop-077/report.md) · [多人判定](../../src/GPTRegent/CoopExecution.cs) · [共用播放器](../../src/GPTRegent/Execution.cs)

- **安装与回退**　0.2.78 只改动预判测试版四份 JSON 版本清单，20 个文件已与本机安装核对。回退时退出游戏，从[升级前备份](../../backups/installations/before-0.2.78/)恢复四个 Mod 目录。工坊和手动安装请避免加载重复 ID。旧的[胜利后播放方案](../../build/coop-077/report.md)保留用于对比。
- **开启**　本机 0.2.78 的 RitsuLib 设置页「GPT 储君美化 → 处决动画」新增「单人处决」和「多人处决（仅本机）」，对应 `soloExecution`（默认 true）和 `coopExecution`（默认 false）。没有 RitsuLib 时，退出游戏后可在 `user://gpt_regent_settings.json` 中合并这两个布尔字段。需开启战斗特效，动画选择不能为「从不」。最低伤害沿用已保存值，新安装默认为 100。
- **结算时机**　Host 与 Client 都只允许本机储君手动打出的第一遍攻击触发。瞄准动作照常，开启多人处决时延迟本机通用攻击的松手动作。尚在队列中的牌不做击杀判断。轮到该牌时，由 CardPlayStarted 开始跟踪，通常等游戏算好攻击次数后再调用单人预判。彗星等五种提前生成弹道的牌在出牌开始时检查。
- **画面和结算**　预计击杀最后主敌且伤害达标时才用处决接管这张牌的本机动作和特效。不确定时保留普通演出。保留联机原有的动作等待、目标选择、伤害和奖励流程，不增加消息或等待动画的步骤。结算卡按这次出牌的真实命中更新，含溢出。预判后若未击杀、实际伤害不达标或战斗仍继续，则收起演出。后续出牌恢复正常。
- **交互**　保留卡图悬停、点击或 Esc 回星和自动退场。退出房间或返回主菜单时清理演出。动画会接管本机输入，需要玩家操作的领奖和投票仍需本人完成。
- **重建**　使用与工坊 0.2.77 相同的 GPU 人物、特效缓存和工坊 Theora 构建参数。离线档 40004 用独立测试主机和两个角色，第二席位由本机测试代码驱动。探针不进入测试 ZIP。此测试不能覆盖网络延迟、远端客户端或异机同步。

## 单人处决

[制作手册](../execution/README.md) · [离线放映室](../../design/execution/index.html) · [Astra 复剪](../execution/astra-rebuild.md) · [Lord 复剪](../execution/lord-rebuild.md) · [实机回归](../execution/review.md)

[Execution.cs](../../src/GPTRegent/Execution.cs) 在单人模式中只为开启战斗特效且允许处决的玩家预载。只有手动打出的首轮攻击可以启动预判。自动出牌、重复施放、反伤、能力和遗物伤害均不能独立开始演出。最后一名主敌预计会被消灭且伤害达到门槛时触发。比较时累计到致死一段，扣除格挡，计入溢出，群攻不叠加其他目标的伤害。段间状态变化可能造成预判误差，面板以实际结算为准。

### 画面与交互

- [Astra《执月遮幕》](../../assets/game/0.2.65/astra.mp4) 由 [execution.mjs](../../tools/game/execution.mjs) 输出。入场前 27 帧重绘战场透过率，F159–188 合成目标。结算用 32 帧入场、54 帧循环和运行时眨眼，自动退场为 22 秒。
- 普通包中的 Lord《碎星开天》 由 [lord.py](../../tools/game/lord.py) 输出。去掉 v333 开头 8 帧静态预演，白柱调整对应游戏 F247–282，按实机 24 fps 编号。F0–18 用黑白底重绘纸面透过率，F302–343 投射最后目标及其水面倒影，F391 起叠加实战卡图、牌名、回合和伤害，F420 起循环 168 帧，自动退场为 30 秒。
- 两套都可跨服装播放，结算卡图可悬停放大。点击、Esc 和自动退场都应回到实际领奖流程。实机视频含快速闪白。

### 声音与复测

处决期间要同时处理角色、受击、格挡、临时攻击和胜利音效。仅清空攻击命中资源仍会留下受击声。结束后恢复原音乐总线音量和金币音效。检查未触发处决的第一只敌人能正常播放声音。

已有离线测试覆盖双敌、跟随外观、固定演出、阈值相等、跳过、循环、正常退场与实际领取 18 金币。使用 Dummy 驱动核对音频调用。Lord 在关闭同步截图的测试中约 60 fps，543 个源帧无遗漏。不要将同步截图造成的停顿作为正常播放性能。尚未覆盖全部敌人形态和卡名长度，退出时仍有 Godot 资源回收警告。

## 重建当前版本

先按 [清单与隔离重建](assets.md) 恢复本地文件并比对普通包。入口为 [build.ps1](../../tools/game/build.ps1)，可指定 `-Game`、`-Godot` 和 `-ExecutionPython`。普通构建输出到 `.godot/game-build/skin/`，测试构建在 `.godot/game-build/test/`。默认构建和 `-Smoke` 都启用[战斗资源存储优化与读回校验](assets.md#战斗资源存储)。两套处决默认经 [H.264 编码](../../tools/game/h264.py)，本地默认使用 [A 版](../../tools/game/ffmpeg/README.md)，人物包另附 `FFmpeg-source` 目录，包含配套的 `GPTRegentVideo.dll` 和 `FFmpeg-LGPL.txt`。历史版 0.2.73 依赖 Windows x64 的 Media Foundation。仅在相同资产已经完整渲染且本次只改代码时使用 `-ReuseSheets`。

### 离线测试

检查缓存时设置 `$env:GPT_REGENT_STORAGE='1'`，遍历全部特效纹理后继续动作测试。日志应有 `[test] storage verified 2738` 与 `[storage] released bytes=0 banks=0`。更换用例前清空对应变量。

使用离线档 40004。退出正在运行的游戏，先生成普通包，再在同一项目副本构建测试包。项目复用两套隔离环境，版本切换时只准备新的 Mod 包和日志目录。

- `build/grip-live/game` 用于单包回归，是 [smoke.ps1](../../tools/game/smoke.ps1) 的默认游戏目录。缺少副本时会报错，不会回退到 Steam 安装。
- `build/compat086/game` 用于四包、皮肤切换器及其他 Mod 共存测试。沿用对应的探针和设置恢复脚本，保留原有 Mod 和配置。单包回归不能替代四包测试。

```powershell
./tools/game/build.ps1 -Smoke -ReuseSheets
./tools/game/smoke.ps1
```

默认保留 `game.log`、`package.sha256`、统计和用例截图。加 `-CaptureFrames` 录制动作逐帧 JPEG，加 `-KeepPackage` 留下整套测试文件。专门录制防御动作时 `GPT_REGENT_GUARD_CAPTURE=1` 仍启用逐帧图。测帧间隔可显式设 `GPT_REGENT_NO_JPG=1`。按 [CombatTest.cs](../../tools/game/CombatTest.cs) 选择测试条件，检查通过标记和画面。仅将正式包用于安装。

测试时同名原文件暂存于本次 `run-*/original/`，成功或报错都会尝试恢复。强制终止后先核对原文件。运行中的设置与存档可能被写回。

2026-12-30 已对旧的 `run-*/test` 和六个旧游戏目录去重。复现旧脚本前，按需使用 [restore-test.ps1](../../tools/game/restore-test.ps1) 补齐对应目录，例如 `./tools/game/restore-test.ps1 -Name variant-lab` 或 `-Name run-20261228-144558`。旧构建、实录和 MiniMax 输出的保留范围见[本机去重与复剪](assets.md#本机去重与复剪)。

### 连续出牌性能对照

本机测试版沿用 0.2.76 四包、Lord v334 和 Theora。人物动作画布仍为 592 × 664，保留所有采样时刻和双线性过滤。起手通过 [PrimeOrb](../../src/GPTRegent/Instrument.cs) 求骨骼与掌心位置，首次显示才绘制全图。[Canvas](../../src/GPTRegent/Canvas.cs) 对每个采样起点保留一位标记，只有相邻四个纹素全部透明才跳过插值。Astra 新增 1 MiB 索引，Lord 约 1.58 MiB。同一套骨架共享索引，特效缓存仍为 64 MiB。

[性能探针](../../tools/game/CombatPerf.cs) 仅编入 Smoke 构建。按上节使用隔离游戏副本与离线档 40004。设置 `GPT_REGENT_PERF=1`、`GPT_REGENT_NO_JPG=1`，分别用 `GPT_REGENT_OUTFIT=alternate` 和 `lord` 运行。测试包与普通包分目录生成，使用相同的主包资源，保持其他三包、分辨率、速度与渲染后端一致。结束后清除测试环境变量。对照版使用改动前的 Aim、Canvas、Instrument、Constellation，并在相同位置保留两处计时代码。

- 固定种子 GPTIDLE，与盛碗虫战斗。先测单个角色，再让第二套独立骨架同步播放同一手牌动作。只有一名玩家进入结算，第二套只增加角色渲染负载。每场景先预热 4 张牌，再测两批各 8 张「打击」「崇拜」交替出牌。每批检查扣血 24、星辉增加 8、动作回到待机。保留每批最后一张牌之后的 1.2 秒恢复时间。
- 仅在计时测试进程中设 60 FPS 上限，退出测试恢复。检查日志 `[test] perf passed` 与 `capChanges=0`。排除测量中因窗口焦点切换改变帧率上限的轮次。
- 按 `perf.csv` 中的 actors 和 batch 分组，组内相邻 t_us 相减得到帧间隔，禁止跨批相减。begin_us 为本帧全部新动作的起手时间，present_us 为全部实时动作绘制与纹理提交的主线程耗时。除以 starts 和 draws 可得到对应单角色均值。样本在内存中收集，结束后写盘。
- [本机报告](../../build/performance-076/report.md) · [帧间隔与耗时](../../build/performance-076/summary.csv) · [动作逐像素比对](../../build/performance-076/pixels.log)。离线双角色数据不能估算网络等待或其他 Mod 的耗时。

### GPU 人物绘制测试

在 0.2.76 四包、Lord v334 的人物 DLL 构建参数上追加 `-p:GpuActors=true`，输出到独立的 artifacts 目录。只有测试探针构建追加 `-p:Smoke=true`。普通构建不启用 GPU 分支。沿用原 PCK、四段 Theora 和其他三包，避免覆盖发布包和本机安装。

- [人物接入](../../src/GPTRegent/Aim.cs) 保留骨骼、变形、瞄准、动作时序与星象仪位置。CPU 将三角形和线段按原有顺序分配到 8 × 8 像素的小块。[计算着色器](../../src/GPTRegent/ActorShader.cs) 逐像素完成预乘透明度双线性采样、同部件遮挡、衣摆裁切、姿态混合与星光。输出仍为 592 × 664 RGBA8，交给原人物、投影和轮廓精灵使用。待机、受击的实时 Spine 与其他序列、特效和处决沿用原路径。
- [设备管理](../../src/GPTRegent/ActorGpu.cs) 只在游戏的主渲染设备和渲染线程上工作。同一骨架共享图集和管线，每人持有独立的指令、索引和输出。图层离树时释放，最后一个使用者释放共享项目。日志应有 `[gpu] actor ready` 和 `[gpu] actor released`。没有相应渲染能力、线程不匹配或初始化和提交抛错时使用 CPU，并记录 `[gpu] CPU fallback`。
- 沿用上节的性能测试，CPU 组用上一版优化 DLL，GPU 组还应排除回退。正常绘制和计时都不回读纹理，present_us 只覆盖主线程准备和提交。另开离线进程单独设置 `GPT_REGENT_PIXELS=1`，不设 `GPT_REGENT_PERF`。双外观各运行一次，检查 `[test] pixels passed` 与 pixels.csv。每套外观分别渲染 785 帧 CPU 和 GPU 动作，逐帧核对相位、星象仪位置与 RGBA，容差为每通道 1 级。
- [实机报告](../../build/gpu-076/report.md) · [对照数据](../../build/gpu-076/summary.csv) · [样本统计脚本](../../build/gpu-076/stats.py)。

### GPU 人物与特效缓存测试

工坊 [0.2.77 四包](../../build/local-077/GPTRegent-0.2.77.zip) 沿用此配置。2026-12-23 使用原包更新条目 3854309228，逐项核验 [20 个文件](../../build/workshop-077/SHA256SUMS.txt)，人物 DLL 没有多人处决和测试探针。保留[上传前工作区](../../backups/maintenance/workshop-before-077/)。重建 0.2.77 使用提交 `a9058ee` 及其四份清单，在上方 0.2.76 工坊构建第 2 步追加 `-p:GpuActors=true -p:GpuFxCache=true -p:Smoke=false`，使用独立输出目录。现行源码是本机 0.2.78。


沿用上一节的四包构建，人物项目同时指定 `-p:GpuActors=true -p:GpuFxCache=true`。测试 ZIP 使用 `-p:Smoke=false`。不要替换工坊、dist 或上一版测试包。普通构建不带这两个测试开关。只启用 `GpuActors` 可以重建上一版 GPU 配置。

- [FrameCache](../../src/GPTRegent/FrameCache.cs) 的纹理上限为 96 MiB，最多保留 12 个打开的解压分段。所有人物共享，仍按需打开和淘汰。PCK、BC7、分段布局、动画时序和特效内容不变，没有后台预读。未启用 `GpuFxCache` 时保留 64 MiB 和 6 个分段。
- [选型记录](../../build/fx-perf-076/report.md) 比较了容量、分段数量和后台预读。验证新包时使用离线档 40004 与独立游戏副本。Smoke 构建跑双外观十动作，另用 `GPT_REGENT_STORAGE=1` 验证全部特效纹理与清理。ZIP 内普通 DLL 用独立探针验证运行时容量、GPU 绘制和连续混合出招，探针不装入 ZIP。
- [实机报告](../../build/gpu-fx-076/report.md) · [统计表](../../build/gpu-fx-076/summary.csv) · [包内文件哈希](../../build/gpu-fx-076/SHA256SUMS.txt)。

### 联机待实测

使用普通包，记录主机与客机的游戏版本、安装情况和双方实际画面。多名储君同场可能串特效，需要重点核对。

| 待测场景 | 核对内容 |
|---|---|
| 主机、客机分别使用储君 | 双方看到的出牌者、目标和结算一致，远端动作无漏播或重复 |
| 两名储君交替或连续出牌 | 各自的星象仪、人物动作和仆从反馈互不干扰 |
| 队友支援、格挡和受击 | 出牌动作归出牌者，反馈归实际受益者或受击者。完全格挡不触发受击 |
| 倒地、复活、切换战斗房间 | 消散只播一次，恢复后人物、阴影和星象仪正常，无旧节点残留 |
| 仅一端安装普通包 | 验证能否加入、正常出牌和完成结算，记录双方实际显示差异 |
