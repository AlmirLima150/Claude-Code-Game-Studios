# PROTOTYPE - NOT FOR PRODUCTION
# Assa a luz do cenario. Uso: blender --background brumas_cenario.blend --python assa.py -- [geo] [sala[:ato] ...]
# Saida em Documents\Brumas\assado: <sala>.bin (malha), malhas.json, <sala>_<ato>.npy (luz linear), sondas_<ato>.npy
import bpy, sys, os, json, time, numpy as np
B=__import__("os").path.expanduser(r"~\Documents\Brumas"); O=B+r"\assado"; os.makedirs(O,exist_ok=True)
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else ["geo"]
T0=time.time()
def log(*a):
    with open(O+r"\log.txt","a",encoding="utf-8") as f: f.write("%6.0fs "%(time.time()-T0)+" ".join(map(str,a))+"\n")
ns={}
for a in ("cenario_lib","cenario_luz"): exec(compile(open(B+"\\scripts\\"+a+".py",encoding="utf-8").read(),a,"exec"),ns)
s=bpy.data.scenes['Brumas_Cenario']; bpy.context.window.scene=s
GRANDE=['biblioteca','vestibulo','jantar','escritorio','copa','corredor']; Q=['q_rafael','q_marina','q_clarice','q_otavio','q_vicente']; UNICO=['jardim','adega','alcova']
TAM={**{k:1536 for k in GRANDE},**{k:768 for k in Q},'jardim':1536,'adega':1024,'alcova':256,'estante_movel':512}
CENTRO={'biblioteca':(4,4),'vestibulo':(10,8),'jantar':(4,12),'escritorio':(16,4),'copa':(16,12),'corredor':(18,17.5),'q_rafael':(10,21.5),'q_marina':(14,21.5),'q_clarice':(18,21.5),'q_otavio':(22,21.5),'q_vicente':(26,21.5),'jardim':(10,-5),'adega':(44,-4),'alcova':(-.8,3),'estante_movel':(.34,3)}
def sel(o):
    bpy.context.view_layer.update()
    for x in bpy.context.view_layer.objects:
        if x: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o
