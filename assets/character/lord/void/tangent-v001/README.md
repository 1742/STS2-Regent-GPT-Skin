# Lord · 尺规作图攻击 v001

[交互试装](../../../../../design/character/void-lord/tangent-v001/index.html) · [完整战场](../../../../../design/character/void-lord/tangent-v001/arena.mp4) · [前两击半速](../../../../../design/character/void-lord/tangent-v001/slow.mp4) · [分镜](../../../../../design/character/void-lord/tangent-v001/frames.png)

使用第二轮 [C 白纸草稿](../scenes-v002/source/C.png) 和 [切线构图](../../../../../design/character/void-lord/scenes-v002/construction.png)，沿用 [E2 待机和八色失同步](../e2-v001/README.md)。本次为静音的实机前景合成，含局部快速闪烁。敌人受击仅作视觉演示，血条和手牌不变。未接入游戏结算。

## 演出

固定机位，1280 × 720，30 fps，24 秒。每次攻击 51 帧，以下时间为预览参数，从 0 起算。先按实际目标 T 确定圆，再按尺规顺序展示。前 23 帧由待机骨骼给出指尖 P，随后固定 P。通过 T 作 PT 的垂线，与背景横线 y = 269 交于 O。以 PO 为直径画辅助圆，中心为 M。两圆交点中落在敌人身上的一个为 T。击中远处时，辅助圆会延伸出画面，边缘在手牌前淡出。

| 相对帧 | 画面 |
|---|---|
| 0–8 | 指尖定点，拱廊辅助线显现，确定 O、M |
| 4–23 | 两个圆相继画出，标出 T 与垂直关系 |
| 21–27 | 从 P 引切线。E2 默认短暂错色并消隐，可在交互页关闭 |
| 27–41 | 切点出现红黑笔触，目标短暂错色后退 |
| 32–50 | 擦除作图痕迹，待机时钟连续 |

样片种子 19，六次命中依次在第 53、140、242、357、481、628 帧，近处和远处交替。随机失同步在攻击间隙抽取，可重复，默认循环后重抽。单次慢放为半速。出手消隐与随机失同步独立开关。

## 复测

使用本机 Chrome、.godot/character-check 下的 Playwright 和 .godot/rig-analysis 下的 FFmpeg。已有 Lord 与 E2 派生数据时略过前两步。最后一条不加 --video 可只检查两个目标的几何关系、500 组随机时序、画面、界面及播放控制。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/tangent-v001/check.cjs --video
```
