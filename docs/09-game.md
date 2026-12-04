# 储君实战接入

## 0.1.3 · rig/v006

[安装包](../assets/character/rig/v006/combat/GPTRegent-v006.zip)只含清单、DLL 与 PCK。仍只播放 idle_loop，沿用原版卡面。构建入口为 `./tools/game/build.ps1`，当前图集输入为 rig/v006。运行 `./tools/rig/native/idle.ps1` 可在独立 Godot 工程加载实际 PCK 和本机游戏 Spine 扩展。750 帧检查通过，包含睁眼 726 帧、半闭 16 帧、闭眼 8 帧。未替换游戏安装目录中的旧包，未进行新版实战测试。

## 0.1.2 · rig/v005 历史实测

[项目入口](../README.md) · [实战录像](../assets/character/rig/v005/combat/combat.mp4) · [安装包](../assets/character/rig/v005/combat/GPTRegent-v005.zip)

用户选定 battle/v003 平视稿。[实机对照](../assets/character/rig/v005/combat/compare.png) 左为旧版，右为新版。当前游戏包 0.1.2 只播放 12 秒抱胸待机，保留呼吸、眨眼、头发、裙摆和龙尾运动。未新增特效。旧版[推掌录像](../assets/character/rig/v004/combat/combat.mp4)与完整制作稿留在本地供对照。

## 接入方式

[Skin.cs](../mod/Skin.cs) 在储君战斗节点下增加显示层，只在轨道 0 循环 idle_loop。角色偏移为 (−8, −6)，缩放 0.205。原版骨架继续运行，保留游戏事件和命中框，原显示层及其子特效透明。皮肤不监听出牌，也不切换受伤、低血或死亡动作。死亡时可能仍显示抱胸，直到游戏隐藏或移除节点。

[打包脚本](../tools/game/atlas.mjs) 从 v005 复制骨骼，剔除其他动画和未使用的附件。图集间留出缩小过滤所需的边距。修改立绘后需先更新源拆件和骨架，再重新打包。资源路径为 res://gpt_regent/。

## 离线回归

Windows 游戏 v0.114.0，1280 × 720。使用独立离线编号 40004 和不保存本局的储君测试局，进入 BOWLBUGS_WEAK。通过正常行动队列打出打击和防御。测试版检查两张牌均完成结算，录制期间只有一条待机轨道，播放时间持续推进。本次 501 帧通过检查。退出时报告渲染资源未释放，原因尚未定位。未验证长局、联机、死亡和复活。

本机普通包已放在 F:\Steam\steamapps\common\Slay the Spire 2\mods\GPTRegent。普通包不编译自动开局、出牌、录制代码。实测使用包含这些测试入口的同源构建，普通包与实测包 PCK 哈希一致。停用可在游戏模组列表关闭并重启，或退出后将该目录移出 mods。离线测试设置在游戏用户目录 default/40004，未修改 Steam 档案。

## 重建当前版本

依赖 .NET SDK 和 net9.0 引用包、Godot 4.5.1 Mono、游戏安装目录、[08](08-motion.md) 所列本地 Node 依赖和 v006 的 parts 与 export。仓库根目录执行以下命令。

```powershell
./tools/game/build.ps1
```

可用 -Game 和 -Godot 指定路径。将 .godot/game-build/skin/GPTRegent 整个目录复制到游戏 mods 下。包仅含清单、DLL 和专用 PCK，不含参考作品、录屏或游戏 DLL。

本地回归可用 -Smoke 构建独立测试版，输出到 .godot/game-build/test/GPTRegent。仅在同机已配置的独立离线测试档中使用。临时换入测试版，设置 GPT_REGENT_CAPTURE 为新的绝对输出目录，启动游戏时传入 --force-steam=off --clientId=40004 --windowed --resolution 1280x720 --audio-driver Dummy。测试依赖当前版本固定种子的起手牌。结束后换回普通包。用 node tools/game/encode.mjs 输入目录 输出目录 按时间戳合成录像。所有构建和录像均由 Git 忽略。
