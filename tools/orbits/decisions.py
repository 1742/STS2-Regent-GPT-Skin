"""Offline director's notes. Manual judgements stay separate from measurements."""
import csv,json
from review import dest,names

path=dest/'r21'
# Score order follows the project brief. A dash means the necessary exercise was absent.
grades=['自然','小尺寸','气质','独创','瞄准','力量','打断','陨星','耐看']
final=[
 ('76','455555454','她先量清楚，再给出结论。腰侧的手很稳，两指把环压平，视线先落，尾尖迟一拍。','83 毫秒快打来不及立环，辨识主要靠压腕。'),
 ('68','545554555','有一颗星珠偏了。她分神一瞥，用空闲手拨正，随即松开上手。','双手最有戏，然而在小尺寸里指尖、星珠和下弧很近。'),
 ('75','445554454','抱臂后刻意把手停住。抬着下巴审视敌人，垂眸就让尾尖和星体落下。','最有非人感。短拖只余小扫尾，交臂过程比另外两案挑角度。'),
 ('69','454445554','八环叠作印章。并指下敕，第一眼最清楚，也最接近 B。','连续几次都在压同一个重拍，肩到肘的转折偏硬。'),
 ('70','454555443','双足离地，双手托星。撤去一端，让整座天平倾覆。','轮廓最宽，头顶与双手有三处亮点，普通牌重复使用偏隆重。'),
 ('72','435453435','食指停在下颌旁，像听见了一道解法。想定以后只轻挑手腕。','思索动作耐看，但出手向上，和陨星向下的引导相反。'),
 ('B','444334344','高举星仪，再合掌敕落。起势干净，缩小仍清楚。','同一段三连打中，后两张从零进度接手，缺少上一发带出的势。')]
# Early auditions are judged only for the visible beats and tests that were run.
workshop=[
 (56,1,'23434----','对弈时两腕重合，保留思考神态。'),
 (57,2,'2433433--','拉弦让人预期横飞，松弦的手藏进发间。'),
 (58,2,'2534433--','双端承重很清楚，裙摆和脚一起平移。'),
 (59,2,'2334423--','两手交换环缘时相撞，出手方向不明。'),
 (60,1,'123432---','尾巴穿裙，先停。重做鳞片和尾椎后再试。'),
 (61,2,'3443343--','能读出下令，双腕却同时耷拉。'),
 (62,2,'3334433--','合扇的意味有趣，手里像多了一件法器。'),
 (63,3,'344334343','分层、合印的方向正确，继续发展成 v069。'),
 (64,3,'3334433--','看得出在量切线，释放仍像投掷。'),
 (65,3,'354545343','悬浮幅度大，保留天平，重新分开两脚。'),
 (66,3,'3434433--','扇骨易认，合拢后身体与垂印相似。'),
 (67,3,'344554344','双手撤去支撑的因果清楚，需修星盘遮手。'),
 (71,5,'3243433--','光线穿过面部。只保留沉思和反提腕。'),
 (73,10,'3334433--','手、穗子、尾星占同一小块，起势难读。'),
 (74,11,'3344433--','收臂方向有用，叠袖和过胸轨迹继续修改。')]
def name(i):
    return 'B　举星敕落' if i=='B' else f'v0{i}　{names[int(i)]}'
def row(i,values,url):
    assert len(values)==9
    return '<tr><th><a href="'+url+'">'+name(i)+'</a></th>'+''.join(
        '<td class="s'+n+'">'+(n if n.isdigit() else '·')+'</td>' for n in values)+'</tr>'

