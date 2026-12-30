# Lord · E 黑白待机 v001

[战场预览](../../../../../design/character/void-lord/e-v001/index.html) · [样片时序](../../../../../design/character/void-lord/e-v001/index.html#6-usual) · [全景](../../../../../design/character/void-lord/e-v001/arena.mp4) · [近景](../../../../../design/character/void-lord/e-v001/near.mp4)

本轮选用 [E 绝对黑白](../forms-v002/source/E.png) 为第二形态常驻造型，随机闪现只保留 [D 失同步](../forms-v001/source/D.png)，每次从八组配色中独立随机抽取，允许重复。以下动作幅度、持续时间和闪现频率为预览参数，尚未定稿。样片含局部快速闪烁。

## 运动与闪现

角色高约 205 px，地面锚点 (320, 488)。1280 × 720，30 fps，720 帧。使用现役 Lord 的 24 秒待机轨道，经 G3 的 20 Hz 采样数据重定位到 E 的头、肩、肘、腕和腰胯。长发和尾巴各四节，前后衣片独立，双靴固定。靠尾巴一侧的前臂与袖口单独覆盖在尾鳞前，指下遮挡处做局部补面。近景可能看见细小接缝。角色各版本使用相同的待机时钟，闪现结束后接回当帧 E。

| 图稿 | 预览表现 | 含切换帧数 | 样片开始时间 |
|---|---|---|---|
| D | 彩色或黑白横条切入，部分图层落后两帧 | 13–17 | 1.90、6.20、10.87、15.30、19.97 秒 |

偶发档每两次之间留 90–148 帧。为方便比较，样片选用五次配色互不重复的随机种子 6，依次出现 D7、D1、D8、D5、D4。全景与近景同步，E 占 644 帧。可在预览中切换明沙，调整频率、循环本段、显示时刻或逐帧检查。单次回放使用独立的固定节奏。播放期间点击「从头回放」返回本段随机时序。

## D 配色对照

[同步试色](../../../../../design/character/void-lord/e-v001/colors/index.html)使用同一组 60 帧，其中第 18–33 帧（从 0 起算）按噪声种子 71 播放 D。原速约 0.53 秒。D1 青红原版、D2 电紫荧绿、D3 明黄钴蓝、D4 猩红冷白、D5 紫罗兰金、D6 光谱色散、D7 纯黑纯白、D8 多段变色。D8 从上往下依次扫过青红、紫绿、光谱和黑白。配色只作用于 D 的立绘与扫描线。E 保持原有渲染。

按 1–8 选择，Esc 返回并排，点击「定格」回到同一时刻。单人模式下可带着当前配色跳到随机待机页。待机页默认「每次随机」，预先为每次闪现独立抽取一次配色，循环本段时保留同一组时序和颜色。含局部快速闪烁。

在下方准备步骤完成后执行 `node design/character/void-lord/e-v001/colors/check.cjs --video`。输出暗林、明沙同帧定格，两段场景合计 8 秒的八版半速对照，以及暗林下依次播放 D1–D8 的 16 秒原速战场视频。省略 `--video` 只检查两场景下的配色区别、D1 原色、D7 无彩色、闪现前后与待机衔接、交互与布局。

## 本机复建

需要本机 Chrome、.godot/character-check 的 Playwright、.godot/rig-analysis 中的 FFmpeg，以及 references/void-fitting-v001/ 里的 sand.png、scene.png。已有 G3 derived/idle-tracks.js 时可跳过第一条。第二条将 E 和 D 两张 PNG 无损嵌入本机 derived/actors.js，供双击打开的网页读取。两份 derived 数据不随 Git 保存。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e-v001/prepare.cjs
node design/character/void-lord/e-v001/check.cjs --video
```

最后一条去掉 --video 只做检查，分镜写入 build/void-e-v001/。检查包括 720 帧网格方向与靴底位移、1,000 组默认时序、循环衔接、两种背景的手牌和血条保护、单次回放及键盘控制。仅为静态实机背景上的实时绘制，尚未接入战斗流程或验证实机性能。
