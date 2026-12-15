"""Print a ruled region from specific native frames for registering glints and matching a lens."""
from cinema import SRC, HERE, WORK, np, cv, video, still
from pathlib import Path
import json
import argparse

def path(name,kind="rgb"):
    v=json.loads((HERE/'shots'/(name+'.json')).read_text(encoding='utf-8'))['version']
    return SRC/v/kind/(name+'.mkv')

def samples(name,ns,box,out,cols=4,step=50,scale=1.):
    left,top,w,h=box
    width=int(w*scale); height=int(h*scale)
    result=np.zeros((-(-len(ns)//cols)*(height+22),cols*(width+32),3),dtype=np.uint8)
    for n,rgb in enumerate(video(path(name))):
        if n not in ns:continue
        k=ns.index(n)
        x0=(k%cols)*(width+32); y0=(k//cols)*(height+22)
        img=result[y0:y0+height+22,x0:x0+width+32]
        img[22:,32:]=cv.resize(rgb[top:top+h,left:left+w],(width,height),interpolation=cv.INTER_CUBIC)
        def caption(x,y,value,v=(255,238,185)):
            cv.putText(img,str(value),(int(x),int(y)),cv.FONT_HERSHEY_SIMPLEX,.375,v,1,cv.LINE_AA)
        caption(0,14,n,(244,121,155))
        for j in range(-(-left//step)*step,left+w,step):
            x=int((j-left)*scale+32)
            caption(x-7,14,j)
            img[20:,x,:]=(img[20:,x,:].astype(float)*.69+(65,38,17)).astype('uint8')
        for j in range(-(-top//step)*step,top+h,step):
            y=int((j-top)*scale+22)
            caption(2,y+3,j)
            img[y,30:,:]=(img[y,30:,:].astype(float)*.69+(65,38,17)).astype('uint8')
    still(out,result)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('shot')
    parser.add_argument('cells')
    parser.add_argument('box')
    parser.add_argument('--step',type=int,default=50)
    parser.add_argument('--scale',type=float,default=1.)
    parser.add_argument('--cols',type=int,default=4)
    options=parser.parse_args()
    nums=lambda values:list(map(int,values.split(',')))
    samples(options.shot,nums(options.cells),nums(options.box),WORK/(options.shot+'-study.png'),
            options.cols,options.step,options.scale)