def render():
    m=json.loads((path/'audit/raster.json').read_text())
    keys=[]
    with (path/'choices.csv').open('w',encoding='utf-8-sig',newline='') as f:
        c=csv.writer(f)
        c.writerow(['方案','阶段',*grades,'观察与取舍'])
        for i,score,why,cost in final:
            c.writerow([name(i),'R21 对照',*score,why+cost])
        for i,r,score,note in workshop:
            c.writerow([name(i),f'R{r} 起步',*[n if n.isdigit() else '' for n in score],note])
    heading='<tr><th>打开对应影片</th>'+''.join(f'<th>{s}</th>' for s in grades)+'</tr>'
    def table(html):
        return '<div class="table"><table><thead>'+heading+'</thead><tbody>'+html+'</tbody></table></div>'
    final_scores=table(''.join(row(i,score,f'{i}.mp4') for i,score,why,cost in final))
    early_scores=table(''.join(row(str(i),score,f'../r{r}/'+('block.mp4' if r==1 else 'audition.mp4')) for i,r,score,note in workshop))
    for i,score,why,cost in final[:-1]:
        q=m[i]
        keys.append(f'<tr><th><a href="{i}.mp4">{name(i)}</a></th><td>{100*q["idleHoldDifference"]:.1f}%</td><td>{100*q["holdReleaseDifference"]:.1f}%</td><td>{q["wristExcursionPx"][0]:.1f}</td><td>{q["wristExcursionPx"][1]:.1f}</td><td>{q["headExcursionPx"]:.1f}</td></tr>')
    essays=''.join(f'<article><h3>{name(i)}</h3><a href="{i}.mp4"><div class="pair"><img src="{i}-1.png" alt="持姿"><img src="{i}-2.png" alt="确认后 200 毫秒"></div></a><p>{why}</p><p class="quiet">{cost}</p><a href="{i}-slow.mp4">慢放</a>　<a href="rush-{i}.mp4">四连打</a></article>' for i,score,why,cost in final[:-1])
    stops=''.join(f'<li><strong>{name(i)}</strong>　{note}</li>' for i,r,score,note in workshop)
    html=STYLES+f"""
    <nav><a href="../index.html">← 回到试映</a><a href="#cast">动作</a><a href="#score">评价</a><a href="#tests">实测</a><a href="#history">早期取舍</a></nav>
    <main>
    <small>ASTRA　 /　 STRIKE　　<span>21 轮　·　21 个试验编号　·　6 套保留</span></small>
    <h1>看清落点，再压下星轨</h1>
    <p class="lead">我会选 <b>v076 星环观测</b>。她把天体模型竖成一面观测仪，沿着环心审视敌人。两指一压，圆环变成横线，尾巴才从身后扫下。你在考虑把牌给谁，她也在做同一件事。</p>
    <a href="trio.mp4"><img src="cover.jpg" alt="悬丝、垂眸和观测的同拍近景"></a>
    <p class="quiet">上图可打开近景。3.87 秒转向远敌，4.80 秒确认。人物制作以 v017 为准，B 取自同一实机脚本。这里的排行是制作建议。</p>
    <p><a href="cut.mp4">34 秒精选</a>　<a href="quad.mp4">四窗实机</a>　<a href="sync.mp4">七列同拍</a>　<a href="slow.mp4">四倍慢放</a>　<a href="sustain.mp4">24 秒换敌长瞄</a>　<a href="rush.mp4">密集操作</a></p>
    <h2 id="cast">确认之前与之后</h2>
    <p>每组左边为持姿，右边为确认后 200 毫秒。点图看完整战场。</p>
    <section>{essays}</section>
    <h2 id="score">同一把尺，看九个方面</h2>
    <p>1 到 5 为回看片段后的主观分档，5 表示最突出。小尺寸兼看幅度，独创兼看帅气程度，打断兼看取消与快拖。耐看只反映反复观看后的判断，尚无玩家盲测。各项不相加。</p>
    {final_scores}
    <p><b>{name("B")}</b>　{final[-1][2]}{final[-1][3]} 只看单次举臂，B 比静听和垂眸直接。若最看重手势细节，v068 的两手呼应更好。v075 把“龙”的特征推得最远。</p>
    <a href="keys.jpg"><img src="keys.jpg" loading="lazy" alt="同一战场位置与时间轴的七列关键帧"></a>
    <h2 id="tests">用完整战场检验节奏</h2>
    <p>16 段实机共 68 次陨星接触、42 次取消。使用隔离副本和离线档 40004。1280 × 720，固定步长 60 Hz，静音。脚本驱动鼠标事件并设置原版悬停目标和箭头，游戏实际出牌、扣血、产生陨星。记录的是游戏帧，不能用来证明运行流畅度。</p>
    <ul>
    <li>全景 1.28 秒和 2.25 秒处分别开始两次取消。持牌约 217 和 1,117 毫秒，取消后仍为 5 张牌、23 能量、近敌 47 血。</li>
    <li>4.12 秒开始长瞄，10.10 秒确认。10.25 秒伤害回调，10.383 秒陨星视觉接触。近敌 47 → 41。旧样本约 167 毫秒，这批脚本从真实出牌事件计为 150 毫秒。</li>
    <li>12.28 秒短拖 5 帧，远敌 22 → 16。随后三连打近、远、近，最后近敌 29、远敌 10。后两次拿牌都在前一发释放约 333 毫秒时接入。</li>
    <li>18.95 秒再瞄时受击，扣 2 血，人物过渡到真实受击轨道，取消后 5 牌、18 能量。之后防御获 5 盾。</li>
    <li>独立四连打先测三次取消再拿及近远切换。四次确认间隔 200、267、350 毫秒，后三发游戏排队 11、18、20 帧。人物在确认时出手，最后一发的陨星从松手到接触约 617 毫秒。没有延迟结算。</li>
    <li>另用三个重点候选长瞄 24.07 秒，转向远敌，移开 0.5 秒，再锁远敌、转回近敌。第二次长瞄 7.83 秒后取消。</li>
    </ul>
    <p><a href="verified.json">逐片核验</a>　<a href="proof.json">七组常规实机</a>　<a href="rush.json">六组四连打</a>　<a href="sustain.json">三组长瞄</a>　<a href="audit/raster.json">轮廓数据</a>　<a href="sight.mp4">手腕与目标试验</a></p>
    <h2>轮廓放在一起看</h2>
    <div class="table"><table><thead><tr><th>离线测量</th><th>待机 → 持姿</th><th>持姿 → 出手</th><th>近腕 px</th><th>远腕 px</th><th>头部 px</th></tr></thead><tbody>{''.join(keys)}</tbody></table></div>
    <p class="quiet">关闭道具和星光，按相同落脚点和大小，在 0、1.0、1.2 秒取透明度大于 128 的剪影。所列百分比为两帧中不重叠的部分占并集之比。位移是 1,600 帧独立动作采样里相对起始待机的最大距离，换算到 720p。尾巴也计入剪影，不能把这列当作手腕发力大小。</p>
    <a href="keys.png"><img loading="lazy" src="keys.png" alt="六案持姿、释放与无星光剪影"></a>
    <p>每套 459 个切换用例，另有 975 个不同帧率和速度组合，共 8,604 个离线用例。覆盖 30、60、90、120、144 Hz，释放速度 1、1.55 和 2.4 倍。检查骨骼连续、回位、脚底和尾尖。贴图仍需靠回看检查。</p>
    <h2 id="history">保留试错过程</h2>
    <p>点编号看对应阶段。圆点表示没有运行相应测试。早期稿只按能观察到的部分评分。v063、065、067 的实机分来自第四轮。</p>
    {early_scores}
    <ol>{stops}</ol>
    <p><a href="../r1/keys.png">第一轮剪影</a>　<a href="../r4/sync.mp4">初次实机</a>　<a href="../r14/sync.mp4">十四轮基准</a>　<a href="choices.csv">全部评价数据</a></p>
    <h2>继续制作前</h2>
    <p>当前为本机脚本输入，尚未验证真人鼠标、手柄、右侧站位、联机和致死处决衔接。测试版只收弱了陨星对人物的额外叠光。卡牌会短暂盖住陨星中段。战斗中没有引擎错误，进房前共记录 7 条任务编号错误，退出测试时有资源清理告警，测试版未装处决媒体。</p>
    <p>这套试验使用 CPU 绘制和逐帧更新纹理。若选定 v076，建议先把手腕、星环和尾椎迁回实时骨架与 GPU，保留快速出牌的简化路径，再测连续多场的开销与疲劳感。</p>
    </main></body></html>"""
    (path/'decisions.html').write_text(html,encoding='utf-8')

