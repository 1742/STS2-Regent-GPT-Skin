# Lord · 共弦圆连续作图 v001

[交互战场](../../../../../design/character/void-lord/chord-v001/index.html) · [24 秒全景](../../../../../design/character/void-lord/chord-v001/arena.mp4) · [手部半速](../../../../../design/character/void-lord/chord-v001/slow.mp4) · [分镜](../../../../../design/character/void-lord/chord-v001/frames.png)

沿用 [C 白纸拱廊](../scenes-v002/source/C.png)、[切线预览](../tangent-v001/README.md)的实机前景、[E2 平涂](../e2-v001/README.md)和八种失同步。人物始终在场。静音合成样片包含局部短暂闪烁，出牌时间和受击为演示用，手牌、血量与敌人意图不变。尚未接入游戏。

## 连续出牌

30 fps，以下帧号从零开始。第一组左侧红甲五连，命中帧 41、68、95、122、149。第二组右侧绿甲快连，246、266、286、306、326。第三组在 439 帧单击。末组红甲五连为 538、561、584、607、630。手部近景使用同一时钟的第 9 至 203 帧，按每秒 15 帧播放，人物直接取 2.5 倍骨骼渲染。

- 每组固定指尖落点 P 和目标 T。第一笔沿用原来的直径圆，此后圆心在 PT 的垂直平分线上移动。上下弧从 P 同时画到 T。旧圆褪成铅笔痕迹。
- 在待机骨骼上叠加抬臂、转腕与落笔，命中时指尖回到 P。连牌间保持提腕，最后一笔结束后才收回。失同步从八种配色独立抽取，避开命中。样片种子 19，交互页默认随机，可锁定时序。
- 地面透视、轴线、拱券、花窗和尺寸注记逐层从消失点向两侧显现。末击后约 0.6 秒开始褪去，48 帧内收净。交互页可关闭草稿单看圆弧。

## 复测

前 3 条用于恢复被忽略的派生数据。最后一条依赖本机 Chrome、Playwright 和 FFmpeg，省略 --video 只做检查。代码与分镜位于 [chord-v001](../../../../../design/character/void-lord/chord-v001/)。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/chord-v001/check.cjs --video
```
