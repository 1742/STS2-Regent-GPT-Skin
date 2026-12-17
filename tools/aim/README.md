# Astra 普通打击瞄准试演

[项目入口](../../README.md) · [角色制作](../../docs/character/README.md) · [实机测试](../../docs/development/game.md)

A「舒臂引星」向前移重心，B「举星敕落」向后蓄势。B 是本轮推荐对照，后续试验可改变施法方式。两版均沿用 v017，套用 v041 的待机轨及 v053–055 的抬臂拆件。普通包 0.2.67 仍用 v043。

## 本机复现

从仓库根目录使用 PowerShell 7。先检查清单并确认本机制作依赖齐备。已有 build/reach-live 时保留现状。以下是恢复到空目录的步骤。

1. 运行 `./tools/aim/prepare.ps1` 复制项目源码并仅给隔离副本应用测试补丁。不要将补丁应用到正式 mod。用 `-Name reach-check` 可单独复核源码和编译，运行时帧路径仍指向 build/reach-live。
2. 运行 `node tools/aim/reach.mjs extend` 和 `node tools/aim/reach.mjs high`。各输出 147 帧及掌心锚点表。追加 `sample` 只生成六张关键帧。帧 0–15 抬手，16–24 合指，25–74 收势，75–146 保持瞄准。瞄准使用独立旋转星盘，出牌后切入带碎环的透明序列。
3. 使用专用副本 build/grip-live/game，目录下应有 SlayTheSpire2.exe、游戏数据和空的 mods 目录。不要指向日常安装。测试 DLL 读本地帧，省去处决媒体，仅用于非致死打击。游戏与 RitsuLib 安装位置变化时同步调整路径。

```powershell
$w='build/reach-live'
$game=(Resolve-Path build/grip-live/game).Path
$test="$w/.godot/game-build/test"
if(Test-Path "$test/GPTRegent"){throw '请保留已有测试目录'}
Expand-Archive dist/0.2.67/GPTRegent-0.2.67.zip $test
dotnet build "$w/mod/GPTRegent.csproj" -c Release --artifacts-path "$w/artifacts" -p:Smoke=true "-p:GameData=$game/data_sts2_windows_x86_64" "-p:RitsuLibRoot=F:/Steam/steamapps/workshop/content/2868840/3747602295" --ignore-failed-sources
if($LASTEXITCODE){throw '测试编译失败'}
Copy-Item "$w/artifacts/bin/GPTRegent/release/GPTRegent.dll" "$test/GPTRegent" -Force
$env:GPT_REGENT_METEOR='1'
$env:GPT_REGENT_OUTFIT='alternate'
foreach($style in 'extend','high'){
    $env:GPT_AIM_STYLE=$style
    & "$w/tools/game/smoke.ps1" -Game $game
}
```

4. 使用 `./tools/aim/review.ps1 -Forward <前送录制目录> -High <高举录制目录>` 生成三列对照和全景，输出到本机 references/astra-grip。需要本机上轮 build/aim-live/.godot/game-build/run-20261217-145735 作为左列。当前两版原始录制在 build/reach-live/.godot/game-build 下的 run-20261217-150809 和 run-20261217-150851。复剪前保留已有样片。

## 结果与限制

离线档 40004、固定 60 帧步进。测试脚本模拟进区、目标悬停和箭头位置，游戏负责出牌和结算。两版分别录到 992 帧。半抬和完整取消都不消耗牌、不造成伤害。长瞄准及快速出牌各扣 6 点，均回到待机。此前实测伤害回调约 167 ms，陨星接触约 283 ms，仅作时序参考。真人鼠标、手柄、连续排队、联机、右侧站位及实际性能仍待核验。测试使用大量独立纹理，正式接入前需要重新规划加载和打包。
