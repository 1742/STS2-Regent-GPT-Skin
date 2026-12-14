# 眸中日蚀 · 反相留多久

2026-12-14 · [项目入口](../README.md) · [人物演出](25-astra-film.md) · [命中美术](26-astra-impact.md) · [D 与前四版](27-astra-cadence.md) · [本轮审片页](../design/GPT-execution-impact-v014.html)

## 命中 v015 闪星直切白场

[黑白版短片](../assets/character/execution/impact/v015/direct/strike.mp4) · [完整演出](../assets/character/execution/impact/v015/direct/astra.mp4) · [金线减闪短片](../assets/character/execution/impact/v015/direct-soft/strike.mp4) · [金线完整演出](../assets/character/execution/impact/v015/direct-soft/astra.mp4)　黑白版含快速明暗翻转，两版均有白场。

**用户方向**　反色闪星后直接接白场和回身，去掉回彩。以 v014 F「全蚀」为底，保留 F193–198 入瞳和 F199–204 六格闪星，删掉旧 F205–207 的紫眼收星。F205–207 现在是原有的三格白场，F208 显回人物，F240 进入海报。金线版同切点。

**复核**　两版 1080p、24 fps，整片 294 帧（12.25 秒），短片 F146–223 共 78 帧。与 v014 F 逐帧比对，开头 F0–192 和从白场到片尾的 89 帧解码一致。入瞳与闪星重新编码，黑白版 12 张编码前 PNG 与留档一致。独立命中试片，未接入游戏。

从项目根目录运行 `node tools/execution/impact/render-inversion.mjs v015 .godot/astra-reversal/replay15 --both`，使用新目录。[剪辑参数](../tools/execution/impact/v015.mjs)

## v014 反相时长对照

**用户反馈**　喜欢 v012 D「回光」的入瞳和反相。原速几乎看不清反色，希望延长这一段，判断展开之后需要哪些修整。黑白闪切为主，金线减闪保留。

**剪辑建议，待选**　v014 F「全蚀」。金光落入眼中用 6 帧，黑日与白星用 6 帧，黑星落回瞳心用 3 帧。整段从 375 毫秒延长到 625 毫秒。前面的两击、放射撤掉的瞬间、后面的回身与海报继续用 D。未接入游戏。

**闪光提示**　黑白版有快速明暗翻转。金线版仍有白场。可以先看[时长图](../assets/character/execution/impact/v014/review/timing.jpg)或[逐帧图](../assets/character/execution/impact/v014/review/frames.jpg)。全片均为 1920 × 1080、24 fps、无声。帧号从 F000 起，区间包含两端。

## 先看原速

| 观察内容 | 黑白闪切 | 金线减闪 |
| --- | --- | --- |
| F，从甩袖到回身 | [原速](../assets/character/execution/impact/v014/total/strike.mp4) · [半速](../assets/character/execution/impact/v014/review/strike-half.mp4) | [原速](../assets/character/execution/impact/v014/total-soft/strike.mp4) · [半速](../assets/character/execution/impact/v014/review/strike-soft-half.mp4) |
| F 完整演出，12.375 秒 | [全片](../assets/character/execution/impact/v014/total/astra.mp4) | [全片](../assets/character/execution/impact/v014/total-soft/astra.mp4) |
| D、E、F、G 单屏依次播放，17.58 秒 | [四版原速连看](../assets/character/execution/impact/v014/review/reel.mp4) | [四版原速连看](../assets/character/execution/impact/v014/review/reel-soft.mp4) |
| D 与 F 从甩袖同时开播 | [原速](../assets/character/execution/impact/v014/review/sync.mp4) · [半速](../assets/character/execution/impact/v014/review/sync-half.mp4) | [原速](../assets/character/execution/impact/v014/review/sync-soft.mp4) · [半速](../assets/character/execution/impact/v014/review/sync-soft-half.mp4) |
| 按第一次反相或金线出现的瞬间对齐 | [对照图](../assets/character/execution/impact/v014/review/keyframes.jpg) · [F 逐帧](../assets/character/execution/impact/v014/review/frames.jpg) | [对照图](../assets/character/execution/impact/v014/review/keyframes-soft.jpg) · [F 逐帧](../assets/character/execution/impact/v014/review/frames-soft.jpg) |

