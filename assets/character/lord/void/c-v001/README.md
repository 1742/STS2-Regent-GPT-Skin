# Lord · 被覆写的现实 / C v001

[交互预览](../../../../../design/character/void-lord/c-v001/index.html) · [24 秒战场样片](../../../../../design/character/void-lord/c-v001/arena.mp4) · [局部定格](../../../../../design/character/void-lord/c-v001/details.png)

用户偏好 [C 场景](../scenes-v001/source/C.png)，希望不同时刻、不同区域像人物失同步一样发生变形。此版试验暗林，未接入游戏。变形类型、幅度、频率与人物避让均为预览参数。含局部快速闪烁。

## 样片

720p30，24 秒。E2 与场景共用时钟，采用上一轮 E2 的种子 19。样片有十次局部变形、五次人物闪现。前四处定格按播放顺序如下。

| 秒 | 区域 | 异变 |
|---|---|---|
| 0.97 | 断墙 | 重复折叠 |
| 3.33 | 右侧树干 | 横向错位 |
| 6.87 | 远处石拱 | 原景回流 |
| 8.70 | 左侧树干 | 局部折射 |

八个候选区和四种变形各自随机轮换，同一轮尽量遍历所有选项。单次约 0.8 至 1.73 秒，避开 D 闪现前后各五帧。常驻的两个绿色小窗单独缓慢恢复颜色。回流从原暗林无界面的上半部取样。前景由战场截图的敌人和界面、角色与投影组成。预览可单独开关场景异变、战斗前景和人物失同步，关闭人物失同步仍保留它的时间空隙，方便同帧比较。首次打开使用样片时序，到尾部自动重抽，勾选循环本段可锁定。

## 本机复建

沿用 [E2 工具环境](../e2-v001/README.md)。前两步在动作与角色数据已经生成后可以跳过。第三步将 C 和实机前景来源嵌入本地预览，保持原 PNG。最后一步省略 --video 可只复测时序、交互、画面与循环。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/c-v001/prepare.cjs
node design/character/void-lord/c-v001/check.cjs --video
```
