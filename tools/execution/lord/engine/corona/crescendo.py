"""v331. Keep the amber shafts alive until the white column overtakes them."""
import os
from pathlib import Path
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v331')
import transmission as tx
from transmission import D,O,R,contact,S,sys

class Radiance(tx.Window):
    def refine(self,frame,cfg):
        super().refine(frame,cfg)
        n=frame+tx.offset
        # Retain the mist behind the opening as the returning star rises.
        if 262<n<277:
            u=S(262,272,n)
            cfg['lift']+=(max(cfg['lift'],1.024+.092*u)-cfg['lift'])*(1-S(273,277,n))

class Zenith(tx.Through):
    fieldClass=Radiance
    def __init__(self,width):
        super().__init__(width)
        # This private optical pass is written by River during construction.
        # Preserve intake for the moving star, filament and water.
        flare=O/'unbroken.frag'
        code=flare.read_text('utf8')
        for old in ['base=mix(base,burned,rule*intake);',
                    'base*=vec3(1.,1.,1.)-.219*silence*vec3(.96,1.13,.71);']:
            assert code.count(old)==1
            code=code.replace(old,'')
        # A black notch read as a crack in the luminous field once the old
        # exposure dip was gone. Follow the very same filament with gold.
        notch='darkline=bell(x/.004)*precog*intake*.814;'
        assert code.count(notch)==1
        code=code.replace(notch,'''darkline=0.;
        ray+=fire*precog*intake*(.58*bell(x/.0035)+.12*bell(x/.018));''')
        flare.write_text(code,'utf8')
        # Remove the independent dip in the reflection. Keep the descending
        # filament, ripples, crown and all timing in the original pass.
        source=tx.shader('flood.frag')
        wet=O/'gilt.frag'
        code=Path(source).read_text('utf8')
        dim='base*=1.-.394*awake*low*(1.-.31*bell(x/.061));'
        assert code.count(dim)==1
        wet.write_text(code.replace(dim,'''base*=1.+awake*low*bell(x/.78)*
            vec3(.028,.118,.076)*(.48+phase);'''),'utf8')
        draw=self.s.draw
        def water(name,*args,**kw):
            return draw(str(wet.resolve()) if name==source else name,*args,**kw)
        self.s.draw=water

    def profile(self,code):
        code=super().profile(code)
        for old,new in [
            ('f>=268.', 'f>=277.'),
            ('float decay=1.-S(262.,268.,f);','''float surge=S(259.,273.,f);
    float decay=(1.+.52*surge)*(1.-S(273.,277.,f));'''),
            ('float scatter=1.-exp(-l*1.21);','''hue=mix(hue,vec3(1.,.89,.59),surge*(.26+.31*sat(a)));
    float scatter=1.-exp(-l*1.21);''')]:
            assert code.count(old)==1,old
            code=code.replace(old,new)
        return code

    def flow(self,start,stop):
        # All new frames lie on the established wide camera.
        assert start>=151
        for n in range(start,stop+1):
            yield n,self.frameAt(n+98)

def details():
    contact(tx.film,[253,258,262,265,267,269,271,272,273,274,275,277],'crescendo',512,3)
    import av,cv2 as cv,numpy as np,json
    with av.open(str(O/'parallel.mp4')) as stream:
        rows=[]
        for n,frame in enumerate(stream.decode(video=0),194):
            if n not in (260,265,268,270,272,273):continue
            row=frame.reformat(1344,378,'bgr24').to_ndarray()
            for x,label in [(12,'v330'),(684,'v331')]:
                for c,w in [((12,7,13),3),((230,239,254),1)]:
                    cv.putText(row,f'{label}    F{n}',(x,25),0,.58,c,w,cv.LINE_AA)
            rows.append(row)
        assert cv.imwrite(str(R/'parallel.jpg'),np.vstack(rows),[1,96])
    with av.open(str(tx.film)) as stream:
        for n,fr in enumerate(stream.decode(video=0)):
            if n in (262,267,269,270,271,272,273):assert cv.imwrite(str(R/f'F{n}.png'),fr.to_ndarray(format='bgr24'))
            if n>=273:break
    path=O/'verified.json'
    data=json.loads(path.read_text('utf8'))
    data.update(reference='v330',light=[259,276])
    path.write_text(json.dumps(data,indent=2),'utf8')
    print(data)

if __name__=='__main__':
    tx.base=D/'v330/final/film.mp4'
    tx.first,tx.stop=255,278
    tx.Through=Zenith
    action=sys.argv[1]
    if action=='test':
        target=O/'ramp.mp4'
        tx.print_light(target,1024)
        contact(target,[0,5,7,10,12,14,16,17,18,19,20,22],'ramp',432,3)
    elif action in ('finish','check'):
        if action=='finish':
            tx.finish()
            tx.proofs()
        from contextlib import redirect_stdout
        from io import StringIO
        # v330's checker prints its own source range. Report ours below.
        with redirect_stdout(StringIO()):
            tx.check()
        details()
    else:raise ValueError(action)
