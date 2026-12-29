# 虚空 Lord · G3

[变身预览](../../design/character/void-lord/g3-v001/entry.html) · [原位显形样片](../../design/character/void-lord/g3-v001/entry-direct.mp4) · [九格分镜](../../design/character/void-lord/g3-v001/entry-direct.jpg) · [待机预览](../../design/character/void-lord/g3-v001/glimpse.html) · [随机闪现样片](../../design/character/void-lord/g3-v001/glimpse-shift.mp4) · [制作源](../../assets/character/lord/void/g3-v001/README.md)

## 选定方向

常态 Astra。进入虚空形态后，G3 放下星象仪，双手正握君王之剑。保留暖肤色的无面轮廓、紫发、白紫双剑、角和尾巴，不加双翼。保留现役游戏的规则和结算。当前只有离线演示，未改动游戏、发布包或解锁条件。

## 原位变身

全程固定机位，无表情特写和遮幅。1280 × 720、30 fps，近景和完整战场可切换。默认样片 9 秒，变身占 41 帧，约 1.37 秒。

| 帧号 | 动作 |
| --- | --- |
| 0–44 | 现役 Astra 待机，八环跟随掌心 |
| 45–57 | 掌星聚光 |
| 58–65 | 星光收拢，青红错位的横条逐段换出 G3 |
| 66–85 | 光沿双剑扫过，黑日与星环淡出 |
| 86–269 | 双剑待机。可选在 190–228 帧演示一次 B，默认关闭 |

取当帧双剑延长线的交点，在内角平分线上放黑日圆心，半径等于圆心到任一剑轴的距离。星象仪的轨道收束到黑日，两道切线落到双剑上。样片循环时直接回到 Astra 开头，解除形态尚未设计。

## 双剑待机

[待机程序](../../design/character/void-lord/g3-v001/idle.js)从现役 Lord 的 idle_loop 按 20 Hz 读取位移和旋转，重定向肩、肘、腕和腰胯。头发和尾巴各用四节骨骼，裙摆跟随前后衣片，靴底固定。每侧袖口、手和剑共用刚性变换。被紫剑遮住的区域用相邻色块补齐，近景仍可能有接缝。正式动画需另外拆件。

- G3 是常态。A 双镜的倒影和剑光跟随双剑，B 隙中眼用项目的[金瞳图](../../assets/expressions/hand/v004/export/divine.png)。D 失同步只用于转场。所有状态共用同一待机时钟。
- A、B 等概率随机，允许重复。默认恢复后留 75 至 254 帧纯 G3。D 切入和退出各 6 至 9 帧。A、B 完整画面保持 18 至 27 帧。
- 每 30 秒重抽，24 秒待机相位连续。可暂停、逐帧、关闭动作和锁定闪现时刻。[样片时序](../../design/character/void-lord/g3-v001/glimpse.html#21-usual)采用种子 21，5 次闪现含转场共 186 帧。

## 重建与验证

本机需现役 Astra 和 Lord 骨架、项目素材、Chrome、Node.js 及 .godot 下的项目依赖，明沙用 references/void-fitting-v001/ 的 sand.png 和 scene.png。参考文件不打包。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/g3-v001/prepare-entry.mjs
node design/character/void-lord/g3-v001/entry-check.cjs --video
node design/character/void-lord/g3-v001/glimpse-check.cjs --video
```

前两项重建网页数据。后两项省略 --video 时只检查预览。覆盖双战场界面区域、切线位置、逐帧和循环控制、720 个待机姿势的网格方向、靴底与剑长。尚未验证实机性能、右侧站位、多人和出牌中断。

保留[旧 D2 控制器记录](../../design/character/void-lord/duet-live-v001/results.txt)用于连招时序参考。后续可用两次镜面反射关联剑路。相交剑痕产生绕交点的旋转，平行剑痕产生平移。具体招式、触发和切换窗口待试拍。
