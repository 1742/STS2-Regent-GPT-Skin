# Lord · 混合出牌与连续作图 v001

[交互预览](../../../../../design/character/void-lord/relay-v001/index.html) · [24 秒完整战场](../../../../../design/character/void-lord/relay-v001/arena.mp4) · [八次换牌慢放](../../../../../design/character/void-lord/relay-v001/slow.mp4) · [分镜](../../../../../design/character/void-lord/relay-v001/frames.png)

E2 在白纸拱廊完成两轮各五张的预设演出。延续[单体单段演化](../singularity-v001/README.md)，混入 [B、D、F](../six-v001/README.md) 和 [A+、G](../wander-v001/README.md)。静音合成实机双敌前景，含局部快速闪烁。手牌和数值保持原样。尚未接入游戏，也没有验证任意排列的出牌组合。

## 时间与目标

30 fps，帧号从 0 起算。每张牌第一次命中时落笔一次。其余段保持抬腕并单独触发目标受击。每轮结束才收手、淡出草稿，失同步在尾声随机出现。片首顶栏表示当前牌和已结算段数，交互页可以关闭。

| 第一轮 | 命中帧 | 第二轮 | 命中帧 |
|---|---|---|---|
| 单体定圆 | 37 | B 牛顿迭代 | 402、417、432、447 |
| A+ 椭圆反射 | 77、91、105、119 | 单体共弦圆 | 479 |
| D 双目标分区 | 164 | F 全体七段 | 519 至 579，每 10 帧 |
| G 随机七段 | 202 至 274，每 12 帧 | 单体涡线 | 607 |
| 单体奇点 | 311 | 单体奇点 | 642 |

第一轮的第二个圆展开为椭圆。反射点标记移向凸包，拱廊按敌人位置分区。两格边界变成洛伦兹轨迹，再卷入涡线，最后收至 G 的末次目标。样片种子 19，G 依次命中红、红、绿、绿、绿、红、绿。预览挑选同时呈现换敌和追击的序列。

第二轮的函数曲线与横轴弯成圆弧。凸包边缘散成 7,600 颗墨粒，组成七次振动图形。最后一组墨粒沿动态涡线重新排列，单独攻击右侧绿甲，再收束成奇点。

## 查看与复测

交互页按卡片按钮从对应转场前起播。「衔接慢放」从上一张结束前 4 帧播至下一张首击后 7 帧，视频版连剪八段。可改速度、暂停逐帧、重抽 G 落点与失同步或恢复样片。每轮都沿用连续的待机轨道。

本地准备 E2 派生素材后运行检查。已准备时只需最后一条，省略 --video 跳过视频与分镜重制。需要本机 Chrome、Playwright 与 FFmpeg。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/relay-v001/check.cjs --video
```
