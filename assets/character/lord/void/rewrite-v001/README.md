# Astra → E2 · 六种变身 v001

[逐帧与近景](../../../../../design/character/void-lord/rewrite-v001/index.html) · [36 秒完整战场](../../../../../design/character/void-lord/rewrite-v001/arena.mp4) · [六路同步](../../../../../design/character/void-lord/rewrite-v001/six.mp4) · [双路慢放](../../../../../design/character/void-lord/rewrite-v001/compare.mp4) · [分镜](../../../../../design/character/void-lord/rewrite-v001/frames.png)

六种均待选择。沿用现役 Astra 掌星、[E2 平涂待机](../e2-v001/README.md)和[第二轮 C 白纸拱廊](../scenes-v002/README.md)。实机前景离线合成。仅演示左侧自动入场的画面时序，未定义玩法触发、解除或打牌中断。敌人和局内数字保持原样。样片静音，含局部快速闪烁，D 的场景故障独立于待机失同步。

## 观看

完整战场 1280 × 720，30 fps。每段 180 帧，前 30 帧为 Astra，30–89 帧为变身，90–179 帧为 E2 及失同步。对比视频取每段第 21–101 帧，裁去下方手牌，15 fps 半速。六路按 A/B、C/D、E/F 排列，双路按同一分组上下播放。交互版点击方案保留帧号，取消依次播放后可单段循环。近景用于检查人物换形。

| 起点 | 方案 | 变身过程 |
|---|---|---|
| 00:00 | A 张量展开 | 八条轨道化为八点，实时求凸包。暗林与 Astra 共用凸包蒙版，边界之内同时换成纸面和 E2。 |
| 00:06 | B 维度归零 | 旧景与人物压入水平线，宽度归零后 E2 先出现，纸面沿轴打开。 |
| 00:12 | C 上同调残像 | 暗林褪色，提取铅笔轮廓，斜向擦去 Astra。短暂留白后由 E2 指尖引出消失点，重绘拱廊。 |
| 00:18 | D 不相容的现实 | 以局部矩形穿插原景、纸面和差分层。两套人物以窄条交错，头部优先切换。 |
| 00:24 | E 星象仪解构 | 八条投影轨道分别展开成五条拱弧、地平线、竖轴和透视线。星核落在消失点。 |
| 00:30 | F 算术创世 | 依次使用张量凸包、双轴压缩、白场显形、失同步与拱券重建。 |

A 和 F 的共享二值指标以屏幕坐标计算凸包半周长，取材于 [Arithmetic tensor geometry](https://github.com/openai/math/tree/main/preprints/Arithmetic-tensor-geometry-December-11-2026)。B、C、F 的宽度归零与 H¹ 残像借用 [Synthetic arithmetic cohomology I](https://github.com/openai/math/tree/main/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026) 的双轴关系。空间压缩、擦除和角色显形均为艺术转译。

## 合成与复测

Astra 使用 G3 制作阶段烘焙的 66 帧现役待机和星象仪。E2 沿用 Lord 骨骼时钟，叠加抬腕再收回。用分离的固定前景遮住背景补绘区，压缩时不重复绘制顶栏、敌人和手牌。原截图遮挡处采用邻近像素补齐，快速变形时局部可能有拉丝。草稿停在干净的底图，后续[连续作图](../../../../../docs/vfx/void-lord.md)可再叠加五层辅助线。

样片使用种子 19，六版共享第 139–152 帧的猩红冷白失同步，F 另在第 64–76 帧出现一次短失同步。网页初次加载和点重抽时重新抽取，保持六版相同时刻和颜色。关闭随机失同步会同时关闭 F 的额外闪现。

在仓库根目录执行。若已有派生素材，只需最后一行。依赖项目本地 Spine、Canvas、Chrome、Playwright 与 FFmpeg。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/g3-v001/prepare-entry.mjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/rewrite-v001/check.cjs --video
```

省略 `--video` 检查三档网页宽度、同帧切换、近景、时间轴、八种抽色、共用起止姿态、连续待机、跳帧复现，以及变身段 10 个前景抽样区的不透明像素。带视频时另逐帧录制 1,080 帧，再解码检查三部视频。
