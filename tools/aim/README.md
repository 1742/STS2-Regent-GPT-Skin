# 隔离出牌测试底座

[当前动作](../orbits/README.md) · [编译和录制](../orbits/reproduce.md)

`prepare.ps1` 将 Mod 源码和测试入口复制到指定的 build 子目录，`smoke.patch` 只作用于副本。测试项目从仓库读取美术资源，省略处决电影，离线录制使用 60 帧固定步长。`tools/orbits/compile.ps1` 在此基础上安装动作分派、瞄准和连出测试。保留 `build/grip-live/game` 隔离游戏和本地制作依赖。
