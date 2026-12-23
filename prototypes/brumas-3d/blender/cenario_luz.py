# PROTOTYPE - NOT FOR PRODUCTION
# Luzes dos dois atos e fotos de conferencia. Coordenadas do jogo.
import bpy, math, os
from mathutils import Vector, Matrix
def hexlin(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c]
def G(x,y,z): return Vector((x,-z,y))
def gpu(cena):
    cena.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX','CUDA'):
        try: p.compute_device_type=t; break
        except Exception: pass
    p.get_devices()
    for d in p.devices: d.use = d.type!='CPU'
    c=cena.cycles; c.device='GPU'; c.max_bounces=8; c.diffuse_bounces=6; c.sample_clamp_indirect=5; c.caustics_reflective=False; c.caustics_refractive=False
    return p.compute_device_type,[d.name for d in p.devices if d.use]
def luz(nome, x,y,z, cor, w, r=.08, tipo='POINT', col='luzes', alvo=None, tam=None, cone=None):
    n='luz_'+nome; o=bpy.data.objects.get(n)
    if o: d=o.data; bpy.data.objects.remove(o); bpy.data.lights.remove(d)
    d=bpy.data.lights.new(n,tipo); d.energy=w; d.color=hexlin(cor)
    if tipo in('POINT','SPOT'): d.shadow_soft_size=r
    if tipo=='SPOT': d.spot_size=math.radians(cone or 90); d.spot_blend=.6
    if tipo=='AREA': d.shape='RECTANGLE'; d.size,d.size_y=tam
    o=bpy.data.objects.new(n,d); o.location=G(x,y,z)
    if alvo: o.rotation_euler=(G(*alvo)-o.location).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.collections.get('cen_'+col)
    if not c: c=bpy.data.collections.new('cen_'+col); bpy.data.scenes['Brumas_Cenario'].collection.children.link(c)
    c.objects.link(o); return o
def limpa_luzes():
    for k in ('luzes1','luzes2','ceu'):
        c=bpy.data.collections.get('cen_'+k)
        if c:
            for o in list(c.objects): d=o.data; bpy.data.objects.remove(o); bpy.data.lights.remove(d)
