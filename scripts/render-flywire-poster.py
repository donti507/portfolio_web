import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

dest = Path(__file__).resolve().parents[1] / 'public' / 'research' / 'flywire-783'
metadata = json.loads((dest / 'metadata.json').read_text())
overview = metadata['levels']['overview']
bundle = (dest / overview['file']).read_bytes()

width, height = 1728, 1170
frame = (width / 2, height / 2)
scale = min(width * 0.39, height * 0.45)
center = np.array(metadata['bounds']['center'])
normal = 2 / max(metadata['bounds']['size'])
c_y, s_y = np.cos(-0.07), np.sin(-0.07)
c_x, s_x = np.cos(0.02), np.sin(0.02)
rotation = np.array([[c_y, 0, s_y], [s_x * s_y, c_x, -s_x * c_y], [-c_x * s_y, s_x, c_x * c_y]])
image = Image.new('RGBA', (width, height))
for highlight in (False, True):
    layer = Image.new('RGBA', (width, height))
    draw = ImageDraw.Draw(layer)
    for (offset, point_count, edge_count), neuron in zip(overview['records'], metadata['neurons']):
        if (neuron['family'] == 'EPG') != highlight:
            continue
        coords = np.frombuffer(bundle, dtype='<f4', offset=offset + 8, count=point_count * 3).reshape(-1, 3)
        coords = (coords - center) * normal @ rotation.T
        edges = np.frombuffer(bundle, dtype='<u4', offset=offset + 8 + point_count * 12, count=edge_count * 2).reshape(-1, 2)
        depth = coords[:, 2]
        perspective = 3.4 / (3.4 - depth) * scale
        x = frame[0] + coords[:, 0] * perspective
        y = frame[1] - coords[:, 1] * perspective
        for start, end in edges:
            near = float(np.clip((depth[start] + depth[end]) * 0.5 + 0.6, 0.3, 1.0))
            color = (78, 223, 236, round(145 + near * 100)) if highlight else (195, 220, 227, round(33 + 130 * near))
            draw.line((x[start], y[start], x[end], y[end]), fill=color, width=2 if highlight else 1)
    image = Image.alpha_composite(image, layer)
image.resize((1152, 780), Image.Resampling.LANCZOS).save(dest / 'overview.webp', 'WEBP', quality=89, method=6)
