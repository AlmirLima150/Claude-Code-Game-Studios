#!/usr/bin/env python3
# PROTOTYPE - NOT FOR PRODUCTION
"""Junta o que o Blender assou (malhas .bin, mapas de luz .npy) em assets/cenario.js, que o jogo le por file://.

Uso: python3 empacota.py <pasta assado> <assets/cenario.js>
Cada mapa passa por reducao de ruido (OIDN), e dividido pelo percentil 99.5 e gravado como JPEG em sRGB;
o numero por que foi dividido vai junto para o jogo devolver a intensidade.
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

origem, destino = sys.argv[1], sys.argv[2]

# afinacao: quanto a luz de cada comodo rende na tela, e onde ele fica (x0, x1, z0, z1) na grade de sondas
GANHO = {
    "biblioteca": (1.2, 0, 8, 0, 8), "jantar": (1.55, 0, 8, 8, 16), "escritorio": (2.0, 12, 20, 0, 8), "corredor": (1.6, 8, 28, 16, 19),
    "q_rafael": (1.25, 8, 28, 19, 24), "q_marina": (1.25, 0, 0, 0, 0), "q_clarice": (1.25, 0, 0, 0, 0), "q_otavio": (1.25, 0, 0, 0, 0),
    "jardim": (0.75, -2, 24, -10, 0), "adega": (1.7, 40, 48, -8, 0), "estante_movel": (1.2, 0, 0, 0, 0),
}


def limpa_ruido(a):
    import oidn
    a = np.ascontiguousarray(a.astype(np.float32))
    d = oidn.NewDevice(); oidn.CommitDevice(d)
    f = oidn.NewFilter(d, "RTLightmap")
    out = np.zeros_like(a)
    oidn.SetSharedFilterImage(f, "color", a, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0])
    oidn.SetSharedFilterImage(f, "output", out, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0])
    oidn.CommitFilter(f); oidn.ExecuteFilter(f)
    oidn.ReleaseFilter(f); oidn.ReleaseDevice(d)
    return np.maximum(out, 0)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def jpeg(a, faixa, q):
    a = a / faixa; topo = a.max(axis=2, keepdims=True)  # joelho suave: perto das lampadas a cor se mantem
    a = a * np.where(topo > 0.7, (0.7 + 0.3 * (1 - np.exp(-(topo - 0.7) / 0.3))) / np.maximum(topo, 1e-6), 1)
    im = Image.fromarray((srgb(a) * 255 + 0.5).astype(np.uint8)[::-1])
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, subsampling=0)
    return base64.b64encode(b.getvalue()).decode()


man = json.load(open(os.path.join(origem, "malhas.json")))
saida = {"mat": man["mat"], "salas": {}, "sondas": {}}
for sala, m in man["salas"].items():
    m["bin"] = base64.b64encode(open(os.path.join(origem, sala + ".bin"), "rb").read()).decode()
    m["luz"] = {}
    for ato in (1, 2):
        p = os.path.join(origem, f"{sala}_{ato}.npy")
        if not os.path.exists(p):
            continue
        a = np.nan_to_num(np.load(p).astype(np.float32))
        vazio = a.sum(axis=2) <= 1e-7
        i = ndimage.distance_transform_edt(vazio, return_distances=False, return_indices=True)
        a = limpa_ruido(a[i[0], i[1]])
        faixa = float(np.clip(np.percentile(a[~vazio].max(axis=1), 99.5), 0.05, 1.2))
        m["luz"][ato] = [round(faixa * GANHO.get(sala, (1,))[0], 5), jpeg(a, faixa, 88)]
        print(sala, ato, "faixa %.3f" % faixa, "%d KB" % (len(m["luz"][ato][1]) * 3 // 4096), "vazio %.0f%%" % (vazio.mean() * 100))
    saida["salas"][sala] = m
for ato in (1, 2):
    p = os.path.join(origem, f"sondas_{ato}.npy")
    if not os.path.exists(p):
        continue
    a = np.nan_to_num(np.load(p).astype(np.float32))
    # celula dentro de movel fica preta em varias faces: usa a vizinha acesa mais proxima
    nx = a.shape[1] // 6
    cel = a.reshape(a.shape[0], 6, nx, 3)
    ruim = (cel.max(axis=3) < 2e-4).sum(axis=1) >= 5
    i = ndimage.distance_transform_edt(ruim, return_distances=False, return_indices=True)
    cel = cel[i[0], :, i[1], :].transpose(0, 2, 1, 3).reshape(a.shape)
    for g, x0, x1, z0, z1 in GANHO.values():
        for f in range(6):
            cel[int((z0 + 10) * 2):int((z1 + 10) * 2), f * nx + int((x0 + 2) * 2):f * nx + int((x1 + 2) * 2)] *= g
    faixa = float(np.percentile(cel.max(axis=2), 99.7))
    b = io.BytesIO(); Image.fromarray((srgb(cel / faixa) * 255 + 0.5).astype(np.uint8)).save(b, "PNG")
    saida["sondas"][ato] = [round(faixa, 5), base64.b64encode(b.getvalue()).decode()]
    print("sondas", ato, "faixa %.3f" % faixa, "ruins", int(ruim.sum()))
p = os.path.join(origem, "gente.json")
if os.path.exists(p):  # pessoas: malha e sombra de contato (AO), sem luz assada
    g = json.load(open(p)); saida["mat"].update(g["mat"]); saida["gente"] = {}
    for nome, m in g["salas"].items():
        m["bin"] = base64.b64encode(open(os.path.join(origem, nome + ".bin"), "rb").read()).decode()
        a = np.load(os.path.join(origem, nome + "_ao.npy")).astype(np.float32); a = ndimage.gaussian_filter(np.nan_to_num(a), 0.7)
        b = io.BytesIO(); Image.fromarray((np.clip(0.12 + 0.88 * a, 0, 1) * 255 + 0.5).astype(np.uint8)[::-1]).save(b, "JPEG", quality=85)
        m["ao"] = base64.b64encode(b.getvalue()).decode(); saida["gente"][nome.replace("gente_", "")] = m
        print(nome, m["verts"], "verts", len(m["ao"]) * 3 // 4096, "KB de AO")
with open(destino, "w") as f:
    f.write("// PROTOTYPE - NOT FOR PRODUCTION\n// Cenario e luz assados no Blender. Gerado por blender/empacota.py; nao edite a mao.\nconst CENARIO=" + json.dumps(saida, separators=(",", ":")) + ";\n")
print("total %.1f MB" % (os.path.getsize(destino) / 1e6))
