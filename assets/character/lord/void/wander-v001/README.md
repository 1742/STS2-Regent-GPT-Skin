# Lord · 随机多段 G / H 与大椭圆 A+ v001

[同帧切换](../../../../../design/character/void-lord/wander-v001/index.html) · [G/H 两轮同屏](../../../../../design/character/void-lord/wander-v001/pairs.mp4) · [A+ 与 A 同屏](../../../../../design/character/void-lord/wander-v001/ellipse.mp4) · [完整战场](../../../../../design/character/void-lord/wander-v001/arena.mp4) · [分镜](../../../../../design/character/void-lord/wander-v001/frames.png)

沿用 [A–F](../six-v001/README.md) 的白纸拱廊、逐层显稿、实机前景与 E2 手势。每张牌保持一次落笔，命中间待机连续，收手后随机失同步。静音预览，含局部快速闪烁。独立模拟选敌和受击，游戏手牌、意图与血量不变，未接入游戏。

## 两组七段

30 fps，每版 6 秒，命中帧为 40、52、64、76、88、100、112。两次同屏试验分别使用种子 19 和 37。完整战场先依次播放 G、H 两轮，再播放 A+、A。G 和 H 在同一组中共用手势、失同步、落点和命中时序。交互页可以单独重抽落点或失同步，按 G、H 或「同组切换」保留当前帧。

- 样片一依次落在红、红、绿、绿、绿、红、绿。
- 样片二依次落在绿、红、绿、绿、红、绿、红。
- 预览为同时展示追击与换敌，选取至少换敌两次且至少有一次连续同目标的序列。视觉轨迹的随机数与目标抽取分开。
- G 用四阶 Runge–Kutta 积分洛伦兹系统，参数 10、28、8/3，步长 0.007。主轨迹持续绕行，从运动点沿当前切向引出二次曲线，接入已选定的目标。
- H 从指尖或上一击的落点出发，指定中间路点以留出可见的回环，各小段以条件高斯中点递推绘制布朗桥。旧线逐渐褪色。两种表现都使用设计过的投影和笔触。

## 单体四段

A+ 固定指尖和红甲两个焦点，短半轴从 148 像素增至 358 像素，四个反射点移至上弧，椭圆可越出画面。A 保留旧版。两版均在 48、68、88、108 帧命中。

## 复测

已有派生数据时只执行最后一条。省略 --video 仅做检查。依赖本机 Chrome、Playwright、FFmpeg。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/wander-v001/check.cjs --video
```
