# PROTOTYPE - NOT FOR PRODUCTION
# Retratos dos suspeitos (caderno) e figuras do cartaz. blender --background --python retrato.py
import bpy, math
from mathutils import Vector
B=__import__("os").path.expanduser(r"~\Documents\Brumas"); ns={}
for a in ("cenario_lib","gente","cenario_luz"): exec(compile(open(B+"\\scripts\\"+a+".py",encoding="utf-8").read(),a,"exec"),ns)
s=bpy.data.scenes['Brumas_Cenario'] if 'Brumas_Cenario' in bpy.data.scenes else ns['cena'](); bpy.context.window.scene=s
ns['gente'](); ns['gpu'](s); s.cycles.samples=96; s.cycles.use_denoising=True
w=bpy.data.worlds.new('r'); s.world=w
[n.inputs[0].__setattr__('default_value',(.005,.007,.012,1)) for n in w.node_tree.nodes if n.type=='BACKGROUND']
def luz(loc,alvo,e,cor,tam):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.color=cor; d.size=tam; o=bpy.data.objects.new('l',d); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera=cam
def mira(loc,alvo,lente): cam.location=loc; cam.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lente
obs={o.name.split('_')[1].split('.')[0]:o for o in bpy.data.collections['cen_gente'].objects}
def so(n):
    for k,o in obs.items(): o.hide_render=k!=n
r=s.render; s.view_settings.view_transform='AgX'
luzes=[]
H={'rafael':1.62,'clarice':1.5,'otavio':1.42,'vicente':1.56,'marina':1.52}
ps=B+"\\fotos\\"
fundo=bpy.data.meshes.new('f'); fundo.from_pydata([(-3,1.6,-1),(3,1.6,-1),(3,1.6,4),(-3,1.6,4)],[],[(0,1,2,3)]); m=ns['material']('fuligem'); fundo.materials.append(m); fo=bpy.data.objects.new('f',fundo); s.collection.objects.link(fo)
r.resolution_x,r.resolution_y,r.resolution_percentage=300,400,100; r.image_settings.file_format='JPEG'; r.image_settings.quality=92; s.view_settings.exposure=.9
for n,h in H.items():
    so(n); L=[luz((-1.9,-.75,h+.7),(0,0,h),46,(1,.74,.48),.35),luz((1.4,1.1,h+.6),(0,0,h),95,(.5,.68,1),.5),luz((-.5,1.1,h-.3),(-.3,1.6,h),7,(1,.72,.45),.4)]
    mira((.25,-3.2,h+.02),(0,0,h-.07),116); obs[n].rotation_euler=(0,0,math.radians({'rafael':-14,'clarice':16,'otavio':-10,'vicente':18,'marina':-18}[n])); r.filepath=ps+"retrato_"+n+".jpg"; bpy.ops.render.render(write_still=True); [bpy.data.objects.remove(l) for l in L]; obs[n].rotation_euler=(0,0,0)
fo.hide_render=True; r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.resolution_x,r.resolution_y=500,860
for n in ('rafael','coronel'):
    so(n); L=[luz((-1.8,-1.4,2.4),(0,0,1.1),95 if n=='rafael' else 60,(1,.78,.55),.6),luz((1.6,1.3,1.9),(0,0,1.1),150,(1,.35,.28) if n=='rafael' else (.6,.72,1),.5)]
    mira((0,-6,1.15),(0,0,1.0),98); r.filepath=ps+"cartaz_"+n+".png"; bpy.ops.render.render(write_still=True); [bpy.data.objects.remove(l) for l in L]
print("RETRATO OK")
