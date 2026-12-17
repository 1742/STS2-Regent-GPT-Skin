"""A short 60 Hz screening cut. Every combat section uses intact game frames."""
from review import dest,encode,label,cv2,Image,ImageDraw
import numpy as np,json
from functools import lru_cache

out=dest/'r21'
width,height=1600,900
# Source frame numbers are inclusive and refer to the actual file.
shots=[
 ('trio',0,370,1,'三种解法','人物近景','v068 校准星珠，v075 收臂垂眸，v076 透过星环换敌。4.80 秒一起出手。'),
 ('76',470,686,1,'v076　星环观测','实机全景','先看环心。两指把星环压成一线，星核脱手，龙尾扫过，目光已经落在敌人身上。'),
 ('68',352,686,1,'v068　悬丝裁星','实机全景','留意靠近观众的手。她把星珠拨回轨道，先撤去支撑，再松开悬星的指尖。'),
 ('75',482,686,1,'v075　垂眸裁星','实机全景','双臂留在胸前。抬颌、垂眸、落尾，只有两颗星真的落了下去。'),
 ('sync',535,603,4,'确认后的第一拍','实机局部','以首次确认对齐。第 9 帧触发伤害，第 17 帧陨星接触。人物的指令要先被看清。'),
 ('sync',76,192,1,'持姿取消','实机局部','等待姿势展开后撤牌。手臂先收，袖口和发尾随后回到呼吸节奏。'),
 ('sync',669,762,1,'只拖了 83 毫秒','实机局部','新动作从拿牌当下的姿势出手。快出时可以略过立环和交臂。'),
 ('sync',822,1041,1,'连续三次确认','实机局部','近敌、远敌、近敌。新动作在上一发收势中接手，不等角色回到待机。'),
 ('76',869,1091,1,'v076　回到完整战场','实机全景','再看同一次连打。出牌和伤害照常进行，陨星沿用原有轨迹与时钟。')]
total=sum((b-a+1)*n for _,a,b,n,*_ in shots)

@lru_cache(maxsize=80)
def stamp(text):
    layer=Image.new("RGB",(277,45),'#131623')
    label(layer,(260,21),text,20,'#ffe4ad','rm')
    return np.asarray(layer)

def make():
    markers=[]
    index=0
    with encode(out/'cut.mp4',width,height,60) as writer:
        for k,(src,a,b,n,title,scene,note) in enumerate(shots):
            markers.append(dict(frame=index,seconds=round(index/60,4),section=title,source=src,first=a,last=b,repeats=n))
            cap=cv2.VideoCapture(str(out/(src+'.mp4')))
            assert cap.isOpened()
            if a:assert cap.set(cv2.CAP_PROP_POS_FRAMES,a)
            card=Image.new('RGB',(width,height),'#131623')
            dr=ImageDraw.Draw(card)
            label(card,(49,42),'ASTRA',25,'#efce95','lm')
            label(card,(160,42),f'{k+1:02d}  /  {len(shots):02d}',17,'#b1b0c9','lm')
            dr.line((256,28,256,56),fill='#55546a',width=2)
            label(card,(288,42),title,30,'#f1edf7','lm')
            label(card,(1551,42),scene+('     ¼ 慢放' if n==4 else '     原速'),20,'#e3d3fb','rm')
            dr.line((49,82,1551,82),fill='#36384e')
            dr.line((49,817,1551,817),fill='#36384e')
            label(card,(49,855),note,22,'#dcdce9','lm')
            if src=='sync':
                label(card,(800,135),'B　与　三套重点候选',17,'#aaa9c4')
                if n==4:
                    # Read at the original 60 Hz time base even in quarter speed.
                    for t,word in [(0,'确认'),(9,'伤害'),(17,'接触')]:
                        x=120+round((t+561-a)/(b-a)*1360)
                        dr.line((x,736,x,753),fill='#a89eae',width=2)
                        label(card,(x,778),word,18,'#cec2e4')
                    dr.line((120,745,1480,745),fill='#565671',width=2)
                else:
                    label(card,(800,752),'同一画面范围      /      B 为举星敕落基准',18,'#b4aecb')
            frame=np.asarray(card).copy()
            for t in range(a,b+1):
                ok,p=cap.read();assert ok
                if src=='sync':
                    p=np.concatenate([p[:,388*i:388*(i+1)] for i in [0,1,5,6]],axis=1)
                h,w=p.shape[:2]
                top=(height-h)//2-16 if src=='sync' else (height-h)//2
                left=(width-w)//2
                frame[top:top+h,left:left+w]=cv2.cvtColor(p,cv2.COLOR_BGR2RGB)
                if n==4:
                    x=120+round((t-a)/(b-a)*1360)
                    frame[743:747,120:x+1]=[244,211,158]
                for _ in range(n):
                    s=f'{round((t-561)*1000/60):+d}  ms' if n==4 else f'{index/60:.2f}   /   {total/60:.2f} s'
                    frame[834:879,1290:1567]=stamp(s)
                    frame[895:,0:round(width*(index+1)/total)]=[236,205,149]
                    writer.stdin.write(frame.tobytes())
                    index+=1
            cap.release()
    assert index==total and writer.returncode==0
    (out/'cut.json').write_text(json.dumps(markers,ensure_ascii=False,indent=2),encoding='utf8')
    print(total,'frames',[(r['seconds'],r['section']) for r in markers])

if __name__=='__main__':make()
