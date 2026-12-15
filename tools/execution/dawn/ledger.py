"""Register the local production studies. No change to game selections or approved assets.
Run hash-dawn.ps1 first. Per-version manifests cover every file including failed studies.
"""
from pathlib import Path
import argparse,hashlib,json,re
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
SRC=ROOT/'assets/character/execution/dawn'
CAT=ROOT/'assets/catalog.json'
KEY='character.execution.dawn'
# Each row begins the indicated production batch. Experiment numbers in the
# compositor and grade are independent. Use docs/30 for the editorial decisions.
CHAPTERS={
    1:'扭身出剑、首尾与过镜引导、双层天空',
    2:'举剑近景、横掠和收势初拍',3:'迎光的侧脸与四秒出剑试剪',
    4:'镜湖离水与抬手召星',5:'补拍横剑与受风的背影',6:'接柄合指与星孔睁眼',
    7:'蓄力姿态与城外天穹',8:'回眸、结算待机与晨光',9:'挥剑和开天时差试剪',
    10:'剑身星孔和目光匹配',11:'战场换景、镜湖和召回',13:'版画命中原画与粗剪',
    15:'套印与第一条人物贯通剪辑',16:'命中收腕、回身与卡面印版',
    17:'动态卡框、敌影套印和回眸构图',18:'回眸循环、主体替换和星孔退场',
    19:'撤剑、眼神和蓄势机位',21:'独立 Godot 预览与临时结算',
    22:'转肩补拍、剪接与第一轮配乐',25:'第一版带声全片和独立交互合验',
    26:'裂边厚度与缝内王城',28:'翻印回身的连续表演',29:'裂隙采光与水面反照',
    31:'白纸推近与回头衔接',32:'水珠、指尖和视线补拍',
    34:'握柄、收指和剑前闭眼',36:'瞳孔与星光过门',38:'水滴沿手指推进',
    40:'剑锋近镜、手的透视与速度',41:'从眼睛退出星孔到举剑',
    42:'过头挥剑、转肩和衣袖连贯性',44:'肩背停顿、呼吸和光线强度',
    45:'把星孔接回蓄势手臂',46:'剑光轨迹与天裂起点',47:'星轨、侧光和天幕纵深',
    50:'挥剑末端侧身、远景和迎光特写',53:'剑尖反光与衣发轮廓',
    55:'铜版睁眼、城池和倒影先斩',58:'负形穿纸、套印与第二击',
    60:'下按收腕重拍、回眸与动态结算',61:'命中收腕节拍与套印速度',
    63:'镜湖到退场的声场',64:'回头表演补拍与混音',65:'结算构图与循环动作',
    68:'晶体切面、断缝和吸合',70:'重剪后的完整交互与带声预览',
    71:'摘星、抬指和镜湖反射补拍',74:'从指尖的水珠切到掌心',
    75:'补拍张掌，调整倒影与视线',78:'命中套印复检',79:'纸燕原画、剑格和掌心',
    81:'纸燕振翅、折面和起飞',83:'钟塔、天空和纸燕尾声',
    85:'掌心承接与放飞的近景',87:'纸燕飞行和回身过门',89:'指间交接与放飞机位',
    91:'独立短片的收手补拍',92:'可寻址预览包和压缩对照',
    94:'水珠与眼神修订后的处决片',95:'短片收势、手部和机位',
    96:'燕归首剪、配乐和飞燕',97:'掌心收势与短片速度',98:'两版成片和视口复核',
    99:'天幕逆光、裂口宽度与明暗层次',102:'水浪与涌潮的连续动画',
    103:'浪头、空隙与近景水花',108:'涌潮版短片与交互底片',
    109:'指尖在鬓发前的遮挡与补线',111:'短片尾声回收视线',
    112:'发梢、手指与耳廓逐格修整',115:'燕群、独燕、归塔机位与尾奏',
    119:'独燕归塔成片与交互底片',120:'星孔与眼神的遮挡关系',
    122:'镜湖涟漪和水珠路径',125:'指尖与眼神的呼吸停顿',
    128:'重拍摘星的两条成片',129:'星孔在两只眼睛上的投光',
    131:'剑尖停顿与星轨速度',133:'风起后长发的冷暖分面',
    135:'补画握柄四指、剑尾与护手',137:'收剑转角试算，f122 为不完整试片',
    138:'腕部惯性、剑尖位置与补袖',140:'瞳孔反射与迎光机位',
    143:'迎光近景修改后的全片',144:'题签金剑三段归位与悬停',
    145:'水滴、呼吸、晶体与乐队避让',149:'双片配乐与独立分轨',
    150:'末次套印的刻边与一格星孔',152:'双版合成、无损母版与 Godot 复验',
    153:'左手遇到白裙的影线和指形',154:'左手落在裙上的明暗与指节',
    155:'拇指离开裙摆的时间和投影',156:'黑白 Lord 完整双版候审、交互与复剪底稿'
}
LANDMARKS={
    3:['gesture/preview.mp4'],5:['gesture/preview.mp4'],25:['print/film.mp4'],
    70:['print/film.mp4'],94:['print/film.mp4'],119:['edit/short.mp4'],
    128:['print/film.mp4','edit/short.mp4'],143:['print/film.mp4','edit/short.mp4'],
    152:['print/film.mp4','edit/short.mp4','review/rebuild.json','stream/lord.bin'],
    156:['print/film.mp4','edit/short.mp4','print/acting.mp4','edit/acting.mp4',
        'print/impact.mp4','print/loop.mp4','print/finale.mp4','print/godot.mp4',
        'sound/dawn.wav','sound/parting.wav','swallow/swallow.wav','stream/reel.json',
        'stream/lord.bin','cut.json','review/early-final.mp4','review/unlit.mp4',
        'masters/lord.mkv','masters/swallow.mkv','masters/acting.mkv',
        'masters/acting-swallow.mkv','masters/plates.mkv',
        'Lord-Daybreak-v156-r2.zip','Lord-source-v156.zip','Lord-screen-v156.zip',
        'review/rebuild.json','review/runtime/win156c/summary.json']
}
PROVENANCE={
    25:[5,6,7,8,11,16,17,19,21,22,24],70:[25,28,34,35,40,41,44,45,51,55,60,64,67,69],
    94:[70,71,75,92,93],96:[94,83,85,91,95],119:[108,111,114,118],
    128:[119,121,124,127],143:[128,130,132,134,139,142],
    152:[143,144,149,151],153:[5,152],154:[153],155:[154],156:[152,155],
}
def record(path):
    with path.open('rb') as f:h=hashlib.file_digest(f,'sha256').hexdigest()
    return {'path':path.relative_to(ROOT).as_posix(),'sha256':h}

