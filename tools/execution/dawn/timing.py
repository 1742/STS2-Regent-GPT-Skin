"""Check picture delivery against Godot's internal 48 kHz bus, separately from the film export."""
import argparse,json,csv
from pathlib import Path
from cinema import SRC,WORK,np
from scipy.signal import correlate
from scipy.io import wavfile

def check(folder,dir):
    info=json.loads((folder/'profile.json').read_text('utf8'))
    samples=np.fromfile(folder/'mix.f32le',dtype='<f4').reshape(-1,2)
    draw=np.genfromtxt(folder/'present.csv',delimiter=',',names=True)
    hz,wave=wavfile.read(dir/'dawn.wav')
    assert hz==info['hz']==48000
    wave=wave/32768.
    hz2,bell=wavfile.read(dir/'parting.wav')
    assert hz==hz2
    bell=bell/32768.
    # Offset in the captured stream, not inferred from a frame count. The
    # dummy driver may write an entire silent block before its first play.
    def find(time,master,base=0):
        lo=max(time*2000-5600,0)
        region=master[lo:lo+11200].astype('float64')
        # The bus is a sample clock. The dummy device may be scheduled late
        # relative to wall time. Use its captured cursor at the exit event.
        cut=lo+int(base)
        a=max(cut-14400,0)
        b=min(cut+len(region)+14400,len(samples))
        x=samples[a:b]
        if len(x)<len(region) or not len(region):
            raise ValueError(('insufficient mix for correlation',time,a,b,len(x)))
        auto=(region*region).sum()
        s=correlate(x[:,0],region[:,0],mode='valid')+correlate(x[:,1],region[:,1],mode='valid')
        sums=np.r_[0.,np.cumsum(np.sum(x.astype('float64')**2,axis=1))]
        pwr=sums[len(region):]-sums[:-len(region)]
        match=s/np.sqrt(np.maximum(pwr*auto,1e-15))
        peak=int(np.argmax(match))
        if not np.isfinite(match[peak]) or abs(match[peak])>1.000001:
            raise ValueError(('invalid normalized correlation',float(match[peak])))
        return a+peak-lo,float(match[peak])
    first=draw[np.r_[True,np.diff(draw['cell'])!=0]]
    intervals=np.diff(first['us'])*.001
    values=first['draw_us'][1:]*.001
    spent=lambda a: np.round(np.quantile(a,[.5,.95,.99,1]),3).tolist()
    summary={'startup_ms':round(info['ready_us']*.001,2),'draw_ms':spent(values),
             'interval_ms':spent(intervals),'ui_frames':len(draw),'cells':len(first),
             'skipped':info['missed'],'lost_audio':info['audio_lost'],
             'static_mib':round(draw['static'].max()/1048576,2),'gpu_mib':round(draw['video'].max()/1048576,2),
             'mix_peak':round(float(np.max(np.abs(samples))),4)}
    data=[]
    for n in (11,51,66,81,93,97,123,148,170,177,197,239,269,280,301,313,321,341,376,420):
        line=first[first['cell']==n]
        if not len(line):continue
        lag,match=find(n,wave)
        t=line[0]
        pos=t['position']-n/24
        wall=t['us']*.000001-n/24
        data.append([n,lag,round(match,6),round(wall*1000,3),round(pos*1000,3)])
    summary['offset_samples']=sorted(set(row[1] for row in data))
    summary['correlation_floor']=min(row[2] for row in data)
    summary['wall_offset_ms']=spent(np.array([row[3] for row in data]))
    summary['mixer_lead_ms']=spent(np.array([row[4] for row in data]))
    if len(out:=draw[draw['exit_clock']>=0]):
        ref=int(out[0]['samples'])
        timeline,match=find(9,bell,ref)
        summary.update(hover=bool(out[0]['hover']),scale=float(out[0]['zoom']),exit_correlation=round(match,6),
            exit_offset_samples=timeline-ref,exit_frame=int(out[0]['cell']),
            exit_captured_samples=ref,exit_real_ms=round(out[0]['us']*.001,3),
            exit_playhead_ms=round(out[0]['elapsed']*1000.,3))
    summary['max_abs_mixer_ms']=max(abs(row[4]) for row in data)
    with (folder/'sync.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f)
        w.writerow(('f','audio_offset_samples','correlation','wall_ms','playhead_ms'))
        w.writerows(data)
    (folder/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
    print(json.dumps(summary,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('version')
    p.add_argument('profile')
    a=p.parse_args()
    check(WORK/'tests'/a.profile,SRC/a.version/'exhibit')
