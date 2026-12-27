# 储君卡面制作手册

[实机套框与原画](../../design/cards/index.html) · [逐牌索引](catalog.md) · [逐张构图](composition.md) · [选版数据](../../tools/inventory/cards.json) · [界面规范](../ui/README.md)

95 张卡面由 91 张储君池内牌和 4 张衍生牌组成。后者是君王之剑与三张仆从牌。共享状态《碎屑》沿用原图。每张牌独立选版，切换战斗外观时不切换卡图。

## 画面怎样讲清一张牌

先读[逐卡映射](../vfx/mapping.md)，用一句话说明出牌者、动作和结果。选一个能同时说明其中两点的瞬间。构图以手牌尺寸为准，详情页再补足表情与材质。

- 人物按 [Lord](../../design/character/lord/design.png) 或 [Astra](../../design/character/astra/design.png) 的角、发色、领口和袖型辨认。表情随牌意变化。法术为主时可只画一只手，或让人物退到画角。
- 先分明暗大块，选一个高亮焦点。用轮廓光把动作从背景中提出来，眼神、手型和受光边缘可以细画，远景少铺星点。把脸、指尖与动势交点让开左上费用和标题带。
- 《打击》用俯视镜头表现落掌，白披肩位于角色左肩，指尖和四角星之间留暗部。《防御》用冷青底色衬八环金盾，掌缘与环之间留缝。《七星》用多条轨迹交代连续落点。相近题材靠视角、节奏和色温区分。
- 原画用 GPT Image 辅助绘制。先给对应设定、动作或道具参考，再限定镜头、光源、情绪与不应出现的元素。画面内不绘制费用、牌框和文字。审图时并排看同主题邻牌，避免重复同一姿势。

本机研究样本来自 Claude 愚者皮肤。[基础牌](../../references/card-study/basic.jpg) 看近景与逆光，[旋律组](../../references/card-study/music.jpg) 看重复形状和视线引导，[新版样本](../../references/card-study/new.jpg) 看主体与法术的面积分配。参考图仅供研究，不参与导出。

## 从原画到游戏

1. 原画放在 `assets/cards/<主题目录>/<游戏 ID>/vNNN/source/art.png`。在选版数据中同时维护 ID、中文名、主题、来源、版本、原画路径、套框文件名。版本以表内指定值为准。旧版不参与路径推断。
2. [导出工具](../../tools/cards/export.py) 按比例居中取 1000 × 760。需要避开倒角或标题的 23 张牌用 `inset` 指定上边距，主体缩至 960 × 730，左右各留 20 像素，用边缘像素补齐四周。手牌缩至 250 × 190。
3. 标有 `ancient` 的两张先古牌用 606 × 852 竖幅。底层高斯模糊 28，亮度乘 0.46。前景 606 × 460 从纵坐标 75 开始，上下分别用 44 和 58 像素渐隐。缩略图 303 × 426。
4. 大图和小图采用 WebP 质量 94 和 96。缩小用 Lanczos。共享输出在 [game](../../assets/cards/game/)，文件名为游戏 ID 加 `.big.webp` 或 `.small.webp`。[运行代码](../../src/GPTRegentCards/Portraits.cs) 与处决结算都使用这些图。

## 更新和验收

打击选用 [A「敕落」v006](../../assets/cards/basic/strike_regent/v006/source/art.png)，[生成记录](../../assets/cards/basic/strike_regent/v006/source/prompt.md)与原画同存。手牌合照和打击套框是换画前的实机留样。画廊暂用当前手牌图代替旧套框，并标注待核验。

若套框截图仍为上一版，清单中的 `frameVersion` 记录截图版本。实机截图更新后移除该字段并重建索引。

在根目录使用装有 Pillow 的 Python。普通构建会自动运行第一条。第二条重建索引与离线页面，附加 `--overview` 可在安装了微软雅黑的 Windows 上更新总览拼图。

```powershell
python -B tools/cards/export.py
python -B tools/cards/gallery.py --overview
```

套框图是实机留样，重新导出 WebP 不会自动更新。按[离线测试流程](../development/game.md#离线测试)在独立游戏副本启用 `GPT_REGENT_ART=1`，确认日志包含 `[test] portraits passed`。运行 `python -B tools/cards/frames.py <本次截图目录>`，从 1280 × 720 截图裁出 480 × 606 的详情卡，并保留整幅手牌图。重新打开画廊，检查所有原画与套框一一对应、标题不挡眼睛、技能焦点在小图上可辨。