def dependencies():
    refs={}
    for prompt in (HERE/'prompts').rglob('*.json'):
        data=json.loads(prompt.read_text('utf8'))
        target=int(data['name'][1:4])
        for item in data['references']:
            m=re.search(r'dawn/v(\d{3})/',item)
            if m:refs.setdefault(target,set()).add(int(m[1]))
    for p in (HERE/'shots').glob('*.json'):
        data=json.loads(p.read_text('utf8'))
        target=int(data['version'][1:])
        paths=[data['first'],data['last'],*(x[1] for x in data.get('guides',[]))]
        refs.setdefault(target,set()).update(int(x[1:4]) for x in paths)
    return refs

def collect(limit):
    refs=dependencies()
    entries=[]
    count=0
    for n in range(1,limit+1):
        label=f'v{n:03}'
        folder=SRC/label
        manifest=folder/'SHA256SUMS.txt'
        lines=manifest.read_text('utf-8').splitlines()
        hashes={s[66:]:s[:64] for s in lines}
        actual={p.relative_to(ROOT).as_posix() for p in folder.rglob('*') if p.is_file() and p!=manifest}
        if hashes.keys()!=actual or len(hashes)!=len(lines):raise ValueError(label+' inventory')
        count+=len(lines)
        assets=[record(manifest)]
        for f in LANDMARKS.get(n,[]):
            line=record(folder/f)
            if line['sha256']!=hashes[line['path']]:raise ValueError(f)
            assets.append(line)
        bases=set(PROVENANCE.get(n,[]))|refs.get(n,set())
        origin=[KEY+'@v%03d'%i for i in sorted(bases) if i<n]
        if not origin:origin=['character.design@v002','character.battle@v016']
        reason=CHAPTERS[max(k for k in CHAPTERS if k<=n)]
        entry=dict(id=KEY,version=label,status='study',
            source='《碎星开天》· '+reason+'。本地制作，逐文件校验见清单和 docs/30。',based_on=origin,files=assets)
        entries.append(entry)
    print('Indexed versions, media files',len(entries),count)
    return entries

def update(limit,write):
    content=CAT.read_bytes()
    data=json.loads(content.decode('utf-8'))
    def encode():return (json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
    if encode()!=content:raise ValueError('Keep original catalog formatting')
    found={x['version']:x for x in data['assets'] if x['id']==KEY}
    new=collect(limit)
    for x in new:
        old=found.get(x['version'])
        if old is None:data['assets'].append(x)
        elif old!=x:raise ValueError('Refusing to replace '+x['version'])
    identifiers={x['id']+'@'+x['version'] for x in data['assets']}
    missing={dep for x in new for dep in x['based_on'] if dep not in identifiers}
    if missing:raise ValueError(missing)
    if write and encode()!=content:
        if CAT.read_bytes()!=content:raise RuntimeError('Catalog changed while indexing')
        CAT.write_bytes(encode())
    print('Entries after registration',len(data['assets']),'selections',len(data['selections']))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--through',type=int,default=156)
    p.add_argument('--write',action='store_true')
    a=p.parse_args()
    update(a.through,a.write)
