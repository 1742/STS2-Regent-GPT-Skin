# 本机参考与历史试作

[工程目录](README.md) · [资产恢复](assets.md) · [逐文件迁移表](../../backups/maintenance/references-20261222/moves.csv)

[Claude 愚者皮肤](claude.md)的原始包、解包资源和反编译代码单独保存在同级目录 [地方法](../../../sts-2-fool-claude-skin-references/)，需单独备份。实机截图、拆帧和动作对照仍在本项目。其余参考按画面和用途归类。原版、其他作品及同屏对照留在本机 `references/`，不进入发布包。单独展示本 Mod 的实机截图和视频放在 `design/`，原图和制作输入放在 `assets/`。`studies/` 下是历史试作，当前选版以 [inventory](../../tools/inventory/) 为准。

## v093 选版归档

旧版试作的原路径见[归档清单](../../backups/production/lord-093/retired.sha256)。下表记录当时的迁移数量，链接指向现存位置。

## 2026-12-22 整理结果

| 去向 | 文件数 | 内容 |
| --- | ---: | --- |
| assets | 38 | [卡面 v001 试作与工作流](../../backups/production/lord-093/retired/assets/cards/studies/v001/)、[Astra A、B 两稿](../../backups/production/lord-093/retired/assets/character/astra/battle/studies/)、人物和界面试稿、悬停原图 |
| design | 443 | [房间对照](../../design/character/rooms/lineup-c.png)、[画风比较](../../backups/production/lord-093/retired/design/character/studies/style/compare.png)、[动作帧](../../design/character/studies/motion-067/)、[悬停录像](../../design/expressions/hover-bubble/)、[表情框初选](../../backups/production/lord-093/retired/design/expressions/frame-study/index.html)与 [A2 试选](../../backups/production/lord-093/retired/design/expressions/frame-study/a2/index.html)、[卡面](../../backups/production/lord-093/retired/design/cards/studies/)和 [UI](../../backups/production/lord-093/retired/design/ui/studies/) 检查图 |
| references 内归组 | 118 | 初次归组包括打击与动作对照、[锤击](../../references/hammer/)、[处决拆帧](../../references/execution/claude/boards/)及原版卡面、手势和选人参考。后续清理见下文 |
| build | 202 | 旧浏览器测试配置 8.33 MiB，迁移后已全部删除 |
| backups | 28 | [原样归档](../../backups/maintenance/references-20261222/retired/)的 C 稿副本、8 个握姿试验文件和 19 个旧卡面脚本与日志 |

## 早期打击和动作对照清理

按用户决定，打击 v009–v021 和八张动作对照 GIF 只保留 Claude 画面。已删除 99 个混合对照文件及本次迁移备份中的对应副本。以下五个文件是这一批保留的参考。

- [出牌](../../references/strike/claude-play.mp4)与[命中](../../references/strike/claude-hit.mp4)各 124 帧、60 fps，取自 v021 下半画面。另保留原始[打击光效分解图](../../references/strike/claude-light.png)。
- [站姿](../../references/astra-claude-motion/claude-stance.png)取自 v018 左侧，原 192 帧相同。[待机](../../references/astra-claude-motion/claude-idle.gif)取自 v021 左侧，保留三次重复中的一个完整循环，160 帧、8 秒。四个提取结果均逐帧核对过解码后的像素。

## 哪些还要留

- **可省的副本。** 原 `style-lineup/astra/C.png` 与[战斗 C 稿](../../assets/character/astra/battle/style-c/source/idle.png)摘要相同。画风对照脚本已改读战斗原图。商店和人物展示仍有各自的清单路径，保留原位。
- **已归档的旧工具。** 握姿试验有旧版实现和固定测试目录，当前流程见 [aim](../../tools/aim/) 和 [orbits](../../tools/orbits/)。早期卡面脚本涉及已撤下的编号文档、旧画廊、特定任务队列和日志。只在复盘对应试作时取回，不要在现行工作区批量执行。
- **仍有读取方。** [动作研究页](../../references/astra-claude-motion/index.html)保留两套人物的混合对照。受击比较读取迁出的 51 张 Astra 帧，研究页生成器还读取 201 张待机帧。Claude 帧仍供攻击、待机和受击研究使用。整页重做还需要旧普攻和技能缓存，现有 `frames.js` 要保留。
- **旧卡面工作流。** 9 份 JSON 中有 7 份按文件名引用 [style.png](../../references/card-study/v001/style.png)，其中两份还引用 [original.png](../../references/card-study/v001/original.png)。复盘时从本机参考区提供这两张外部输入。旧生成脚本依赖当时的目录和模型，没有重新跑生成。
- **其他外部参考。** 原版解包与反编译工程的 C# 文件只有部分内容相同，不能整目录去重。`Tibo.jpg` 的具体用途未确认，保留原位。

## 核验与恢复

829 个文件移动后逐一核对原始 SHA-256。随后修正两份表情框生成器和两张 HTML 的相对路径。隔离重建的 116 张表情框 PNG、252 张动作帧、三张画风对照和房间对照均与原图一致。受击比较可生成，悬停录像和房间对照已加入当前预览清单。

用[迁移表](../../backups/maintenance/references-20261222/moves.csv)查询初次迁移路径和摘要。已删除的 202 个缓存文件和 99 个混合对照只留表中记录，恢复时跳过。`claude-light.png` 已从 v009 移到 strike 根目录。四个新提取的文件需随本机参考另存。[原件包](../../backups/maintenance/references-20261222/originals.zip)保留 503 项，另有[房间生成脚本原件](../../backups/maintenance/references-20261222/room-preview.original.mjs)。28 个归档文件在 retired 下保留原目录结构。

恢复时先解到独立目录，再按表核对。要恢复整理后的布局，按 destination 放回素材。旧的 `backups/references-20261222/` 前缀现为 `backups/maintenance/references-20261222/`。最后解开[改好路径的本机脚本和页面](../../backups/maintenance/references-20261222/updated-scripts.zip)。跨盘备份时另带这份本机归档和未进清单的试作。
