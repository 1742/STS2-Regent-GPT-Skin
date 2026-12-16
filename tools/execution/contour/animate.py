"""Existing offline pipeline, isolated take log and frame table."""
import sys
from pathlib import Path
import json
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'dawn'))
import take
if __name__=='__main__':
    take.HERE=take.render.HERE=take.plates.HERE=HERE
    take.main()
