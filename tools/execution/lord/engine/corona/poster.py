from exposure import *
from lapwing import expose,FOLIO,lid
from PIL import Image,ImageDraw,ImageFont
def lettering():
    w,h=1200,596
    im=Image.new('RGBA',(w,h))
    draw=ImageDraw.Draw(im)
    ivory='#fff2de'
    brass='#ffcd7a'
    def label(x,y,word,size,colour=ivory,font='simsun.ttc',weight=1):
        face=ImageFont.truetype('C:/Windows/Fonts/'+font,size)
        draw.text((x,y),word,colour,face,anchor='mm',stroke_width=weight)
    for j,c in enumerate('君王之剑'):label(235+239*j,155,c,199,ivory,'simsun.ttc',5)
    draw.line((95,307,1090,307),brass,4)
    for x in [95,1090]:
        draw.polygon([(x-23,307),(x,282),(x+23,307),(x,332)],brass)
    for x,txt,number in [(99,'伤害','156'),(502,'溢出','71'),(861,'回合','9')]:
        label(x+67,453,txt,66,brass,'simsun.ttc',2)
        label(x+154+len(number)*31,443,number,131,ivory,'timesbd.ttf')
    contour=Image.new('RGBA',(w,h),'#0f091f')
    contour.putalpha(Image.fromarray(cv.dilate(np.asarray(im)[:,:,3],cv.getStructuringElement(cv.MORPH_ELLIPSE,(25,25)))))
    return np.asarray(Image.alpha_composite(contour,im))
class Poster:
    def __init__(self,w):
        self.s=Studio(*size(w))
        self.text=self.s.update('type',lettering())
        self.card=self.s.update('card',read('assets/cards/game/sovereign_blade.big.webp'))
    def frame(self,j,day=None):
        f=max(0,j-36)%168
        person=read(FOLIO/('t%02d.png'%j)) if j<36 else expose((f//2)%42,lid(84+f))
        s=self.s
        s.draw(script('plate.frag'),'hold',dict(hero=s.update('hero',person),letters=self.text,
            gild='v001/art/aurora.png',card=self.card,day=s.update('day',day) if day is not None else self.card),dict(t=float(j),phase=f/168.))
        return s.pixels('hold')
if __name__=='__main__':
    p=Poster(1088)
    for j in [24,36,75,110]:still(R/('print%d.jpg'%j),p.frame(j))
