"""Reference exposures (re-extractable PNGs from the lossless local reels)."""
from exposure import *
def pull(names):
    with Library() as lib:
        for label in names:
            name,tail=label.split(':')
            ids=[]
            for spec in tail.split(','):
                v=[int(k) for k in spec.split('-')]
                ids.extend(range(v[0],v[-1]+1))
            prev=None
            print(name)
            for t in ids:
                dest=TEMP/f'look/{name}{t}.png'
                a=lib.frame(name,t)
                if prev is not None:print('%d:%.2f'%(t,np.mean(cv.absdiff(a,prev))),end='  ')
                if not dest.exists():still(dest,a)
                prev=a
            print()
if __name__=='__main__':
    pull(sys.argv[1:] or ['catchlight:0-38','skim:2-28,32,36','tuck:0-7','fallwind:6-21'])
