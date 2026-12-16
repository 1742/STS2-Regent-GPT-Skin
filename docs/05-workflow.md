# 制作流程与参考

[分类演示](../design/index.html) · [工程结构](06-project-layout.md) · [资产校验与恢复](development/assets.md) · [游戏回归](09-game.md)

## 修改一项定稿

1. 打开对应的制作手册，先看画面目标、运行边界和参考。用清单确认原稿、共用输入、生成工具与验收样张。保留原稿和已选导出，试作放在独立目录。
2. 按单项资产版本建立候选，在实际显示尺寸检查。人物看轮廓、衣摆和衔接，特效看前后遮挡、命中节奏和清场，卡面看手牌与套框，界面看状态和交互。处决另见[导演手册](43-execution-workflow.md)。
3. 只把选定输入放进版本目录。记录来源与制作参数，更新生成器、运行引用、演示入口和清单。按[恢复手册](development/assets.md)在隔离目录重新制作，比较输出，并执行受影响的离线测试。
4. 变更定稿时，保留旧摘要与备份。新清单能恢复、依赖检查通过且已核实预期差异后才替换基线。确认没有其他类别使用旧文件，再移出旧版。文档描述当前做法、判断依据与尚未覆盖的场景，测试过程留在本机验收目录。

## 按任务找资料

| 任务 | 手册 | 本地研究素材 |
| --- | --- | --- |
| 角色设定与动作 | [人物](character/README.md) | [原版场景与图集](../references/game-assets/) · [原版代码](../references/game-source/) |
| 战斗特效 | [效果制作](vfx/README.md) · [逐卡表](vfx/mapping.md) | [原版行为](../references/game-source/) · [实机样本](../references/claude-exhibition/) |
| 插画与牌框 | [卡面](cards/README.md) · [UI](ui/README.md) | [卡面研究](../references/card-study/) |
| 选人、表情与房间 | [选人](select/README.md) · [悬停](expressions/README.md) · [房间](character/rooms.md) | [Claude 样本分析](03-claude-reference.md) |

## 本机参考边界

Claude 愚者皮肤的[原始包](../references/claude-original/)、[资源](../references/claude-assets/)和[代码](../references/claude-source/)用于研究。和储君的接口不同，不能照搬绑定。参考仅留本机，不能混进导出、公开演示或发布包。

如需核对骨骼与插槽，在根目录运行 `node tools/inspect-rigs.mjs`，打开本机的 [骨架研究页](../design/character/rig-study.html)。选人参考用 `node tools/game/select-study.mjs`，输出到 `references/select-study/`。研究页和外部样本需在本机单独保管。
