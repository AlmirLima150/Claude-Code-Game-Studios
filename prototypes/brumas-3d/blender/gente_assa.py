# PROTOTYPE - NOT FOR PRODUCTION
# Exporta as pessoas (malha + sombra de contato assada). blender --background --python gente_assa.py
import bpy, sys, json, numpy as np
B=__import__("os").path.expanduser(r"~\Documents\Brumas"); O=B+"\\assado"
ns={}
for a in ("cenario_lib","gente","cenario_luz"): exec(compile(open(B+"\\scripts\\"+a+".py",encoding="utf-8").read(),a,"exec"),ns)
fonte=open(B+r"\scripts\assa.py",encoding="utf-8").read(); a,b=fonte.index("def sel(o)"),fonte.index("J={}"); c,d=fonte.index("def exporta("),fonte.index("if 'geo' in args")
s=bpy.data.scenes['Brumas_Cenario'] if 'Brumas_Cenario' in bpy.data.scenes else ns['cena'](); bpy.context.window.scene=s
CENTRO={}; log=print
exec(fonte[a:b]); exec(fonte[c:d]); ns['gente'](); ns['gpu'](s); s.cycles.samples=96; s.cycles.use_denoising=False
w=bpy.data.worlds.new('ao'); s.world=w; w.light_settings.distance=.6
man={'mat':{k:list(v) for k,v in ns['MAT'].items() if k.startswith('g_')},'salas':{}}
bpy.ops.mesh.primitive_plane_add(size=6); chao=bpy.context.active_object
for o in [o for o in bpy.data.collections['cen_gente'].objects]:
    nome=o.name.split('.')[0]; CENTRO[nome]=(0,0); me=o.data; me.uv_layers.new(name='LM')
    for x in bpy.data.collections['cen_gente'].objects: x.hide_render=x is not o
    sel(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=2/512); bpy.ops.object.mode_set(mode='OBJECT')
    man['salas'][nome]=exporta(o,nome)
    img=bpy.data.images.new('ao_'+nome,512,512,float_buffer=True); img.colorspace_settings.name='Non-Color'
    for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n
    bpy.ops.object.bake(type='AO',margin=6,use_clear=True); a=np.empty(512*512*4,np.float32); img.pixels.foreach_get(a); print('AO',nome,flush=True); np.save(O+"\\"+nome+"_ao.npy",a.reshape(512,512,4)[:,:,0].astype(np.float16))
json.dump(man,open(O+r"\gente.json","w")); print("GENTE OK")
