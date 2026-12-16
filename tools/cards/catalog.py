"""Read the production card list. Paths in the list are relative to the mod project."""
from pathlib import Path, PurePosixPath
import json
import re

ROOT = Path(__file__).resolve().parents[2]
cards = json.loads((ROOT / 'tools/inventory/cards.json').read_text('utf8'))['cards']

if len(cards) != 95 or len({c['id'] for c in cards}) != 95:
    raise ValueError('Expected 95 distinct portrait IDs')
for card in cards:
    key = card['id']
    path = PurePosixPath(card['source'])
    if (not re.fullmatch(r'[a-z0-9_]+', key) or len(path.parts) != 7 or
            path.parts[:2] != ('assets', 'cards') or '..' in path.parts or
            path.parts[3:] != (key, card['version'], 'source', 'art.png') or
            not re.fullmatch(r'[a-z0-9_]+\.jpg', card['frame'])):
        raise ValueError(f'Invalid card entry {key}')
