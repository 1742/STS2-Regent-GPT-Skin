# 制作流程与工程结构

[项目入口](../../README.md) · [分类演示](../../design/index.html) · [资产校验与恢复](assets.md) · [游戏接入与回归](game.md)

## 修改一项定稿

1. 打开对应的制作手册，先看画面目标、运行边界和参考。用清单确认原稿、共用输入、生成工具与验收样张。保留原稿和已选导出，试作放在独立目录。
2. 按单项资产版本建立候选，在实际显示尺寸检查。人物看轮廓、衣摆和衔接，特效看前后遮挡、命中节奏和清场，卡面看手牌与套框，界面看状态和交互。处决另见[导演手册](../execution/README.md)。
3. 只把选定输入放进版本目录。记录来源与制作参数，更新生成器、运行引用、演示入口和清单。按[恢复手册](assets.md)在隔离目录重新制作，比较输出，并执行受影响的离线测试。
4. 变更定稿时，保留旧摘要与备份。新清单能恢复、依赖检查通过且已核实预期差异后才替换基线。确认没有其他类别使用旧文件，再移出旧版。文档描述当前做法、判断依据与尚未覆盖的场景，测试过程留在本机验收目录。

## 版本和路径

安装包版本以 [GPTRegent.json](../../src/GPTRegent/GPTRegent.json) 为准。人物动作、插画、特效和界面对象分别按定稿版本编号，不能从安装包版本推断。游戏资源名由原版节点和运行代码决定，移动制作文件时保持游戏路径、角色 ID 与存档选项稳定。

| 目录 | 职责 |
| --- | --- |
| [assets](../../assets/) | 按类别、外观或效果、单项版本组织。原画放 source，导出放 export，绑定和取帧参数随定稿。卡面大小图集中在 cards/game，供卡面扩展与结算共用 |
| [design](../../design/index.html) | 按人物、特效、卡面、选人、UI 和悬停查看设定、预览与实机留样。[处决放映室](../../design/execution/index.html)收录 Astra 与 Lord v334 剪辑、Astra 实机录像和 Lord v333 旧版对照 |
| [references](../../references/) | 本机外部参考、原版研究和含外部作品的混合对照。纯 Mod 试稿放 assets，效果预览放 design，缓存放 build。见[整理记录与旧路径查询](references.md) |
| [GPTRegentCards](../../src/GPTRegentCards/) · [GPTRegentUI](../../src/GPTRegentUI/) · [GPTRegentText](../../src/GPTRegentText/) | 独立卡面、界面和文本扩展，各自有清单与运行入口 |
| [tools](../../tools/) | `rig` 制作人物，`vfx` 制作特效，`cards` 导出卡面，`execution` 复剪处决，`game` 导出、合包和测试。`inventory` 存选版、摘要与恢复工具 |
| [GPTRegent](../../src/GPTRegent/) | 人物接入、Godot 资源与配置。双语表随 GPTRegentText 源码维护。两套服装共享角色和玩法，外观选择联动选人、战斗、房间与手势 |
| [build](../../build/) | 新建的隔离工作区和试渲染。常规合包使用当前工作区的 `.godot/game-build/` |
| [dist](../../dist/) | 当前发布包及摘要。回退包见 [backups/releases](../../backups/releases/) |
| [backups](../../backups/README.md) | 按工程快照、历史发布、安装副本、制作归档和整理记录分类。[恢复方法](assets.md#从备份恢复) |

## 发布边界

- `.gdignore` 控制 Godot 扫描，`.gitignore` 控制版本跟踪。原画、媒体和本地依赖还需要独立备份，单独克隆不能复现所有内容。
- [项目文件](../../src/GPTRegent/GPTRegent.csproj) 规定 DLL 嵌入资源，[打包脚本](../../tools/game/pack.gd) 规定 PCK 路径。修改骨架、纹理或帧表时重新导出整组。按稳定游戏 ID 绑定卡图与特效，避免依赖翻译。
- 普通包只分发同名 JSON、DLL、PCK 三件。带 `COMBAT_TEST` 的 DLL 只用于[隔离回归](game.md#离线测试)。禁止把参考作品、临时产物、调试脚本或备份混入发布包。

## 按任务找资料

| 任务 | 手册 | 本地研究素材 |
| --- | --- | --- |
| 角色设定与动作 | [人物](../character/README.md) | [原版场景与图集](../../references/game-assets/) · [原版代码](../../references/game-source/) |
| 战斗特效 | [效果制作](../vfx/README.md) · [逐卡表](../vfx/mapping.md) | [原版行为](../../references/game-source/) · [实机样本](../../references/claude-exhibition/) |
| 插画与牌框 | [卡面](../cards/README.md) · [UI](../ui/README.md) | [卡面研究](../../references/card-study/) |
| 选人、表情与房间 | [选人](../select/README.md) · [悬停](../expressions/README.md) · [房间](../character/rooms.md) | [Claude 样本分析](claude.md) |
| 游戏文本 | [角色与事件](../localization/README.md) · [先古之民](../localization/ancients.md) | [原版文本表](../../references/game-assets/localization/) · [事件逻辑](../../references/game-source/MegaCrit.Sts2.Core.Models.Events/) |

## 本机参考边界

Claude 愚者皮肤的[原始包](../../../sts-2-fool-claude-skin-references/claude-original/)、[资源](../../../sts-2-fool-claude-skin-references/claude-assets/)和[代码](../../../sts-2-fool-claude-skin-references/claude-source/)用于研究。和储君的接口不同，不能照搬绑定。参考仅留本机，不能混进导出、公开演示或发布包。

如需核对骨骼与插槽，在根目录运行 `node tools/inspect-rigs.mjs`，打开本机的 [骨架研究页](../../design/character/rig-study.html)。选人参考用 `node tools/game/select-study.mjs`，输出到 `references/select-study/`。研究页和外部样本需在本机单独保管。
