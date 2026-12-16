"""Dusk behind the veil, black water and ash, sheets of light with an early peak."""
from zenith import *
class LowWater(Planet):
    palette=12
    distance=.773
    foam=4
    form=4
    column=.912
    def relight(self,f):
        opts=super().relight(f)
        opts.update(columnShade=self.column)
        return opts
if __name__=='__main__':
    candidates=[(label,dict(palette=p,distance=d,bore=k)) for label,p,d,k in [
        ('near',12,.773,1),('low',13,.664,2),('high',14,.836,3)]]
    rush(LowWater,'v197/sky',candidates,229,277,[238,247,254,261,266,271],width=1024,cols=3,small=399)
    candidates=[('white',dict(form=2,foam=1,column=0.)),('pitch',dict(form=4,foam=4,column=.912)),
                ('black',dict(form=5,foam=5,column=1.1))]
    rush(LowWater,'v197/wash',candidates,270,294,[274,277,280,283,285,288,292],width=1120,cols=3,small=395)
