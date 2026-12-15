"""Private Godot preview ZIP. No engine, mod loader, game DLLs, or external reference movies."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED
from cinema import ROOT,SRC,HERE,WORK
import argparse, hashlib, re, json, shutil

NOTE="""碎星开天  ·  Lord
独立放映室  /  @VERSION@

将整个压缩包解压到一个文件夹。双击 START.cmd。默认使用本机 F 盘上的 Godot 4.5.1。
也可以将环境变量 GODOT4 指向本机 Godot 4.5.1 的可执行文件。
引擎需另备，不需要 Steam、游戏、ComfyUI 或联网。

有声，约 23 秒自动退场。命中含快速高反差与短促闪白。
结算出现后，将鼠标移到卡面。悬停可放大，移动鼠标会倾斜卡面并改变烫金反光。
点击画面或按空格、回车、Esc 跳过或继续。手柄 A 或 B 可继续。
左右方向键或滚轮换牌，Tab 切换中英文。上下方向键调音量。
R 从头播放，I 从命中播放，L 从回眸播放，H 停留在结算或恢复计时。
F 切换全屏，Q 退出。退出结算后仍可按 R 重播。
要退出窗口，可随时按 Q 或点击关闭按钮。

本地审片专用。战场和奖励以离线截图演示，岩甲虫为替代剪影。
五张卡展示项目卡图，伤害、回合、溢出与段数均为示例。未连接任何游戏进程或存档。
核对文件用的 SHA256SUMS.txt 不包含自身。不要把这个预览包放进游戏安装目录。
"""

def take(label):
    booth=ROOT/'design'/('GPT-execution-dawn-'+label+'.cmd')
    stage=HERE/'theater'
    for p in sorted(stage.iterdir()):
        if p.suffix in ('.gd','.godot','.gdshader','.tscn') and p.is_file():yield p
    yield booth
    for name in ['reel.json','lord.bin','dawn.wav','parting.wav']:
        yield SRC/label/'stream'/name
    for photo in ['v011/guide/forest.png','v017/press/subject.png']:
        yield SRC/photo
    yield SRC.parent/'echo/v001/rewards.png'
    entries=re.findall(r'"key":"([a-z0-9_]+)"',(stage/'stage.gd').read_text('utf-8'))
    assert len(entries)==5
    for key in entries:yield ROOT/'assets/cards/game'/(key+'.big.webp')

def pack(label,out,verify=False,revision=''):
    prefix='Lord-Daybreak-'+label+'/'
    launcher='design\\GPT-execution-dawn-'+label+'.cmd'
    lines=[]
    def put(z,name,body):
        z.writestr(prefix+name,body)
        lines.append(hashlib.sha256(body).hexdigest()+'  '+name+'\n')
    with ZipFile(out,mode='x',compression=ZIP_STORED) as z:
        for p in take(label):put(z,p.relative_to(ROOT).as_posix(),p.read_bytes())
        put(z,'START.cmd',('@echo off\r\ncall "%~dp0'+launcher+'"\r\n').encode('ascii'))
        put(z,'README.txt',NOTE.replace('@VERSION@',label+revision).replace('\n','\r\n').encode('utf-8-sig'))
        z.writestr(prefix+'SHA256SUMS.txt',''.join(lines))
    with ZipFile(out) as z:
        assert z.testzip() is None
        for line in lines:
            code,name=line.strip().split('  ')
            assert not name.startswith('/') and '..' not in Path(name).parts
            assert hashlib.sha256(z.read(prefix+name)).hexdigest()==code
        if verify:
            dest=WORK/('booth'+revision+' '+label)
            dest.mkdir(parents=True,exist_ok=False)
            z.extractall(dest)
            print('VERIFY',dest/prefix)
    print('Checked',len(lines),'files in',out,'size',out.stat().st_size)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('label')
    p.add_argument('--verify',action='store_true')
    p.add_argument('--dest',type=Path)
    p.add_argument('--revision',default='',help='Optional preview patch number, e.g. r2')
    a=p.parse_args()
    if not re.fullmatch(r'v[0-9]+',a.label):raise ValueError('Invalid version')
    if a.revision and not re.fullmatch(r'r[0-9]+',a.revision):raise ValueError('Invalid patch')
    suffix='-'+a.revision if a.revision else ''
    pack(a.label,a.dest or SRC/a.label/('Lord-Daybreak-'+a.label+suffix+'.zip'),a.verify,suffix)
