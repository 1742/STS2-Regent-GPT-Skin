[项目入口](../README.md)

# 本地资料、复现与下一步

## 文件地图

| 位置 | 内容 |
|---|---|
| [project.godot](../project.godot) | Godot 4.5 基础工程，尚无可发布的皮肤场景 |
| [design](../design/) | 用户设定、AI 概念图、两个本地 HTML |
| [tools](../tools/) | 骨骼解析脚本与 HTML 模板 |
| [claude-original](../references/claude-original/) | 四份发布包及清单 |
| [claude-assets](../references/claude-assets/) | GDRE 解包资源，包括隐藏的 .godot/imported |
| [claude-source](../references/claude-source/) | DLL 反编译工程，路径和依赖需按本机调整 |
| [claude-exhibition](../references/claude-exhibition/) | 实机视频和带时间标记的截图 |
| [game-assets](../references/game-assets/) | 游戏原版场景、骨骼、图集 |
| [game-source](../references/game-source/) | 游戏反编译 C# |

### 换机器或工作区

[Git 忽略规则](../.gitignore)覆盖 `assets/` 中除登记表和 .gdignore 外的文件、`references/`、`design/*.png`、生成的 `design/rig-study.html` 和 `.godot/`。另行备份用户原稿，尤其是 `GPT-Redesign.png`。新对话在同一工作区通常可直接读取这些文件，单独克隆仓库则需要恢复。文档链接使用仓库相对路径。

[尺寸对照页](../design/GPT-scale-study.html)直接用浏览器打开，依赖同目录的两张 GPT PNG，以及 `references/claude-exhibition/局内-2分31秒.png`。1080p 约 300 CSS 像素，720p 约 200。若替换概念图构图，需同步更新页面裁切坐标。

### 重新生成骨骼拆件册

在仓库根目录运行，使用支持 `Object.groupBy` 的较新 Node.js。首次安装需要 npm 网络访问。

```powershell
npm install --prefix .godot/rig-analysis --ignore-scripts --no-audit --no-fund @esotericsoftware/spine-core@4.2.120
node tools/inspect-rigs.mjs
```

[解析脚本](../tools/inspect-rigs.mjs)使用 [页面模板](../tools/rig-view.html)。需要保留 Claude 解包目录内隐藏的 `.godot/imported/fool.*`，包括 spskel、spatlas 和含 WebP 的 ctex，以及原版储君两组 skel、atlas、png。项目根目录的依赖缓存与 Claude 解包目录中的原始导入数据用途不同。

运行会重写 `.godot/rig-analysis/rigs.json` 和 [拆件册](../design/rig-study.html)。后者内嵌图集，可离线打开。快速核对三套动画数应为 489、10、2，搜索 `hair_back_outer` 应见 216 顶点。该脚本针对当前文件布局和纹理格式，不能导出原始 Spine 编辑工程或预览完整动画。

## 已验证到哪一步

- 已读工坊说明、清单、反编译代码、关键场景和本地截图。已用 Spine 官方库解析数据。
- 已在 Chrome 检查拆件册三套图集与四种视图，以及尺寸页 1080p 布局。
- 当前采用 battle/v003 平视稿和 rig/v005 待机。旧版 v002 已完成[初版拆件](07-rig.md)。已检查 [战斗预览](../design/GPT-battle-preview.html) 在 720p、1080p 的静态合成。预览依赖本地 Claude 局内截图，含参考素材的截图已排除出 Git。已在独立 Godot 工程验证 [rig/v004 待机和前推掌](08-motion.md) 的双轨衔接。已打包并完成[离线战斗实测](09-game.md)。
- 目标游戏版本、Godot 与 Spine 扩展的实际构建环境、动画制作工具、许可与发布范围仍需确认。

## 首轮里程碑

资产入库、版本组合与发布目录遵循 [项目结构规划](06-project-layout.md)。首轮目标是一个可验证的角色主包，保留原版卡面。

### 1 · 小尺寸美术验证

以 [角色设定](01-character.md) 为准，做面向右侧的空手待机，比较两种头身比例和亮暗背景。加一张 [星图展开](02-celestial-art.md) 关键帧。先定轮廓、脸、尾巴与星图主次，再画完整拆件。现有概念图仅作比较。

### 2 · 最小加载验证

记录目标游戏与运行时版本。先用一项可逆的外观替换确认清单、资源路径、PCK 挂载和停用恢复。建议先尝试纯资源包，必要时引入 C#。使用独立资源目录，例如 `gpt_regent/`，仅在需要替换处使用原游戏路径。发布导出采用明确的资源清单，避免将参考目录、文档、工具和设计稿打包。Git 忽略规则不会自动限定 Godot 导出内容。

### 3 · 首个可玩战斗角色

按 [储君接口](04-spine-regent.md) 建立主场景、骨骼和事件。只制作一套主动出牌身体动作。先用两张代表牌验证同一动作能呈现两种特效，再逐步补映射。只为待机、受伤、死亡等状态做必要兼容。

实机验收记录建议包含游戏版本、模组组合、操作、预期、实际、截图或日志。

- [ ] 角色脚底、阴影、血条、意图、中心点、鼠标区域匹配。
- [ ] 普攻、施法、君王之剑能进入各自入口并复用同一身体动作。若沿用原版普攻双实例，连打时应轮流播放。
- [ ] 两张代表牌能从特效辨认，连打不串牌，未知卡有回退，多段命中不多次重置身体。
- [ ] 卡面与原版一致，主包中没有卡面图集或映射覆盖。
- [ ] 施法接受伤、低血切换、死亡及被打断后无残留。
- [ ] 抬臂、低头、尾摆和裙摆无明显穿插或露缝。
- [ ] 明暗背景、720p、1080p 和快速模式下，角色与数字可读。
- [ ] 停用后恢复原版，战斗结算不受影响。

### 4 · 首轮打包与回退

记录主包采用的资产组合和目标游戏版本，核对原案、署名、授权与运行库许可。检查包内容、依赖和停用恢复。用上一份组合试一次回退。不要从 Claude 的版本声明推定 GPT 已兼容。

## 后续候选

按需要扩展选人、头像、地图、商店、篝火、能量与星辰 UI、表情、终结演出和设置。若涉及状态读取或多角色同场，单独测试本地归属、观战、联机、跳过与其他皮肤共存。卡面包、逐卡身体动作均留到后续重新评估。

## 如何保持文档可用

新决定更新所属专题和 README 当前状态。保留仍有价值的更正，例如独立普攻特效的真实用途。验证记录带上游戏版本和证据。大型图片、反编译资源或构建产物另行备份，不把它们的本机存在当作其他工作区的前提。