[半速 D 与原速 F](../assets/character/execution/impact/v014/review/half-vs-real.mp4)以第一格反相为共同起点。播放器保持 1× 即可。左边 D 的两格反相在半速下占约 167 毫秒。左边刚回到紫眼，右边 F 的白星才撑到最宽，接下来还有一格回收。整段入瞳到白场，F 仍比半速 D 短 125 毫秒。

[本地审片页](../design/GPT-execution-impact-v014.html)默认暂停在 F 的甩袖。按 1–4 切 D、E、F、G，R 从撤线前六帧播放，G 换曝光，空格播放或暂停，左右键逐帧。对齐动作可查同一阶段的首末格，对齐反相起点可查翻黑后经过相同时间的画面，保留帧号可查从片头算起的实际时间。双片下方的帧号跟随右片。

## 取舍

| 版本与全片 | 入瞳 / 中段 / 收星 | 中段时间 | 入瞳至白场 | 首格反相 | 首格白场 | 片长 | 原速判断 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [D 回光](../assets/character/execution/impact/v012/return/astra.mp4) · [金线](../assets/character/execution/impact/v012/return-soft/astra.mp4) | 5 / 2 / 2 | 83 ms | 375 ms | F198 | F202 | 291 帧 | 黑日只清楚露一格，下一格大星就铺满。 |
| [E 掠影](../assets/character/execution/impact/v014/short/astra.mp4) · [金线](../assets/character/execution/impact/v014/short-soft/astra.mp4) | 5 / 4 / 3 | 167 ms | 500 ms | F198 | F205 | 294 帧 | 相当于把半速 D 的反相时长放回原速演出。利落，但星芒的起落还短。 |
| [F 全蚀](../assets/character/execution/impact/v014/total/astra.mp4) · [金线](../assets/character/execution/impact/v014/total-soft/astra.mp4) | **6 / 6 / 3** | **250 ms** | **625 ms** | **F199** | **F208** | **297 帧** | 看清暗日，再看到白星开合。回身仍然接在收星的动势上。 |
| [G 长夜](../assets/character/execution/impact/v014/long/astra.mp4) · [金线](../assets/character/execution/impact/v014/long-soft/astra.mp4) | 7 / 7 / 4 | 292 ms | 750 ms | F200 | F211 | 300 帧 | 整段与半速 D 等长。适合多看一眼画面，收星的最后一格让回身略晚。 |

![按真实时间对齐的五种节奏和 F 的六帧反相](../assets/character/execution/impact/v014/review/timing.jpg)

## 六格要怎么用

1. **只变中段时长。** v013 固定 D 的五格眼睛、首末两张反相原画和两格收星。3–8 帧各重新安排中间动作，加 D 的两帧作基准。[七档黑白](../assets/character/execution/impact/v013/review/reel.mp4) · [金线](../assets/character/execution/impact/v013/review/reel-soft.mp4) · [黑白逐格](../assets/character/execution/impact/v013/review/widths.jpg) · [金线逐格](../assets/character/execution/impact/v013/review/widths-soft.jpg)。四格开始能分清黑日，五六格有空间分配给星芒。七八格如果始终等到最后一格才放大，前面会显得在等。
2. **中段都给六格。** [原速](../assets/character/execution/impact/v014/review/six.mp4) · [半速](../assets/character/execution/impact/v014/review/six-half.mp4)。两侧同为 6 / 6 / 3。左片只将 F 的六格反相换成 v013 六格测试的原画。右片的白星较早打开，在切回紫眼前已有回收趋势。只多给小星时间，仍看不清大星。
3. **连星芒大小和起落也固定。** [笔触修整原速](../assets/character/execution/impact/v014/review/retouch.mp4) · [⅓ 速](../assets/character/execution/impact/v014/review/retouch-third.mp4) · [局部变化](../assets/character/execution/impact/v014/review/detail.jpg)。放宽时间后，睫毛的厚度、残留瞳孔的椭圆轮廓都更显眼。先让白睫接住眼形，再把它收细。日冕只加强两端笔锋。紫眼翻回时延续邻近的网点与斜光，收缩的黑星本身就是瞳孔。

