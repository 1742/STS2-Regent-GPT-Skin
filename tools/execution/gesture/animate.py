"""Generate the new takes without changing or overwriting the previous production."""
from pathlib import Path
import sys
import json

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'dawn'))
import take

if __name__=='__main__':
    take.HERE=take.render.HERE=take.plates.HERE=HERE
    for spec in sys.argv[1:]:
        record=HERE/'shots'/(spec+'.json')
        if record.is_file():
            version=json.loads(record.read_text(encoding='utf8'))['version']
            if int(version.lstrip('v'))<232:
                raise ValueError('earlier editions are read-only')
    take.main()
