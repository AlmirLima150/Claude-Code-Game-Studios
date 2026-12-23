#!/usr/bin/env python3
# PROTOTYPE - NOT FOR PRODUCTION
"""Embute os retratos e as figuras do cartaz (blender/retrato.py) em assets/retratos.js. Uso: empacota_retratos.py <pasta fotos> <saida>"""
import base64, io, json, os, sys
from PIL import Image

fotos, destino = sys.argv[1:3]
saida = {}
for n in ("rafael", "clarice", "otavio", "vicente", "marina"):
    b = open(os.path.join(fotos, f"retrato_{n}.jpg"), "rb").read()
    saida[n] = "data:image/jpeg;base64," + base64.b64encode(b).decode()
for n in ("rafael", "coronel"):
    b = io.BytesIO(); Image.open(os.path.join(fotos, f"cartaz_{n}.png")).save(b, "WEBP", quality=88)
    saida["cartaz_" + n] = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
with open(destino, "w") as f:
    f.write("// PROTOTYPE - NOT FOR PRODUCTION\n// Retratos feitos no Blender. Gerado por blender/empacota_retratos.py; nao edite a mao.\nconst RETRATOS=" + json.dumps(saida) + ";\n")
print(os.path.getsize(destino) // 1024, "KB")
