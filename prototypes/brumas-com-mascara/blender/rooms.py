# PROTOTYPE - NOT FOR PRODUCTION
# Brumas com Máscara: cada cômodo da pousada, modelado por código no Blender.
# Roda em qualquer Blender 4.x/5.x: build_room('<id>') monta o cômodo numa cena limpa,
# hotspots() devolve as áreas clicáveis (objetos com a propriedade "hs") em 0..1 da imagem.
import bpy, math, random
from mathutils import Vector

W, H = 1280, 720

# ---------------------------------------------------------------- base
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 4
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Punchy'
    except Exception:
        pass
    sc.view_settings.exposure = 0.9
    world = bpy.data.worlds.new('W'); sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (0.004, 0.006, 0.012, 1)
    bg.inputs[1].default_value = 1.0
    return sc

_mats = {}
def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_str=0.0, noise=0.0, scale=8.0, alpha=1.0, glass=False):
    key = name
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if glass:
        p.inputs['Transmission Weight'].default_value = 1.0
        p.inputs['IOR'].default_value = 1.5
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1)
        p.inputs['Emission Strength'].default_value = emit_str
    if noise > 0:  # variação sutil de cor (madeira, papel de parede, pedra)
        tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = scale
        tex.inputs['Detail'].default_value = 6
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        c0 = tuple(max(0, c * (1 - noise)) for c in color); c1 = tuple(min(1, c * (1 + noise)) for c in color)
        ramp.color_ramp.elements[0].color = (*c0, 1); ramp.color_ramp.elements[1].color = (*c1, 1)
        nt.links.new(tex.outputs['Fac'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    _mats[key] = m
    return m

def stripes_mat(name, c1, c2, freq=30.0, rough=0.8):
    if name in _mats: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
    wave = nt.nodes.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = freq
    wave.wave_profile = 'SIN'
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(wave.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    _mats[name] = m
    return m

def checker_mat():
    if 'checker' in _mats: return _mats['checker']
    m = bpy.data.materials.new('checker'); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
    ch = nt.nodes.new('ShaderNodeTexChecker'); ch.inputs['Scale'].default_value = 18
    ch.inputs['Color1'].default_value = (0.04, 0.04, 0.045, 1); ch.inputs['Color2'].default_value = (0.42, 0.39, 0.33, 1)
    nt.links.new(ch.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.3
    _mats['checker'] = m
    return m

def _finish(o, m, hs=None, bevel=0.0):
    if m: o.data.materials.append(m)
    if hs: o['hs'] = hs
    if bevel > 0:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = 2
    return o

def box(loc, size, m=None, rot=(0, 0, 0), hs=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, m, hs, bevel)

def cyl(loc, r, depth, m=None, rot=(0, 0, 0), hs=None, verts=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    return _finish(o, m, hs)

def sphere(loc, r, m=None, scale=(1, 1, 1), hs=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.active_object; o.scale = scale
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
    return _finish(o, m, hs)

def lathe(points, loc, m=None, hs=None, steps=40):
    """Gira um perfil (r, z) em volta do eixo Z: garrafas, taças, vasos."""
    me = bpy.data.meshes.new('lathe'); verts = []; faces = []
    n = len(points)
    for i in range(steps):
        a = 2 * math.pi * i / steps
        for r, z in points:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(steps):
        j = (i + 1) % steps
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('lathe', me); bpy.context.collection.objects.link(o)
    o.location = loc
    for poly in me.polygons: poly.use_smooth = True
    return _finish(o, m, hs)

def plane(loc, size, m=None, rot=(0, 0, 0), hs=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, m, hs)

def point_light(loc, color, energy, radius=0.1, name='L'):
    d = bpy.data.lights.new(name, 'POINT'); d.color = color; d.energy = energy
    d.shadow_soft_size = radius
    o = bpy.data.objects.new(name, d); o.location = loc; bpy.context.collection.objects.link(o)
    return o

def area_light(loc, rot, color, energy, size=(1, 1), name='A', spread=180):
    d = bpy.data.lights.new(name, 'AREA'); d.color = color; d.energy = energy
    d.spread = math.radians(spread)
    d.shape = 'RECTANGLE'; d.size, d.size_y = size
    o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = rot
    o.visible_camera = False
    bpy.context.collection.objects.link(o)
    return o

def spot_light(loc, rot, color, energy, angle=60, name='S'):
    d = bpy.data.lights.new(name, 'SPOT'); d.color = color; d.energy = energy
    d.spot_size = math.radians(angle); d.spot_blend = 0.6; d.shadow_soft_size = 0.2
    o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = rot
    bpy.context.collection.objects.link(o)
    return o

def camera(loc, look, lens=20, fill=50):
    d = bpy.data.cameras.new('Cam'); d.lens = lens
    o = bpy.data.objects.new('Cam', d); bpy.context.collection.objects.link(o)
    o.location = loc
    direction = Vector(look) - Vector(loc)
    o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    # luz de preenchimento fraca vinda do lado da câmera (o "lampião" do detetive)
    fwd = direction.normalized()
    area_light(Vector(loc) - fwd * 0.3 + Vector((0, 0, -0.45)), o.rotation_euler, (1.0, 0.75, 0.5), fill, (2.0, 1.0), name='fill', spread=90)
    return o

# ---------------------------------------------------------------- paleta
WARM = (1.0, 0.62, 0.32)
COOL = (0.35, 0.5, 0.9)
def palette():
    return dict(
        wood=mat('wood', (0.09, 0.045, 0.022), 0.45, noise=0.35, scale=3),
        woodl=mat('woodl', (0.2, 0.11, 0.05), 0.5, noise=0.3, scale=4),
        floor=stripes_mat('floor', (0.06, 0.03, 0.015), (0.11, 0.06, 0.03), freq=9, rough=0.35),
        wall=mat('wall', (0.045, 0.07, 0.065), 0.85, noise=0.25, scale=14),
        wall2=mat('wall2', (0.11, 0.075, 0.05), 0.85, noise=0.2, scale=14),
        trim=mat('trim', (0.05, 0.03, 0.018), 0.4),
        rug=mat('rug', (0.22, 0.03, 0.03), 0.95, noise=0.5, scale=25),
        brass=mat('brass', (0.8, 0.55, 0.22), 0.3, metal=1.0),
        silver=mat('silver', (0.8, 0.8, 0.82), 0.2, metal=1.0),
        paper=mat('paper', (0.75, 0.66, 0.48), 0.9),
        cloth=mat('cloth', (0.5, 0.46, 0.4), 0.95),
        black=mat('black', (0.012, 0.012, 0.015), 0.7),
        leather=mat('leather', (0.14, 0.035, 0.02), 0.45, noise=0.3, scale=20),
        green=mat('green', (0.03, 0.12, 0.06), 0.6),
        glass=mat('glass', (0.9, 0.85, 0.7), 0.05, glass=True),
        night=mat('night', (0.0, 0.0, 0.0), 1.0, emit=(0.12, 0.2, 0.45), emit_str=0.6),
        mud=mat('mud', (0.28, 0.07, 0.03), 0.95, noise=0.6, scale=40),
        puddle=mat('puddle', (0.01, 0.012, 0.015), 0.02),
        bulb=mat('bulb', (1, 0.8, 0.5), 0.5, emit=(1.0, 0.6, 0.3), emit_str=12),
        flame=mat('flame', (1, 0.7, 0.3), 0.5, emit=(1.0, 0.55, 0.2), emit_str=25),
        china=mat('china', (0.8, 0.8, 0.75), 0.25),
        wine=mat('wine', (0.25, 0.01, 0.02), 0.3),
        iron=mat('iron', (0.05, 0.05, 0.05), 0.4, metal=1.0),
        plant=mat('plant', (0.03, 0.14, 0.04), 0.6),
        terra=mat('terra', (0.35, 0.12, 0.06), 0.8),
        brick=mat('brick', (0.16, 0.06, 0.04), 0.9, noise=0.5, scale=10),
    )

def shell(P, w=9.0, d=6.0, h=3.2, wall='wall', ceiling=True):
    """Chão, paredes do fundo e laterais, rodapé e sanca."""
    plane((0, d / 2, 0), (w, d + 2), P['floor'])
    box((0, d, h / 2), (w, 0.1, h), P[wall])
    box((-w / 2, d / 2, h / 2), (0.1, d + 2, h), P[wall])
    box((w / 2, d / 2, h / 2), (0.1, d + 2, h), P[wall])
    if ceiling:
        box((0, d / 2, h), (w, d + 2, 0.1), P['trim'])
    box((0, d - 0.06, 0.08), (w, 0.04, 0.16), P['trim'])
    box((0, d - 0.06, h - 0.1), (w, 0.06, 0.12), P['trim'])
    # lambri de madeira na metade de baixo
    box((0, d - 0.04, 0.5), (w, 0.03, 1.0), P['wood'])
    box((-w / 2 + 0.04, d / 2, 0.5), (0.03, d + 2, 1.0), P['wood'])
    box((w / 2 - 0.04, d / 2, 0.5), (0.03, d + 2, 1.0), P['wood'])

def books(P, x0, x1, y, z, depth=0.25, rng=None, hs=None):
    rng = rng or random.Random(3)
    cols = [(0.25, 0.04, 0.03), (0.05, 0.1, 0.06), (0.14, 0.08, 0.04), (0.04, 0.05, 0.12), (0.4, 0.3, 0.16), (0.1, 0.02, 0.05)]
    x = x0
    i = 0
    while x < x1 - 0.03:
        bw = rng.uniform(0.03, 0.07); bh = rng.uniform(0.2, 0.32)
        if x + bw > x1: break
        c = cols[rng.randrange(len(cols))]
        m = mat(f'book{cols.index(c)}', c, 0.6, noise=0.2, scale=30)
        tilt = rng.uniform(-0.12, 0.12) if rng.random() < 0.08 else 0
        box((x + bw / 2, y, z + bh / 2), (bw, depth * rng.uniform(0.8, 1.0), bh), m, rot=(0, tilt, 0), hs=hs)
        x += bw + 0.004; i += 1
        if rng.random() < 0.04: x += rng.uniform(0.05, 0.15)

def bookcase(P, x, y, w=1.8, h=2.6, shelves=6, hs=None, seed=1):
    t = 0.05
    box((x, y + 0.15, h / 2), (w, 0.04, h), P['wood'], hs=hs)
    box((x - w / 2, y, h / 2), (t, 0.35, h), P['wood'], hs=hs)
    box((x + w / 2, y, h / 2), (t, 0.35, h), P['wood'], hs=hs)
    box((x, y, h), (w + 0.1, 0.4, 0.08), P['wood'], hs=hs)
    rng = random.Random(seed)
    for i in range(shelves):
        z = 0.1 + i * (h - 0.2) / shelves
        box((x, y, z), (w, 0.34, t), P['wood'], hs=hs)
        books(P, x - w / 2 + 0.04, x + w / 2 - 0.04, y, z + t / 2, rng=rng, hs=hs)

def window(P, x, y, z, w=1.4, h=1.9, hs=None, curtains=True, energy=220):
    plane((x, y - 0.04, z), (w, h), P['night'], rot=(math.pi / 2, 0, 0), hs=hs)
    rng = random.Random(int(x * 10))
    for i in range(14):  # gotas escorrendo no vidro
        gx = x + rng.uniform(-w / 2, w / 2); gz = z + rng.uniform(-h / 2, h / 2)
        box((gx, y - 0.05, gz), (0.008, 0.005, rng.uniform(0.05, 0.25)), mat('drop', (0.5, 0.6, 0.9), 0.1, emit=(0.4, 0.55, 0.9), emit_str=1.5))
    for dx in (-w / 2, 0, w / 2):
        box((x + dx, y - 0.07, z), (0.05, 0.06, h), P['trim'], hs=hs)
    for dz in (-h / 2, -h / 6, h / 6, h / 2):
        box((x, y - 0.07, z + dz), (w, 0.06, 0.05), P['trim'], hs=hs)
    box((x, y - 0.12, z - h / 2 - 0.05), (w + 0.3, 0.25, 0.06), P['trim'])
    # chuva escorrendo: faixas de vidro na frente
    if curtains:
        cm = mat('curtain', (0.18, 0.02, 0.03), 0.9, noise=0.4, scale=3)
        for s in (-1, 1):
            cyl((x + s * (w / 2 + 0.25), y - 0.15, z + 0.1), 0.22, h + 0.6, cm, verts=12)
    area_light((x, y - 0.4, z), (math.radians(-90), 0, 0), COOL, energy, (w, h), name='rain', spread=55)

def lamp(P, x, y, z, energy=60, shade=True):
    cyl((x, y, z), 0.05, 0.06, P['bulb'])
    if shade:
        cyl((x, y, z + 0.1), 0.18, 0.22, mat('shade', (0.6, 0.4, 0.2), 0.8), r2=0.1)
    point_light((x, y, z), WARM, energy, 0.08)

def frame_pic(P, x, y, z, w, h, m, hs=None, side=False):
    if side:  # na parede esquerda, virado para +X
        box((x, y, z), (0.04, w + 0.08, h + 0.08), P['brass'], hs=hs)
        plane((x + 0.025, y, z), (w, h), m, rot=(math.pi / 2, 0, math.pi / 2), hs=hs)
    else:
        box((x, y, z), (w + 0.08, 0.04, h + 0.08), P['brass'], hs=hs)
        plane((x, y - 0.025, z), (w, h), m, rot=(math.pi / 2, 0, 0), hs=hs)

def door(P, x, y, w=1.0, h=2.2, hs=None, rotz=0.0, open_angle=0.0, m=None):
    m = m or P['wood']
    bpy.ops.object.empty_add(location=(x, y, 0)); piv = bpy.context.active_object
    piv.rotation_euler = (0, 0, rotz)
    parts = []
    parts.append(box((0, 0, h / 2), (w + 0.16, 0.1, h + 0.1), P['trim'], hs=hs))  # batente
    leaf = box((0, -0.06, h / 2), (w, 0.05, h), m, hs=hs, bevel=0.01)
    for dz in (0.55, 1.5):
        parts.append(box((0, -0.09, dz), (w * 0.7, 0.02, 0.6), P['woodl'], hs=hs))
    knob = sphere((w / 2 - 0.1, -0.12, 1.0), 0.035, P['brass'], hs=hs)
    for o in parts + [leaf, knob]:
        o.parent = piv
    return piv

def chair(P, x, y, rot=0, m=None):
    m = m or P['wood']
    bpy.ops.object.empty_add(location=(x, y, 0)); piv = bpy.context.active_object
    piv.rotation_euler = (0, 0, rot)
    objs = [box((0, 0, 0.45), (0.45, 0.45, 0.05), m),
            box((0, 0.2, 0.9), (0.45, 0.05, 0.85), m)]
    for dx in (-0.2, 0.2):
        for dy in (-0.2, 0.2):
            objs.append(box((dx, dy, 0.22), (0.04, 0.04, 0.45), m))
    for o in objs: o.parent = piv
    return piv

def armchair(P, x, y, rot=0, m=None):
    m = m or P['leather']
    bpy.ops.object.empty_add(location=(x, y, 0)); piv = bpy.context.active_object
    piv.rotation_euler = (0, 0, rot)
    objs = [box((0, 0, 0.3), (0.9, 0.85, 0.35), m, bevel=0.06),
            box((0, 0.38, 0.8), (0.9, 0.2, 0.75), m, bevel=0.08),
            box((-0.42, 0, 0.55), (0.18, 0.85, 0.3), m, bevel=0.07),
            box((0.42, 0, 0.55), (0.18, 0.85, 0.3), m, bevel=0.07)]
    for o in objs: o.parent = piv
    return piv

def table(P, x, y, w, d, h=0.75, m=None, cloth=None):
    m = m or P['wood']
    box((x, y, h), (w, d, 0.05), m, bevel=0.01)
    for dx in (-w / 2 + 0.08, w / 2 - 0.08):
        for dy in (-d / 2 + 0.08, d / 2 - 0.08):
            box((x + dx, y + dy, h / 2), (0.06, 0.06, h), m)
    if cloth:
        box((x, y, h + 0.03), (w + 0.1, d + 0.1, 0.01), cloth)
        for s in (-1, 1):
            box((x, y + s * (d / 2 + 0.05), h - 0.12), (w + 0.1, 0.01, 0.3), cloth)

def candle(P, x, y, z, energy=8):
    cyl((x, y, z + 0.1), 0.02, 0.2, P['paper'])
    sphere((x, y, z + 0.23), 0.012, P['flame'], scale=(1, 1, 2.2))
    point_light((x, y, z + 0.3), (1.0, 0.55, 0.25), energy, 0.02)

# ---------------------------------------------------------------- cômodos
def biblioteca(P):
    shell(P, w=9, d=6)
    plane((0.3, 2.9, 0.005), (4.6, 3.2), P['rug'])
    # estante com a passagem (esquerda do fundo) e outra estante (direita do fundo)
    bookcase(P, -2.7, 5.65, w=2.0, hs='hs_estante', seed=4)
    bookcase(P, 2.9, 5.65, w=2.0, seed=9)
    # barro no tapete perto da estante
    rng = random.Random(7)
    for i in range(9):
        sphere((-2.4 + rng.uniform(-0.5, 0.6), 4.6 - i * 0.22 + rng.uniform(-0.05, 0.05), 0.01), 0.07,
               P['mud'], scale=(1.3, 0.8, 0.08), hs='hs_tapete')
    # janela central
    window(P, 0.2, 5.95, 1.75, w=1.5, h=2.0, hs='hs_janela')
    # porta (parede direita)
    door(P, 4.45, 4.3, hs='hs_porta', rotz=math.radians(90))
    box((4.33, 3.95, 1.0), (0.04, 0.03, 0.12), P['brass'], hs='hs_porta')  # chave
    # poltrona com a manta
    armchair(P, -0.9, 3.0, rot=math.radians(-25))
    sphere((-0.9, 2.95, 0.65), 0.4, mat('manta', (0.33, 0.27, 0.18), 0.95, noise=0.3, scale=6), scale=(1.2, 1.0, 0.55))
    # mesinha com decantador e taça
    cyl((0.25, 2.5, 0.3), 0.3, 0.6, P['wood'])
    cyl((0.25, 2.5, 0.61), 0.34, 0.03, P['wood'])
    lathe([(0.0, 0), (0.09, 0.0), (0.11, 0.06), (0.1, 0.14), (0.04, 0.22), (0.03, 0.3), (0.0, 0.3)],
          (0.35, 2.55, 0.63), P['glass'], hs='hs_decantador')
    lathe([(0.0, 0), (0.035, 0.0), (0.035, 0.2), (0.0, 0.2)], (0.35, 2.55, 0.64), mat('cognac', (0.5, 0.18, 0.03), 0.1, glass=False))
    sphere((0.35, 2.55, 0.9), 0.04, P['glass'], hs='hs_decantador')
    lathe([(0.0, 0), (0.04, 0.0), (0.01, 0.01), (0.008, 0.07), (0.05, 0.1), (0.055, 0.14), (0.0, 0.14)],
          (0.1, 2.4, 0.63), P['glass'], hs='hs_taca')
    # escrivaninha com o contrato e abajur
    table(P, 2.6, 2.3, 1.5, 0.75, m=P['wood'])
    box((2.4, 2.25, 0.79), (0.42, 0.3, 0.005), P['paper'], rot=(0, 0, 0.15), hs='hs_contrato')
    box((2.5, 2.3, 0.795), (0.42, 0.3, 0.005), P['paper'], rot=(0, 0, -0.05), hs='hs_contrato')
    cyl((2.5, 2.1, 0.81), 0.01, 0.14, P['black'], rot=(0, math.pi / 2, 0.3), hs='hs_contrato')
    cyl((3.1, 2.45, 0.85), 0.08, 0.04, P['brass'])
    cyl((3.1, 2.45, 1.05), 0.015, 0.4, P['brass'])
    lamp(P, 3.1, 2.45, 1.25, energy=45)
    # relógio de parede caído no chão
    cyl((1.4, 1.5, 0.05), 0.3, 0.1, P['wood'], rot=(0, 0, 0), hs='hs_relogio')
    cyl((1.4, 1.5, 0.11), 0.24, 0.01, P['paper'], hs='hs_relogio')
    box((1.4, 1.5 + 0.08, 0.12), (0.015, 0.16, 0.005), P['black'], hs='hs_relogio')
    box((1.4 + 0.05, 1.5 - 0.02, 0.12), (0.12, 0.012, 0.005), P['black'], rot=(0, 0, 0.6), hs='hs_relogio')
    box((1.55, 1.05, 0.02), (0.08, 0.5, 0.02), P['brass'], rot=(0, 0, 0.3), hs='hs_relogio')
    # lareira na parede esquerda com brasas
    box((-4.35, 2.3, 0.65), (0.3, 1.8, 1.3), P['brick'])
    box((-4.2, 2.3, 0.45), (0.1, 1.0, 0.8), P['black'])
    box((-4.15, 2.3, 1.35), (0.5, 2.1, 0.1), P['wood'])
    sphere((-4.25, 2.3, 0.15), 0.3, mat('ember', (0.2, 0.05, 0.0), 0.8, emit=(1.0, 0.3, 0.05), emit_str=6), scale=(0.6, 1.4, 0.4))
    point_light((-3.9, 2.3, 0.4), (1.0, 0.45, 0.15), 160, 0.3)
    frame_pic(P, -4.4, 2.3, 2.1, 0.9, 1.1, mat('portrait', (0.12, 0.08, 0.05), 0.8, noise=0.6, scale=5), side=True)
    point_light((0.0, 2.0, 2.2), WARM, 18, 0.6)
    camera((0.2, -1.5, 1.75), (0.0, 4.0, 0.95), lens=19)

def vestibulo(P):
    shell(P, w=8, d=5.5, wall='wall2')
    plane((0, 2.5, 0.005), (8, 7), mat('tiles', (0.12, 0.1, 0.08), 0.3, noise=0.5, scale=4))
    # porta principal no fundo, com bandeirola
    door(P, 0.6, 5.45, w=1.4, h=2.5)
    plane((0.6, 5.38, 2.75), (1.3, 0.3), P['night'], rot=(math.pi / 2, 0, 0))
    # escada à esquerda
    for i in range(9):
        box((-3.2, 1.6 + i * 0.35, 0.1 + i * 0.2), (1.2, 0.35, 0.2 + i * 0.4), P['wood'])
    box((-2.55, 3.0, 1.3), (0.05, 3.4, 0.06), P['wood'], rot=(math.radians(30), 0, 0))
    for i in range(8):
        cyl((-2.55, 1.7 + i * 0.38, 0.55 + i * 0.22), 0.02, 0.9, P['wood'], verts=8)
    # cabideiro com capa e chapéu
    cyl((2.3, 4.2, 0.95), 0.03, 1.9, P['wood'], verts=12)
    cyl((2.3, 4.2, 0.03), 0.25, 0.06, P['wood'], verts=24)
    cyl((2.3, 4.1, 1.05), 0.28, 1.3, mat('cape', (0.01, 0.01, 0.012), 0.35), r2=0.12, hs='hs_capa')
    sphere((2.3, 4.05, 1.72), 0.14, mat('cape', (0.01, 0.01, 0.012), 0.35), scale=(1.6, 1, 0.5), hs='hs_capa')
    cyl((2.3, 4.15, 1.93), 0.28, 0.02, mat('hat', (0.025, 0.02, 0.02), 0.6), hs='hs_chapeu')
    cyl((2.3, 4.15, 2.02), 0.13, 0.16, mat('hat', (0.025, 0.02, 0.02), 0.6), r2=0.11, hs='hs_chapeu')
    # gotas e poça embaixo da capa
    plane((2.3, 3.9, 0.008), (0.6, 0.4), P['puddle'], hs='hs_capa')
    # recorte de jornal emoldurado
    frame_pic(P, -0.9, 5.42, 1.7, 0.55, 0.75, mat('newspaper', (0.62, 0.55, 0.4), 0.9, noise=0.35, scale=60), hs='hs_jornal')
    # porta de serviço à direita, entreaberta, com poça
    door(P, 3.95, 3.2, w=0.9, hs='hs_portaservico', rotz=math.radians(90) + math.radians(18))
    plane((3.4, 3.0, 0.009), (1.2, 0.8), P['puddle'], hs='hs_portaservico')
    for i in range(5):
        sphere((3.4 - i * 0.35, 3.0 - i * 0.25 + (i % 2) * 0.15, 0.012), 0.08, P['mud'], scale=(1.3, 0.6, 0.06), hs='hs_portaservico')
    area_light((3.6, 3.2, 1.2), (0, math.radians(-90), 0), COOL, 30, (0.8, 2.0), name='rainDoor', spread=60)
    # banco, guarda-chuvas e lustre
    box((-0.9, 4.7, 0.4), (1.3, 0.45, 0.08), P['wood'])
    for dx in (-0.55, 0.55):
        box((-0.9 + dx, 4.7, 0.2), (0.06, 0.4, 0.4), P['wood'])
    cyl((1.7, 4.8, 0.3), 0.16, 0.6, P['brass'])
    cyl((0.3, 2.8, 2.9), 0.02, 0.5, P['brass'])
    for a in range(5):
        ang = a * 2 * math.pi / 5
        lamp(P, 0.3 + 0.35 * math.cos(ang), 2.8 + 0.35 * math.sin(ang), 2.55, energy=10, shade=False)
    point_light((0.3, 2.8, 2.4), WARM, 60, 0.5)
    camera((0.3, -1.2, 1.7), (0.3, 4.0, 1.2), lens=20)

def jantar(P):
    shell(P, w=9, d=6)
    plane((0, 3.0, 0.005), (5.0, 2.6), P['rug'])
    # janela grande para o jardim
    window(P, -1.0, 5.95, 1.65, w=2.6, h=2.1, hs='hs_janelajantar')
    # mesa longa com toalha
    table(P, -0.6, 3.1, 3.4, 1.2, cloth=P['cloth'])
    for i, x in enumerate((-1.9, -0.6, 0.7)):
        chair(P, x, 3.95, rot=0); chair(P, x, 2.25, rot=math.pi)
    for x in (-1.9, -0.6, 0.7):
        cyl((x, 3.4, 0.79), 0.13, 0.01, P['china']); cyl((x, 2.8, 0.79), 0.13, 0.01, P['china'])
    # mancha de vinho e taça tombada
    sphere((0.05, 3.05, 0.785), 0.2, P['wine'], scale=(1.3, 0.9, 0.02), hs='hs_toalha')
    lathe([(0.0, 0), (0.04, 0.0), (0.01, 0.01), (0.008, 0.07), (0.05, 0.1), (0.055, 0.14), (0.0, 0.14)],
          (0.25, 3.05, 0.84), P['glass'], hs='hs_toalha').rotation_euler = (0, math.radians(90), 0.4)
    box((-0.1, 3.3, 0.8), (0.09, 0.06, 0.005), P['paper'], hs='hs_toalha')
    box((0.25, 3.3, 0.8), (0.09, 0.06, 0.005), P['paper'], hs='hs_toalha')
    # candelabro
    cyl((-0.6, 3.1, 0.95), 0.04, 0.35, P['silver'])
    for dx in (-0.18, 0, 0.18):
        candle(P, -0.6 + dx, 3.1, 1.08, energy=6)
    # mesinha de cartas na frente à direita
    cyl((2.3, 1.6, 0.35), 0.06, 0.7, P['wood'])
    cyl((2.3, 1.6, 0.72), 0.5, 0.04, P['green'])
    rng = random.Random(5)
    for i in range(9):
        box((2.3 + rng.uniform(-0.3, 0.3), 1.6 + rng.uniform(-0.3, 0.3), 0.745 + i * 0.002), (0.07, 0.1, 0.002),
            P['paper'], rot=(0, 0, rng.uniform(0, 3)), hs='hs_cartas')
    box((2.15, 1.75, 0.75), (0.15, 0.2, 0.004), mat('score', (0.85, 0.8, 0.65), 0.9), hs='hs_cartas')
    for dx in (-0.25, 0.25):
        cyl((2.3 + dx, 1.4, 0.77), 0.04, 0.06, P['china'], hs='hs_cartas')
    chair(P, 1.75, 1.5, rot=math.radians(-90)); chair(P, 2.85, 1.6, rot=math.radians(90))
    # aparador e quadro
    box((3.0, 5.6, 0.45), (2.0, 0.5, 0.9), P['wood'], bevel=0.02)
    frame_pic(P, 2.6, 5.9, 1.9, 1.2, 0.8, mat('landscape', (0.08, 0.1, 0.08), 0.8, noise=0.7, scale=3))
    lamp(P, 3.6, 5.55, 1.15, energy=35)
    point_light((-0.6, 3.1, 2.1), WARM, 15, 0.5)
    camera((1.2, -1.6, 1.8), (-0.2, 4.0, 0.9), lens=19)

def copa(P):
    shell(P, w=7, d=5, wall='wall2')
    plane((0, 2.5, 0.006), (7, 7), checker_mat())
    # bancada do fundo com pia e prateleiras
    box((0, 4.65, 0.45), (6.8, 0.6, 0.9), P['woodl'], bevel=0.01)
    box((0, 4.65, 0.92), (6.9, 0.65, 0.05), mat('stone', (0.5, 0.48, 0.44), 0.4, noise=0.3, scale=6))
    box((-1.5, 4.65, 0.9), (0.9, 0.45, 0.1), P['iron'])
    for z in (1.6, 2.1):
        box((0.8, 4.85, z), (3.5, 0.3, 0.04), P['wood'])
        for i in range(10):
            cyl((-0.7 + i * 0.32, 4.85, z + 0.14), 0.12, 0.02, P['china'], rot=(math.pi / 2, 0, 0))
    # bandeja de prata com marca do decantador
    cyl((1.0, 4.55, 0.96), 0.32, 0.02, P['silver'], hs='hs_bandeja')
    cyl((1.0, 4.55, 0.972), 0.1, 0.002, mat('clean', (0.95, 0.95, 0.95), 0.05, metal=1.0), hs='hs_bandeja')
    # caderno de pedidos
    box((2.2, 4.5, 0.955), (0.3, 0.4, 0.02), P['paper'], rot=(0, 0, 0.2), hs='hs_pedidos')
    cyl((2.35, 4.4, 0.97), 0.008, 0.15, P['black'], rot=(0, math.pi / 2, 1.0), hs='hs_pedidos')
    # vaso de samambaia na frente à esquerda
    lathe([(0.0, 0), (0.18, 0.0), (0.24, 0.4), (0.27, 0.45), (0.0, 0.45)], (-2.6, 2.2, 0), P['terra'], hs='hs_samambaia')
    rng = random.Random(2)
    for i in range(22):
        a = rng.uniform(0, 2 * math.pi); tilt = rng.uniform(0.5, 1.2)
        o = cyl((-2.6, 2.2, 0.75), 0.06, 0.8, P['plant'], verts=6, r2=0.0, hs='hs_samambaia')
        o.rotation_euler = (tilt * math.cos(a), tilt * math.sin(a), 0)
        o.location = (-2.6 + 0.25 * math.sin(a) * tilt, 2.2 - 0.25 * math.cos(a) * tilt, 0.6)
    # quadro de chaves na parede direita
    box((3.45, 3.0, 1.6), (0.04, 0.8, 0.5), P['wood'], hs='hs_chaves')
    for i in range(4):
        cyl((3.4, 2.75 + i * 0.17, 1.62), 0.01, 0.06, P['brass'], rot=(0, math.pi / 2, 0), hs='hs_chaves')
        box((3.4, 2.75 + i * 0.17, 1.5 - (0.08 if i == 1 else 0)), (0.01, 0.03, 0.14 + (0.1 if i == 1 else 0)), P['brass'], hs='hs_chaves')
    # mesa de trabalho no centro com cesto embaixo
    table(P, 0.2, 2.6, 2.0, 1.0, h=0.85, m=P['woodl'])
    cyl((0.0, 2.6, 0.2), 0.3, 0.4, mat('wicker', (0.35, 0.22, 0.1), 0.9, noise=0.6, scale=60), hs='hs_cesto')
    for dx in (-0.08, 0.1):
        lathe([(0.0, 0), (0.06, 0.0), (0.06, 0.2), (0.02, 0.28), (0.018, 0.36), (0.0, 0.36)],
              (dx, 2.6, 0.25), mat('bottle', (0.02, 0.06, 0.02), 0.15), hs='hs_cesto').rotation_euler = (0.2, 0.15 * (1 if dx > 0 else -1), 0)
    box((0.6, 2.6, 0.9), (0.5, 0.3, 0.04), P['wood'])
    for i in range(3):
        sphere((0.6 + (i - 1) * 0.15, 2.6, 0.97), 0.06, mat('lemon', (0.6, 0.45, 0.05), 0.5))
    # luminária pendente
    cyl((0.3, 3.0, 2.9), 0.01, 0.6, P['black'])
    cyl((0.3, 3.0, 2.5), 0.3, 0.2, mat('enamel', (0.2, 0.25, 0.2), 0.4), r2=0.08)
    point_light((0.3, 3.0, 2.35), WARM, 90, 0.15)
    point_light((-2.0, 3.0, 2.0), COOL, 15, 0.5)
    camera((0.0, -1.0, 1.75), (0.1, 4.0, 0.8), lens=20, fill=25)

def escritorio(P):
    shell(P, w=7, d=5)
    plane((0, 2.4, 0.005), (3.8, 2.6), mat('rug2', (0.05, 0.08, 0.15), 0.95, noise=0.5, scale=25))
    bookcase(P, -2.4, 4.65, w=2.0, seed=12)
    window(P, 1.2, 4.95, 1.75, w=1.2, h=1.8)
    # escrivaninha com mata-borrão e espelho
    box((0.2, 2.9, 0.4), (2.0, 0.9, 0.8), P['wood'], bevel=0.02)
    box((0.2, 2.9, 0.82), (2.1, 1.0, 0.04), P['wood'], bevel=0.01)
    box((0.0, 2.75, 0.845), (0.6, 0.42, 0.01), mat('blotter', (0.05, 0.2, 0.08), 0.95), hs='hs_mataborrao')
    box((0.0, 2.75, 0.852), (0.45, 0.3, 0.003), mat('blotpaper', (0.85, 0.82, 0.75), 0.95, noise=0.15, scale=80), hs='hs_mataborrao')
    box((0.0, 3.25, 1.05), (0.4, 0.04, 0.4), P['brass'], rot=(math.radians(-15), 0, 0), hs='hs_mataborrao')
    plane((0.0, 3.22, 1.05), (0.34, 0.34), mat('mirror', (0.9, 0.9, 0.9), 0.02, metal=1.0), rot=(math.radians(75), 0, 0), hs='hs_mataborrao')
    # gaveta puxada com a promissória
    box((0.85, 2.25, 0.62), (0.6, 0.55, 0.15), P['woodl'], hs='hs_gaveta')
    box((0.85, 2.15, 0.7), (0.3, 0.2, 0.004), P['paper'], rot=(0, 0, 0.2), hs='hs_gaveta')
    # luminária verde de banqueiro
    box((-0.6, 3.0, 0.86), (0.25, 0.15, 0.04), P['brass'])
    cyl((-0.6, 3.0, 0.98), 0.012, 0.22, P['brass'])
    cyl((-0.6, 2.95, 1.1), 0.07, 0.4, mat('bankers', (0.02, 0.25, 0.08), 0.2), rot=(0, math.pi / 2, 0), verts=24)
    point_light((-0.6, 2.9, 1.05), WARM, 30, 0.05)
    chair(P, 0.2, 3.6, rot=0, m=P['leather'])
    # mesinha do telefone com registro
    box((2.7, 2.0, 0.4), (0.6, 0.5, 0.8), P['wood'], hs='hs_telefone')
    box((2.65, 2.05, 0.86), (0.25, 0.2, 0.12), P['black'], hs='hs_telefone')
    cyl((2.65, 2.05, 0.97), 0.03, 0.3, P['black'], rot=(0, math.pi / 2, 0), hs='hs_telefone')
    box((2.75, 1.85, 0.81), (0.25, 0.32, 0.015), P['paper'], rot=(0, 0, -0.3), hs='hs_telefone')
    # cofre aberto no canto
    box((-3.1, 2.0, 0.45), (0.7, 0.7, 0.9), P['iron'], hs='hs_cofre')
    box((-2.72, 1.55, 0.45), (0.05, 0.62, 0.82), P['iron'], rot=(0, 0, math.radians(-50)), hs='hs_cofre')
    box((-3.05, 1.75, 0.6), (0.4, 0.05, 0.5), P['black'], hs='hs_cofre')
    box((-3.0, 1.8, 0.5), (0.3, 0.2, 0.08), P['paper'], hs='hs_cofre')
    frame_pic(P, -0.2, 4.95, 2.1, 0.8, 0.6, mat('map', (0.55, 0.45, 0.3), 0.9, noise=0.5, scale=8))
    point_light((0.2, 2.5, 2.1), WARM, 14, 0.5)
    camera((0.1, -1.6, 1.8), (0.0, 3.6, 0.8), lens=18)

def quartos(P):
    # corredor comprido com cinco portas e uma janela no fim
    L = 11.0
    plane((0, L / 2, 0), (2.8, L + 2), P['floor'])
    plane((0, L / 2, 0.006), (1.0, L), P['rug'])
    for s in (-1, 1):
        box((s * 1.4, L / 2, 1.5), (0.1, L + 2, 3.0), P['wall'])
        box((s * 1.36, L / 2, 0.5), (0.03, L + 2, 1.0), P['wood'])
    box((0, L / 2, 3.0), (2.8, L + 2, 0.1), P['black'])
    box((0, L, 1.5), (2.8, 0.1, 3.0), P['wall'])
    window(P, 0, L - 0.05, 1.6, w=1.0, h=1.6, curtains=False, energy=40)
    doors = [('hs_porta_rafael', -1, 2.6), ('hs_porta_clarice', 1, 3.6), ('hs_porta_marina', -1, 5.4),
             ('hs_porta_otavio', 1, 6.9), ('hs_porta_vicente', -1, 8.6)]
    for hs, s, y in doors:
        door(P, s * 1.33, y, w=0.95, hs=hs, rotz=math.radians(90 if s > 0 else -90))
        box((s * 1.28, y, 1.75), (0.02, 0.25, 0.08), P['brass'], hs=hs)  # plaquinha
        lamp(P, s * 1.25, y + 0.9, 2.1, energy=18, shade=True)
    camera((0.0, -0.8, 1.65), (0.0, 6.0, 1.3), lens=22, fill=6)

ROOMS = dict(biblioteca=biblioteca, vestibulo=vestibulo, jantar=jantar, copa=copa, escritorio=escritorio, quartos=quartos)

def build_room(name):
    reset_scene(); _mats.clear()
    P = palette()
    ROOMS[name](P)
    return bpy.context.scene

def hotspots():
    """Para cada valor de "hs", a caixa na imagem (x, y, w, h em 0..1, origem no topo)."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene; cam = sc.camera
    dg = bpy.context.evaluated_depsgraph_get()
    boxes = {}
    for o in sc.objects:
        hs = o.get('hs')
        if not hs or o.type != 'MESH':
            continue
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        for v in me.vertices:
            co = world_to_camera_view(sc, cam, ev.matrix_world @ v.co)
            if co.z <= 0:
                continue
            x, y = co.x, 1 - co.y
            b = boxes.setdefault(hs, [1e9, 1e9, -1e9, -1e9])
            b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y)
        ev.to_mesh_clear()
    out = {}
    for hs, (x0, y0, x1, y1) in boxes.items():
        x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(1, x1), min(1, y1)
        if x1 > x0 and y1 > y0:
            pad = 0.008
            out[hs] = [round(x0 - pad, 4), round(y0 - pad, 4), round(x1 - x0 + 2 * pad, 4), round(y1 - y0 + 2 * pad, 4)]
    return out
