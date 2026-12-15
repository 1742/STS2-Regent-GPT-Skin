"""Selected director's mix and cue sheets."""
from resonator import *

def mix():
    m=iron_night()
    return take('v206/splinter',m,variant(m,3))

if __name__=='__main__':mix()
