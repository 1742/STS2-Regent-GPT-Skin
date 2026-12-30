# Lord · 从共弦圆到奇点 v001

[交互战场](../../../../../design/character/void-lord/singularity-v001/index.html) · [24 秒全景](../../../../../design/character/void-lord/singularity-v001/arena.mp4) · [首轮五连半速](../../../../../design/character/void-lord/singularity-v001/slow.mp4) · [分镜](../../../../../design/character/void-lord/singularity-v001/frames.png)

沿用[共弦圆版](../chord-v001/README.md)的 E2 动作、随机失同步、拱廊草稿与命中时序。在同一帧切换「演化至奇点」即可对比。静音样片使用实机前景合成，含局部快速闪烁。按固定时间模拟连续出牌，手牌与血量不变，未接入游戏。

## 五张牌的画面

1. 指尖落点 P 与目标 T 确定第一笔。
2. 改变圆心，第二个圆仍经过 P 和 T。
3. 用两圆圆心与 P、T 起稿，在第一圆上取两条水平弦。下弦的端点沿半径内移以避开血条。对当前的点集求凸包，红线从上下两侧合向 T。
4. 将凸包边界拆成 P 至 T 的两条折线，沿各段采样并逐点绕轴扭转成两股涡线。
5. 涡线缩短，局部草稿随之弯曲，最后收至 T。黑点缩小，红线落下，恢复原版草稿淡出与收手。涡线与奇点为视觉设计，未做流体方程求解。

首轮近处五连的命中在 41、68、95、122、149 帧。远处快连在 246、266、286、306、326 帧。439 帧为单张，538、561、584、607、630 帧是第三轮五连。样片种子为 19。半速视频使用第 9 到 203 帧，15 fps。

## 复测

前三步仅用于恢复本地派生数据。共用上一版的交互播放、分层合成和录制检查。最后一条去掉 --video 只做检查，包含同帧切换、两种目标的凸包、涡线端点和收束位置。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/singularity-v001/check.cjs --video
```
