# 工程结构与分发

[项目入口](../README.md) · [制作流程](05-workflow.md) · [核对与重建](development/assets.md)

## 版本和路径

安装包版本以 [GPTRegent.json](../mod/GPTRegent.json) 为准。人物动作、插画、特效和界面对象分别按定稿版本编号，不能从安装包版本推断。游戏资源名由原版节点和运行代码决定，移动制作文件时保持游戏路径、角色 ID 与存档选项稳定。

| 目录 | 职责 |
| --- | --- |
| [assets](../assets/) | 按类别、外观或效果、单项版本组织。原画放 source，导出放 export，绑定和取帧参数随定稿。卡面大小图集中在 cards/game，供 DLL 与结算共用 |
| [design](../design/index.html) | 按人物、特效、卡面、选人、UI 和悬停查看设定、预览与实机留样。处决演示仍用原入口 |
| [tools](../tools/) | rig 负责人物制作，vfx 负责特效与复剪，cards 负责插画，game 负责导出、合包和测试。inventory 存选版、摘要与恢复工具 |
| [mod](../mod/) | C# 接入、Godot 资源、配置与本地化。两套服装共享角色和玩法，外观选择联动选人、战斗、房间与手势 |
| [build](../build/) | 新建的隔离工作区和试渲染。常规合包使用当前工作区的 `.godot/game-build/` |
| [dist](../dist/) | 安装包、回退包、对应工坊版本和摘要。备份在独立的 [backups](../backups/) |

## 发布边界

- `.gdignore` 控制 Godot 扫描，`.gitignore` 控制版本跟踪。原画、媒体和本地依赖还需要独立备份，单独克隆不能复现所有内容。
- [项目文件](../mod/GPTRegent.csproj) 规定 DLL 嵌入资源，[打包脚本](../tools/game/pack.gd) 规定 PCK 路径。修改骨架、纹理或帧表时重新导出整组。按稳定游戏 ID 绑定卡图与特效，避免依赖翻译。
- 普通包只分发同名 JSON、DLL、PCK 三件。带 `COMBAT_TEST` 的 DLL 只用于[隔离回归](09-game.md#离线测试)。禁止把参考作品、临时产物、调试脚本或备份混入发布包。
