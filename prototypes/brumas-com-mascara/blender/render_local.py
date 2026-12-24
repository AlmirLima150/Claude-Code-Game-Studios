# Renderiza cômodos com o bpy local (quando o Blender do usuário não está conectado).
# Uso: python3 render_local.py <saida_dir> <scale%> <samples> <room> [<room> ...]
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import bpy, rooms

out, pct, samples, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
os.makedirs(out, exist_ok=True)
hs_all = {}
hp = os.path.join(out, 'hotspots.json')
if os.path.exists(hp):
    hs_all = json.load(open(hp))
for n in names:
    sc = rooms.build_room(n)
    sc.render.resolution_percentage = pct
    sc.cycles.samples = samples
    sc.render.threads_mode = 'AUTO'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.join(out, f'{n}.png')
    hs_all[n] = rooms.hotspots()
    bpy.ops.render.render(write_still=True)
    print('rendered', n, flush=True)
json.dump(hs_all, open(hp, 'w'), indent=1)
