# Astra → E2 · 素描与失同步 v001

[交互预览](../../../../../design/character/void-lord/residue-v001/index.html) · [完整战场](../../../../../design/character/void-lord/residue-v001/arena.mp4) · [六路同步](../../../../../design/character/void-lord/residue-v001/six.mp4) · [三路慢放](../../../../../design/character/void-lord/residue-v001/compare.mp4) · [四版人物近景](../../../../../design/character/void-lord/residue-v001/near.mp4) · [六格分镜](../../../../../design/character/void-lord/residue-v001/frames.png)

**选定 J「异常扩散」**。保留人物先显形、故障向外扩散、旧景素描化后转为白纸拱廊的顺序。完整战场从 00:30 看 J。本轮 G、H、I 与[上轮](../rewrite-v001/README.md)的 C、D 留作对照。

敌人、意图、血条、手牌取自同一份实机前景，演示固定为左侧站位。离线合成，静音，含局部快速闪烁。尚未接入游戏或确定触发、解除和中断逻辑。

## 如何看

- 网页默认循环 J，点击其他方案保留当前帧。按住 C 或 D 临时查看原版，松开返回。空格暂停，左右键逐帧。点「样片时序」从 C 开始依次播放六版。待机失同步开关只管待机事件，变身本身的分色仍保留。
- 完整战场 1280 × 720，30 fps。六段各 6 秒，第 0–29 帧为掌星待机，第 30–89 帧为变身，第 90–179 帧为 E2 待机。各版使用相同失同步样本，网页支持重抽时刻、配色和分色细节。种子 19 的样片在第 139–152 帧出现猩红冷白。
- 六路同步保留整段 6 秒，上中下三行分别为 C/D、G/H、I/J。三路慢放每组 5 秒，顶行 C、底行 D，中间按 G、H、I、J 顺序替换。人物近景裁自同一战场，上排 G/H、下排 I/J。两个慢放视频均为半速。

## 变身时序

表中第一列为完整视频起点。描述中的帧数从变身开始算起，首帧为 0。

| 时间 | 方案 | 人物与背景的关系 |
|---|---|---|
| 00:00 | C 上同调残像 | 调用原版素描、斜向擦除与指尖重绘。 |
| 00:06 | D 不相容的现实 | 调用原版矩形切换、局部差分、青红交错。 |
| 00:12 | G 留白失同步 | C 的褪色与擦除时序不变。第 12–34 帧按横条交替换出头、手和裙摆。第 34 帧起复用 C 的白场及重绘。 |
| 00:18 | H 错版重印 | 暗林先变成素描，再将两套人物分别画入旧景和新景。矩形块连同其覆盖的人物部位一起错动。同一组的远处区域共享偏移，最后套准拱廊。 |
| 00:24 | I 瞬时替换 | 背景连续褪成白纸，第 24–34 帧将故障限在角色附近。第 28、29 帧的黑色剪影从 Astra 切到 E2，拱廊随后显现。 |
| 00:30 | J 异常扩散 | 第 5–15 帧先换形。从掌心附近向外传播，按距离安排各块启动时间。每块先错位、保留旧景铅笔线，再显出新拱廊。 |

[新增演出](../../../../../design/character/void-lord/residue-v001/variants.js)复用[旧舞台](../../../../../design/character/void-lord/rewrite-v001/stage.js)的 Astra 骨骼烘焙、掌心星象仪、E2 骨骼和抬腕动作。旧景遮挡处使用同一份补绘，局部可见截图版本字样或拉丝。六版只比较变身，落定后留出干净的纸面供[数学出牌](../../../../../docs/vfx/void-lord.md)使用。

## 重建

在项目根目录运行。已有派生数据只需最后一行。依赖项目本地 Spine、Canvas、Chrome、Playwright 和 FFmpeg。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/g3-v001/prepare-entry.mjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/tangent-v001/prepare.cjs
node design/character/void-lord/residue-v001/check.cjs --video
```

去掉 `--video` 只做网页与绘制检查。检查覆盖原版 C、D 的抽帧像素、G 与 C 的背景取样、角色首尾与待机失同步、八种配色、跳帧复现、十处前景不透明区域和三档网页宽度。带视频时再完整绘制 1,080 帧，并解码复核四部视频。