J={}
arqgeo=O+r"\juntos.blend"
def junta(sala):
    obs=[o for o in bpy.data.collections['cen_'+sala].objects if o.type=='MESH']; dg=bpy.context.evaluated_depsgraph_get()
    mats=[]; V=[];F=[];M=[];S=[]
    for o in obs:
        me=o.data; b=len(V); V+=[tuple(o.matrix_world@v.co) for v in me.vertices]; mp=[]
        for m in me.materials:
            if m not in mats: mats.append(m)
            mp.append(mats.index(m))
        for p in me.polygons: F.append([b+i for i in p.vertices]); M.append(mp[p.material_index]); S.append(p.use_smooth)
    cx,cz=CENTRO[sala]; V=[(x-cx,y+cz,z) for x,y,z in V]
    me=bpy.data.meshes.new('J_'+sala); me.from_pydata(V,[],F)
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',S); me.update()
    o=bpy.data.objects.new('J_'+sala,me); o.location=(cx,-cz,0); s.collection.objects.link(o)
    for x in obs: bpy.data.objects.remove(x)
    me.uv_layers.new(name='LM'); sel(o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    px=TAM[sala]; bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,area_weight=0,correct_aspect=True,scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(udim_source='CLOSEST_UDIM',rotate=True,rotate_method='AXIS_ALIGNED',scale=True,margin_method='FRACTION',margin=1.6/px,shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def exporta(o,sala):
    me=o.data; me.calc_loop_triangles(); nt=len(me.loop_triangles); li=np.empty(nt*3,np.int32); me.loop_triangles.foreach_get('loops',li); tm=np.empty(nt,np.int32); me.loop_triangles.foreach_get('material_index',tm)
    nl=len(me.loops); vi=np.empty(nl,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    no=np.empty(nl*3,np.float32); me.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); uv=np.empty(nl*2,np.float32); me.uv_layers['LM'].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    c=co[vi]; pos=np.stack([c[:,0],c[:,2],-c[:,1]],1); nn=np.stack([no[:,0],no[:,2],-no[:,1]],1)
    esc=.0005 if abs(pos).max()<16 else .001
    A=np.concatenate([np.round(pos/esc),np.round(nn*127),np.round(np.clip(uv,0,1)*65535)],1).astype(np.int32)
    ordem=np.argsort(tm,kind='stable'); L=li.reshape(-1,3)[ordem].ravel(); tm=tm[ordem]; mt=np.repeat(tm,3)
    U,inv=np.unique(np.concatenate([A[L],mt[:,None]],1),axis=0,return_inverse=True); inv=inv.ravel()
    ent=dict(verts=len(U),idx=len(inv),esc=esc,centro=CENTRO[sala],grupos=[[int((tm<m).sum()*3),int((tm==m).sum()*3),me.materials[int(m)].name[4:].split('.')[0]] for m in np.unique(tm)])
    with open(O+"\\"+sala+".bin","wb") as f:
        f.write(U[:,:3].astype('<i2').tobytes()); f.write(b'\0'*(-(len(U)*6)%4)); f.write(np.concatenate([U[:,3:6],np.zeros((len(U),1),int)],1).astype(np.int8).tobytes()); f.write(U[:,6:8].astype('<u2').tobytes()); f.write(inv.astype('<u4' if len(U)>65535 else '<u2').tobytes())
    log('malha',sala,len(U),'verts',nt,'tris',[len(uv)]); return ent
if 'geo' in args:
    man={'mat':{k:list(v) for k,v in ns['MAT'].items()},'salas':{}}
    for k in list(TAM): o=junta(k); man['salas'][k]=exporta(o,k)
    json.dump(man,open(O+r"\malhas.json","w")); bpy.ops.wm.save_as_mainfile(filepath=arqgeo,copy=True); log('geo ok'); args.remove('geo')
elif args: bpy.ops.wm.open_mainfile(filepath=arqgeo); s=bpy.data.scenes['Brumas_Cenario']; bpy.context.window.scene=s
if args:
    log('gpu',ns['gpu'](s)); ns['mundo'](s); s.cycles.use_denoising=False; s.cycles.use_adaptive_sampling=False; s.render.use_persistent_data=True
    nos=[]
    for m in bpy.data.materials:
        if not m.name.startswith('cen_'): continue
        n=m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active=n; n.select=True; nos.append(n)
    def assa(o,img,arq,am,margem):
        for n in nos: n.image=img
        s.cycles.samples=am; sel(o); t=time.time()
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=margem,margin_type='EXTEND',use_clear=True)
        a=np.empty(img.size[0]*img.size[1]*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(img.size[1],img.size[0],4)[:,:,:3]; np.save(arq,a.astype(np.float16)); log(os.path.basename(arq),'%.0fs'%(time.time()-t),'media',a.mean(axis=(0,1)).round(4).tolist())
    for a in args:
        try:
            k,_,at=a.partition(':'); at=int(at or 1); ns['ato'](at); 
            if k=='sondas':
                nx,nz=100,68; V=[];F=[];UV=[]; r=.01
                D=[((1,0,0),0),((-1,0,0),1),((0,0,1),2),((0,0,-1),3),((0,-1,0),4),((0,1,0),5)]  # +X -X +Y -Y +Z -Z do jogo, em eixos do Blender
                from mathutils import Vector
                for j in range(nz):
                    for i in range(nx):
                        c=Vector((-2+.25+.5*i,-(-10+.25+.5*j),1.15))
                        for d,k_ in D:
                            d=Vector(d); u=d.orthogonal().normalized(); v=d.cross(u); b=len(V); V+=[tuple(c+(d+u*a+v*e)*r) for a,e in ((-1,-1),(1,-1),(1,1),(-1,1))]; F.append((b,b+1,b+2,b+3)); x=(k_*nx+i+.5)/(6*nx); y=(j+.5)/nz; e1,e2=.45/(6*nx),.45/nz; UV+=[(x-e1,y-e2),(x+e1,y-e2),(x+e1,y+e2),(x-e1,y+e2)]
                me=bpy.data.meshes.new('sondas'); me.from_pydata(V,[],F); l=me.uv_layers.new(name='LM'); l.data.foreach_set('uv',np.array(UV,np.float32).ravel()); me.materials.append(ns['material']('linho')); m=me.materials[0]
                o=bpy.data.objects.new('sondas',me); s.collection.objects.link(o); [setattr(o,'visible_'+q,False) for q in ('diffuse','glossy','transmission','shadow')]
                img=bpy.data.images.new('t_sondas%d'%at,6*nx,nz,float_buffer=True); img.colorspace_settings.name='Non-Color'; assa(o,img,O+"\\sondas_%d.npy"%at,1024,0); bpy.data.objects.remove(o)
            else:
                px=TAM[k]; img=bpy.data.images.new('t_'+a.replace(':','_'),px,px,float_buffer=True); img.colorspace_settings.name='Non-Color'
                assa(bpy.data.objects['J_'+k],img,O+"\\%s_%d.npy"%(k,at),384 if k!='alcova' else 512,6)
            bpy.data.images.remove(img)
        except Exception as e: log('ERRO',a,repr(e))
    log('fim')
