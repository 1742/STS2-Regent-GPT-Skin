# Lord · 数学演出 A–F v001

[交互战场](../../../../../design/character/void-lord/six-v001/index.html) · [完整六版](../../../../../design/character/void-lord/six-v001/arena.mp4) · [三组同步对照](../../../../../design/character/void-lord/six-v001/pairs.mp4) · [分镜](../../../../../design/character/void-lord/six-v001/frames.png)

沿用白纸拱廊的五层草稿、E2 待机与手部动作、八色随机失同步和双目标实机前景。每版是一张牌，抬腕、落笔、收手各一次。单体选左侧红甲，群体对两只同时演示。按预设时序模拟受击，血量、意图、手牌不变。未接入游戏。静音，含局部快速闪烁。

## 查看

每版 6 秒、30 fps。A 至 F 按键直接切换，保留当前位置和播放状态。「同组切换」在同一帧比较一对。每组的待机相位、手势、命中帧和随机失同步相同。可逐帧看、半速播、锁定本版、关闭显稿或重抽失同步。样片使用种子 19，默认打开页面时随机抽取。完整视频保留 HUD，在顶栏空白处标版号和段数。上下同屏版裁去下方手牌，依次比较三组。

| 组别 | 本段命中帧，从 0 起 | 视觉选择 |
|---|---|---|
| A / B 单体四段 | 48、68、88、108 | A 从指尖经椭圆上四个不同位置反射到另一焦点。B 在上方画反正切函数，四次切线与横轴的交点交替逼近目标正上方的零点，分别向目标投射。 |
| C / D 群体单段 | 78 | C 多条插值曲线保持指尖和双目标坐标不变，两个辅助点移动使曲线合并。D 用垂直平分线划分十个区域，局部拱廊错位后复原，敌人所在的两格同时收束。 |
| E / F 群体七段 | 48、58、68、78、88、98、108 | E 用驻波叠加、七种空间频率和两个落点的波纹表现干涉。F 把 7,600 颗墨粒投向七组余弦组合的近似节点线，在各模式之间散开重排。 |

驻波和克拉德尼图形采用数学示意。薄板图形按战场宽度拉伸，粒子轨迹是为出牌节奏设计的动画。六版独立比较，尚未选定与共弦圆连牌衔接的方式。

## 复测

已有派生素材时直接执行最后一条。省略 --video 只做检查。依赖本机 Chrome、Playwright、FFmpeg 与共弦圆版的手势和草稿脚本。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/six-v001/check.cjs --video
```
