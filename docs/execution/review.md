# 从放映室到游戏验收

[处决手册](README.md) · [放映室](../../design/execution/index.html) · [构建与离线环境](../development/game.md#离线测试) · [游戏触发逻辑](../../src/GPTRegent/Execution.cs)

## 先看哪一版

1. 先看两套实机。确认战场进入影片、最后敌影与当局目标一致、卡面可放大、回星能交还领奖画面。录像 60 fps，有出牌前的画面。
2. 用 24 fps 剪辑版查具体格。先按原速看整段，再按接触瞬间慢放。浏览器定位受解码器影响，资源核对以剪辑表和实际解码的画格为准。
3. 独立预览用样例数据。Astra 的[结算](../../design/execution/astra/settlement.cmd)测试悬停、换牌和眼神。[回星](../../design/execution/astra/echo.cmd)启动器自动调用 `tools/execution/settlement/echo/prepare.py` 生成 208 格缓存。按 I 从甩袖开始，L 到掌心，R 重播，Q 关闭。Lord [v156 互动预览](v156.md)用于历史对照。v333 的真实交互须在游戏副本验证。

## 打包前核对

0.2.70 默认使用高画质 H.264。先将两套完整游戏流导出到 `.godot/game-build/execution-media/`，再由 [h264.py](../../tools/game/h264.py) 写入独立的 `execution-h264/`。DLL 只嵌入后者的两份索引数据、四段 MP4 和 dawn.wav，Astra 的独立音轨仍从源目录嵌入。0.2.74 的 A 版使用[随包解码库](../../tools/game/ffmpeg/README.md)，默认启用的[接触帧优化](../../tools/game/ffmpeg/contacts.md)仅替换两份索引流中的接触 JPEG。历史版本 0.2.73 由 [Windows Media Foundation](../../src/GPTRegent/H264Reader.cs) 解码，要求 Windows x64 带 H.264 解码组件，游戏无需安装 FFmpeg。

编码使用 libx264 High 4.1、medium、CRF 16、1920×1080、24 fps、BT.709、4:2:0。Astra 第 172–204 帧与 Lord 第 16、292、319、337–339、355、365、368、369 帧保留原始 JPEG，另保留 Astra 眼神采样槽 304 和 319。战场和敌影遮罩、坐标图、卡面、回星与音轨独立。内部 MP4 跳过保留帧，单独播放不能代表实际游戏时长。

| 输出 | 内容 |
| --- | --- |
| [Astra 导出](../../tools/game/execution.mjs) | astra.bin 共 353 项。前段 208 张、战场遮罩 27 张、命中坐标图 30 张、结算与循环 86 张、闪卡纹理 2 张。实际播放只在 F0–12 取战场遮罩。 |
| [Lord 导出](../../tools/game/lord.py) | lord.bin 共 649 项。画面 588 张，战场遮罩 19 张，命中坐标图 42 张。横剑底片去掉示例牌图与文字，保留顶栏。 |
| [视频队列](../../src/GPTRegent/FilmQueue.cs) | 使用独立线程和七个 RGBA 缓冲区。Astra 207 帧正片、54 帧循环，Lord 410 帧正片、168 帧循环。与原图按游戏帧号合并，分别从第 240 和 420 帧开始循环。 |
| [播放调度](../../src/GPTRegent/Execution/player.gd) | 工作线程预解原图与遮罩，主线程更新纹理。开场获取战场，目标 Spine 副本在独立视口中裁出轮廓，按[坐标图](../../src/GPTRegent/Execution/projection.gdshader)填入。退出时清理任务与视口。 |
| [设置](../../src/GPTRegent/SkinSettings.cs) | 单人且开启战斗特效，默认跟随外观，固定任一影片或关闭也可。手动攻击牌的第一轮才预判。最低伤害按最后目标扣盾后的累计值计至致死段，含溢出。 |

改某一段的长度后，复核后续索引、反相切换、遮罩起止、音轨偏移、循环接缝和退场计时。独立样例中的目标、模拟奖励和固定数字都不能写死进游戏。伤害面板以实际事件为准。

## 独立游戏副本

按[隔离重建](../development/assets.md)核对普通包，再在副本编译带 `COMBAT_TEST` 的测试包。测试使用离线档 40004，显式指定独立副本路径。下表给出 [CombatTest.cs](../../tools/game/CombatTest.cs) 的测试参数和预期结果，具体通过范围以留存日志为准。环境变量 `GPT_REGENT_OUTFIT` 用 `alternate` 选择 Astra，`lord` 选择 Lord。

| GPT_REGENT_EXECUTION | 应看到的结果 |
| --- | --- |
| profile | 关闭同步逐帧截图，检查实际帧推进、预解码和自动清理。 |
| record | 记录画面、时间戳和总线声音。检查悬停放大与点击退出。 |
| impact | Astra 到 F184、Lord 到 F326 时请求 Esc。未出现卡牌时从命中点附近回星。 |
| auto | 悬停不阻止超时。整轮检查回星只发生一次。 |
| single、comet | 单体攻击与提前跳过。single 先留 1 血，第二次攻击才接管。 |
| threshold、below | 以 14 点累计伤害为例，阈值 14 应触发，15 正常结束。threshold 会指定 Astra。 |
| never、autoplay、thorns | 关闭、自动出牌、反伤均按普通胜利结算。 |

七星示例在最后目标 10 血时累计 14 点、两段、溢出 4，其他目标不计入。确认第一只敌人死亡没有误触发，实际播放期间普通特效没有叠播，悬停放大时不重复主声。再按一次退出，检查回星没有重启，音乐恢复原值、演出节点消失、真实奖励可领取且金币增加。查看日志中的 `[test] execution passed` 与本次模式。独立放映不覆盖亲自操作的手柄、全部画幅和敌人形态。
