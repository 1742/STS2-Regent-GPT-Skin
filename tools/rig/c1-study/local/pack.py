"""Bundle the approved live rig and lossless texture regions for the local build."""
import json, struct
from pathlib import Path
import cv2

root = Path('build/c1-motion')
live = root / 'live'
data = (live/'bones.json').read_bytes()
tracks = json.loads(data)
names = 'tail hair far lining farLeg nearLeg body panel near half closed openHand cuff erosion'.split()
for key, first, stop in [('decree',1,51),('wheel-near',2,66),('wheel-far',2,66)]:
    names.extend(key+str(i) for i in range(first, stop))
for mode, extra in dict(guard=[], command=['snap'], dispatch=['dispatch-far','dispatch-near'],
                        sweep=['sweep'], power=['fx-wings'], death=['drift']).items():
    for prefix in ['fx-'+mode, *extra]:
        names.extend(prefix+str(i) for i in range(len(tracks[mode])))
out = Path('build/c1-local/c1.bin')
with out.open('wb') as stream:
    def blob(buf):
        stream.write(struct.pack('<I',len(buf)))
        stream.write(buf)
    blob(data)
    blob((live/'bones.gdshader').read_bytes())
    # Alpha-only floor projection for Lunar, derived from the C1 idle parts.
    import numpy as np
    alpha=np.zeros((1536,1024),np.uint8)
    for part in names[:9]:
        alpha=cv2.max(alpha,cv2.imread(str(root/'parts'/(part+'.png')),-1)[:,:,3])
    shadow=np.full((768,512,4),255,np.uint8)
    shadow[:,:,3]=cv2.resize(alpha,(512,768),interpolation=cv2.INTER_AREA)
    blob(b'shadow')
    stream.write(bytes(16))
    blob(cv2.imencode('.png',shadow)[1].tobytes())
    for name in names:
        folder = live/'frames' if name.startswith('fx-') or name=='erosion' else root/'parts'
        png = folder/(name+'.png')
        blob(name.encode())
        if name[-1].isdigit():
            im = cv2.imread(str(png), cv2.IMREAD_UNCHANGED)
            x,y,w,h = cv2.boundingRect(im[:,:,3])
            x1,y1 = max(x-5,0),max(y-5,0)
            cut = im[y1:y+h+5,x1:x+w+5]
            stream.write(struct.pack('<4i',x1,y1,cut.shape[1],cut.shape[0]))
            ok,buf = cv2.imencode('.png',cut)
            assert ok
            blob(buf.tobytes())
        else:
            stream.write(bytes(16))
            blob(png.read_bytes())
print(len(names),out.stat().st_size)