QUARTOS=[('rafael',10,'F5DDB8'),('marina',14,'FFD6A8'),('clarice',18,'FFDCC0'),('otavio',22,'EFE6C4'),('vicente',26,'FFE2B8')]
def luzes():
    limpa_luzes(); A=lambda n,x,y,z,c,w,**k: luz(n,x,y,z,c,w,col='luzes1',**k); B=lambda n,x,y,z,w,**k: luz(n,x,y,z,'FFAE62',w,r=.03,col='luzes2',**k)
    def J(n,x,y,z,w,tam,alvo,cor='7FA0D0'):
        if n.startswith('ves'): luz(n,x,y,z,cor,w,tipo='AREA',tam=tam,alvo=alvo,col='ceu'); return
        dx,dz=x-alvo[0],z-alvo[2]; dx,dz=(math.copysign(1,dx),0) if abs(dx)>abs(dz) else (0,math.copysign(1,dz))
        luz(n,x-dx*.12,y,z-dz*.12,cor,w*.4,tipo='AREA',tam=tam,alvo=(x-dx*3,y-.01,z-dz*3),col='ceu')
        fora=(x+dx*3.6-dz*.9,y+2.3,z+dz*3.6+dx*.9); luz(n+'_fora',*fora,'9DBBE6',w*34,r=.045,tipo='SPOT',alvo=(x,y,z),cone=48,col='ceu')
    # biblioteca
    A('bib_fogo',5.4,.45,7.15,'FF8A45',55,r=.16); A('bib_lustre',4,2.52,4,'FFC78A',34,r=.4); A('bib_banq',6.05,1.0,6.8,'FFE0A8',7,r=.05); A('bib_arand',7.78,2.0,1.0,'FFCB95',9)
    J('bib_jan',4,1.85,.02,70,(1.25,1.45),(4,1.0,3))
    B('bib_v1',4.8,.95,3.85,9); B('bib_v2',6.2,1.6,7.6,7); luz('bib_fogo2',5.4,.4,7.15,'FF7A35',38,r=.16,col='luzes2')
    # vestibulo
    A('ves_lustre',10,2.5,8,'FFD9A8',46,r=.45); A('ves_l0',10,2.6,2.2,'FFD9A8',16,r=.12); A('ves_l1',10,2.6,13.8,'FFD9A8',18,r=.12); A('ves_quadro',8.35,2.24,8,'FFE8C0',7,tipo='SPOT',alvo=(8.06,1.5,8),cone=110,r=.05)
    for i,(x,z) in enumerate(((8.22,10.0),(11.78,5.4),(11.78,10.5),(8.22,1.2))): A('ves_a%d'%i,x,2.0,z,'FFD9A8',6)
    J('ves_porta',10,2.65,.12,26,(1.15,.4),(10,.2,3.5)); J('ves_vao',10,1.1,.0,22,(1.1,2.1),(10,.6,3))
    B('ves_v1',11.7,1.15,6.5,9); B('ves_v2',8.4,1.4,5.6,8); B('ves_v3',11.7,1.15,10.0,8)
    # jantar
    A('jan_lustre',4.2,2.02,11,'FFD2A0',38,r=.4); [A('jan_a%d'%i,x,2.0,8.24,'FFD2A0',6) for i,x in enumerate((2.4,6.0))]; J('jan_jan',.02,1.85,12,60,(1.55,1.45),(3,.6,12))
    B('jan_v1',3.4,1.2,11,10); B('jan_v2',5.0,1.2,11,9)
    # escritorio
    A('esc_banq',15.25,1.02,2.45,'E9E2B0',16,r=.06); A('esc_abajur',16.95,.92,7.5,'CFE0B0',11,r=.1); A('esc_lustre',16,2.66,4,'FFD9A8',20,r=.35); J('esc_jan',19.98,1.85,2.5,60,(1.15,1.35),(16,.6,3))
    B('esc_v1',16.6,1.1,2.5,9); B('esc_v2',19.3,1.15,5.2,6)
    # copa
    A('cop_pend',16,1.98,12,'F2EBD0',62,r=.12); A('cop_a',12.25,2.15,14.6,'FFE0B0',8); A('cop_fogo',19.2,.5,15.2,'FF8A45',5); J('cop_jan',19.98,1.85,13.5,42,(1.1,1.1),(16,.6,13))
    B('cop_v1',16.4,1.25,11.4,11); luz('cop_fogo2',19.2,.5,15.2,'FF7A35',5,col='luzes2')
    # corredor: de x15 a x20 fica escuro
    A('cor_a0',12,2.0,18.72,'FFCF9A',15); A('cor_a1',24,2.0,18.72,'FFCF9A',11); A('cor_a2',16,2.0,18.72,'FFCF9A',1.2); A('cor_a3',20,2.0,18.72,'FFCF9A',1.2); A('cor_plafon',18,2.36,17.5,'FFCF9A',4,r=.2)
    J('cor_jl',27.98,1.75,17.5,60,(.95,1.25),(22,.4,17.5)); J('cor_jn',24,1.75,16.02,26,(.95,1.2),(24,.4,18.6)); B('cor_v1',12,1.1,16.3,8); B('cor_v2',23.7,1.0,16.4,8)
    # quartos
    for q,cx,cor in QUARTOS:
        A('q_pend_'+q,cx,2.22,21.5,cor,13 if q!='vicente' else 19,r=.14 if q!='vicente' else .04); 
        if q!='vicente': A('q_ab_'+q,cx-.1,.82,23.55,cor,7,r=.09)
        J('q_jan_'+q,cx+.9,1.9,23.98,24,(.85,1.1),(cx,.4,20.5)); B('q_v_'+q,cx-1.42,1.1,20.85,8)
    A('q_fogo',11.45,.3,20.9,'FF8A45',5); luz('q_fogo2',11.45,.3,20.9,'FF7A35',4,col='luzes2')
    # passagem, adega (mapa unico: entram nos dois atos) e jardim
    luz('alc_frio',-1.2,-.7,3,'7A9AC8',5,col='ceu'); luz('alc_topo',-.3,1.9,3,'FFB878',1.2,col='ceu')
    luz('ade_lant',42.3,2.2,-1.5,'FFB878',85,r=.08,col='ceu'); luz('ade_caixa',44,.98,-4,'FFB060',40,r=.05,col='ceu'); luz('ade_frio',41.5,3.25,-1.2,'7A9AC8',22,r=.2,col='ceu'); luz('ade_fundo',46.2,1.9,-7.2,'FFA860',22,col='ceu')
    luz('jar_lua',17.5,9,-14,'8FB0DC',1500,tipo='AREA',tam=(5,5),alvo=(11,0,-4),col='ceu'); luz('jar_ceu',10,12,-5,'5A78A8',420,tipo='AREA',tam=(20,10),alvo=(10,0,-5.01),col='ceu')
    luz('jar_poste',7.5,2.58,-1.2,'D8E4F0',70,r=.1,col='ceu'); luz('jar_galpao',4.55,1.95,-6.1,'FFC98A',20,r=.07,col='ceu'); luz('jar_porta',10,1.9,-.4,'FFD0A0',14,r=.1,col='ceu')
    for i,x in enumerate((14.6,17.8)): luz('jar_jan%d'%i,x,1.85,-.2,'FFD9A0',16,tipo='AREA',tam=(1.1,1.4),alvo=(x,.6,-4),col='ceu')
def mundo(s):
    w=bpy.data.worlds.get('cen_mundo') or bpy.data.worlds.new('cen_mundo'); s.world=w; w.color=(.004,.006,.01)
    try: w.use_nodes=True
    except Exception: pass
    for n in w.node_tree.nodes:
        if n.type=='BACKGROUND': n.inputs[0].default_value=(.006,.009,.016,1); n.inputs[1].default_value=1
def ato(n):
    for k,v in (('luzes1',n==1),('luzes2',n==2)):
        c=bpy.data.collections.get('cen_'+k)
        if c: c.hide_render=not v; c.hide_viewport=not v
def foto(arq, olho, alvo, a=1, fov=70, amostras=48, res=(960,540), expo=1.0):
    s=bpy.data.scenes['Brumas_Cenario']; info=gpu(s); ato(a)
    cam=bpy.data.objects.get('foto_cam')
    if not cam: cam=bpy.data.objects.new('foto_cam',bpy.data.cameras.new('foto_cam')); s.collection.objects.link(cam)
    cam.location=G(*olho); cam.rotation_euler=(G(*alvo)-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.angle=math.radians(fov); cam.data.clip_start=.03; s.camera=cam
    s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100; s.cycles.samples=amostras; s.cycles.use_denoising=True
    mundo(s)
    s.view_settings.view_transform='AgX'; s.view_settings.exposure=expo
    s.render.image_settings.file_format='JPEG'; s.render.image_settings.quality=88
    os.makedirs(__import__("os").path.expanduser(r"~\Documents\Brumas\fotos"),exist_ok=True); s.render.filepath=os.path.join(__import__("os").path.expanduser(r"~\Documents\Brumas\fotos"),arq)
    bpy.ops.render.render(write_still=True,scene=s.name); return info