STYLES="""<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Astra · 选留理由与实测</title>
<style>
:root{color-scheme:dark;--gold:#f6d9a7;--lilac:#d6c8ff;--muted:#babbd1;--line:#393c55}
*{box-sizing:border-box}body{background:linear-gradient(#212239,#10121f 550px);margin:0;font:16px/1.9 "Microsoft YaHei UI","PingFang SC",sans-serif;color:#ececf6}
main,nav{width:min(1120px,92%);margin:auto}main{padding:22px 0 60px}nav{display:flex;align-items:center;gap:18px;padding:15px 0;flex-wrap:wrap;border-bottom:1px solid var(--line)}
nav a:first-child{margin-right:auto}a{color:var(--lilac);text-decoration-color:#686486;text-underline-offset:4px}a:hover{color:white}
h1,h2,h3{font-weight:550;color:var(--gold);margin:0}h1{font-size:clamp(28px,4vw,42px);margin:10px 0}h2{font-size:24px;padding-top:24px;border-top:1px solid var(--line);margin-top:36px}
h3{font-size:18px}.lead{font-size:18px;margin:0 0 24px;max-width:950px}p{max-width:1000px;margin:10px 0 16px}b,strong,small,.s5{color:var(--gold)}.s5{font-weight:700;background:#383142}
img{width:100%;display:block;background:#242a40;border-radius:5px}section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}article{border-top:1px solid var(--line);padding-top:12px}article p{font-size:15px;margin:10px 0}.pair{display:flex;margin:12px 0;background:#242a40}.pair img{width:50%;border-radius:0}
p a,small span{display:inline-block;white-space:nowrap}.quiet,li{color:var(--muted);font-size:15px}ul,ol{padding-left:1.5rem}li{margin:6px 0}.table{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;white-space:nowrap}
th,td{text-align:center;font-weight:400;padding:9px;border-bottom:1px solid var(--line)}
th:first-child{text-align:left;position:sticky;left:0;background:#1b1e32}thead{font-size:14px;color:var(--muted)}
tbody tr:hover{background:#25293e}.s3{color:#aaaec8}.s2,.s1,.s-{color:#8589a5}
@media(max-width:850px){section{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){section{grid-template-columns:1fr}nav{gap:10px;font-size:13px}main{font-size:15px}.lead{font-size:16px}table{font-size:13px}th,td{padding:7px}h2{font-size:21px}}
</style></head><body>"""
if __name__=='__main__':render()