v014 的 `late` 与 `plain` 是上面两项对照的左片，只用于黑白校样。两片都与 F 等长。过厚的白睫会挤住左侧的星，完整扩大一圈日冕会出现第二道规整的环。两种试法都舍弃了。金线版沿用相同拍点，黑日留在虹膜内，白星有金边。[两种曝光同步](../assets/character/execution/impact/v014/review/inks.mp4)

### F 的画格

| 整片帧号 | 演出 |
| --- | --- |
| F193–198 | 放射整层撤掉。金光沿斜线到达瞳心，月相仍向前走。 |
| F199–201 | 反相。先建立完整眼形，再留出黑日。星心微收后亮起。 |
| F202–204 | 白星撑开，F203 到最大，F204 略回收。外围笔锋跟着走完。 |
| F205–207 | 紫眼恢复。黑星连收三格，收尖后直接切白。 |
| F208 起 | 三格白场，F211 人物开始显回，F243 进入收尾海报。 |

## 复核范围

- [曝光表](../assets/character/execution/impact/v014/total/exposure.csv)只列 F193 到白场前的新段。[逐帧测量](../assets/character/execution/impact/v014/review/measurements.csv)从整片解码，缩至 640 × 360 后计算相邻画格的差。F 的黑白反相六帧，平均灰度依次约为 54、53、52、57、69、65。前三帧保留近似的明暗关系，后面才出现白星高峰。F199–208 的相邻帧灰度绝对差均值，黑白版最高 136.76，金线版 55.23。这个数值只描述画面变化。
- 使用 Windows 媒体引擎离屏实播，按时间戳看原速、半速采样和回身衔接。放映采样可能滞后，准确边界以源视频时间戳和逐帧解码为准。
- [解码记录](../assets/character/execution/impact/v014/review/audit.json)覆盖 22 个剪辑与曝光组合（含 D 两版）、16 个对照片和 713 次正反向定位。D 的 F000–192 与 F202–290 共 282 帧，在各版中与对应曝光逐像素相同。原人物 v015 的 248 帧也相同。F193 的黑白原画与 D 一致。命中段没有重复画格。两轮的 276 个媒体、图像和剪辑文件在独立输出中逐一比对，SHA-256 一致。慢放只用于对照影片。
- 审片页用[本地脚本](../tools/execution/impact/test-totality.mjs)核对 188 个路径、7,872 个进度位置、591 次画格定位和 100 组切版映射。内置浏览器不允许打开本机文件协议，未在浏览器中目视确认页面布局和交互。影片另由本机媒体引擎播放。
- v013 和 v014 均是[本机研究稿](../assets/catalog.json)，未修改游戏、安装包、存档或已选素材。沿用 D 的敌人示意与命中点。此处只记反相的取舍，待用户决定是否定稿后再整理整套制作流程。

### 本机复查

[反相构图与绘制](../tools/execution/impact/inversion.mjs) · [睫毛与日冕](../tools/execution/impact/negative-drawings.mjs) · [瞳孔底纹](../tools/execution/impact/pupil-plate.mjs) · [时长试验](../tools/execution/impact/black-studies.mjs) · [候选关键画](../tools/execution/impact/contact-studies.mjs) · [v014 组合](../tools/execution/impact/v014.mjs)

在仓库根目录运行。下例向一个新目录重算，审片资料与复核脚本读取归档影片。只要看影片，直接打开上面的链接即可。

```powershell
$dst = '.godot/astra-reversal/check-next'
node tools/execution/impact/render-inversion.mjs v013 "$dst/v013" --both
node tools/execution/impact/render-inversion.mjs v014 "$dst/v014" --only=short,total,long --both
node tools/execution/impact/render-inversion.mjs v014 "$dst/v014" --only=plain,late
node tools/execution/impact/reversal-reel.mjs "--out=$dst"
node tools/execution/impact/reversal-proof.mjs "$dst/v014/review"
node tools/execution/impact/reversal-boards.mjs "$dst/v014/review" "$dst/v013/review"
$python = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $python -B tools/execution/impact/totality-audit.py "$dst/metrics"
node tools/execution/impact/test-totality.mjs
```
