# Acabamento "Noir da Serra" sobre os renders do Blender: sombras azul-chuva, luzes sépia,
# vinheta e grão de filme. Escreve assets/rooms/<id>.jpg e assets/hotspots.js.
# Uso: python3 grade.py <pasta_dos_renders> <pasta_do_jogo>
import sys, os, json
import numpy as np
from PIL import Image

src, game = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(game, 'assets', 'rooms'), exist_ok=True)
rng = np.random.default_rng(7)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    im = np.asarray(Image.open(os.path.join(src, f)).convert('RGB')).astype(np.float32) / 255
    h, w, _ = im.shape
    lum = im @ np.array([0.299, 0.587, 0.114], np.float32)
    shadow = np.array([0.36, 0.48, 0.60], np.float32)   # azul-chuva
    light = np.array([0.85, 0.76, 0.60], np.float32)    # sépia-papel
    tint = shadow[None, None] * (1 - lum[..., None]) + light[None, None] * lum[..., None]
    toned = im * 0.62 + (lum[..., None] * tint) * 0.38 * 1.25
    toned = np.clip((toned - 0.02) * 1.12, 0, 1) ** 0.92  # contraste e um pouco mais de luz nos médios
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    vig = np.clip(1.08 - 0.42 * d ** 2.2, 0.35, 1)
    toned *= vig[..., None]
    toned += rng.normal(0, 0.018, (h, w, 1)).astype(np.float32)
    out = Image.fromarray((np.clip(toned, 0, 1) * 255).astype(np.uint8))
    out.save(os.path.join(game, 'assets', 'rooms', f.replace('.png', '.jpg')), quality=86)
    print('graded', f)
hs = json.load(open(os.path.join(src, 'hotspots.json')))
with open(os.path.join(game, 'assets', 'hotspots.js'), 'w') as fh:
    fh.write('// Gerado por blender/grade.py a partir dos renders: área clicável de cada objeto "hs" (x, y, w, h em 0..1).\n')
    fh.write('window.HOTSPOTS = ' + json.dumps(hs, indent=1) + ';\n')
print('hotspots', {k: len(v) for k, v in hs.items()})
