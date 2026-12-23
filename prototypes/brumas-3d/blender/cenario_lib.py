# PROTOTYPE - NOT FOR PRODUCTION
# Biblioteca de modelagem do cenario de Brumas com Mascara. Coordenadas do JOGO em metros:
# x = leste, y = cima, z = sul; a conversao para o Blender (x, -z, y) acontece ao criar a malha.
# Cada peca vira um objeto separado e editavel, numa colecao por sala ("cen_<sala>").
import bpy, math, random
from mathutils import Matrix, Vector
PASTA = __import__("os").path.expanduser(r"~\Documents\Brumas")
R = math.radians; pi = math.pi

# nome: (cor sRGB, rugosidade, metal, textura do jogo, metros por repeticao)
MAT = {
 'par_bib':('5C6E60',.92,0,'damasco',1.2),'par_ves':('717E74',.92,0,'listra',.5),'par_jan':('80484E',.92,0,'medalhao',1.3),'par_esc':('4E647C',.92,0,'liso',1),
 'par_cor':('625D73',.92,0,'samambaia',.9),'par_raf':('67727D',.92,0,'listra_fina',.4),'par_mar':('7E5870',.92,0,'floral',.6),'par_cla':('82998B',.92,0,'buque',.7),'par_ota':('8E876C',.92,0,'xadrez',.4),'par_vic':('9A958A',.96,0,'reboco',2),
 'azulejo':('B4C0B2',.35,0,'azulejo',.6),'reboco':('CFC8B4',.95,0,'reboco',2),'teto':('A79F8E',.96,0,'reboco',2.5),'teto_mad':('6A4E3C',.85,0,'madeira',1.2),
 'pedra':('74777A',.92,0,'pedra',1.6),'pedra_ad':('6E7271',.95,0,'pedra',1.4),'tijolo':('74523F',.95,0,'tijolo',.9),'fachada':('9A9D95',.95,0,'reboco',3),'telha':('5E4238',.9,0,'telha',.8),
 'taco':('7A5840',.6,0,'taco',1.0),'tabua':('6E4E38',.65,0,'tabua',1.4),'ladrilho':('C4BCA8',.45,0,'ladrilho',1.0),'ladrilho_copa':('CEC7B4',.4,0,'ladrilho2',.8),'laje':('5E625F',.8,0,'pedra',1.2),
 'lamb_bib':('63452F',.6,0,'madeira',1),'lamb_ves':('54402F',.6,0,'madeira',1),'lamb_jan':('553530',.6,0,'madeira',1),'lamb_esc':('5E4228',.6,0,'madeira',1),'lamb_cor':('4F3B34',.65,0,'madeira',1),'lamb_q':('5C4236',.65,0,'madeira',1),
 'mad':('6B4630',.55,0,'madeira',.9),'mad_esc':('4A3024',.55,0,'madeira',.9),'mad_clara':('8E6847',.65,0,'madeira',.9),'mad_velha':('6E5540',.9,0,'madeira',1),
 'latao':('B08A4A',.35,1,'',1),'ferro':('4A4E55',.55,.6,'',1),'cobre':('A8674A',.38,.9,'',1),'prata':('BFC3C8',.3,1,'',1),'preto':('26262A',.7,0,'',1),
 'couro_vinho':('7A3032',.5,0,'',1),'couro_verde':('3A5A4A',.5,0,'',1),'couro_marrom':('7A4E34',.5,0,'',1),
 'linho':('D4CBB8',.95,0,'tecido',.3),'vinho':('74303A',.95,0,'tecido',.3),'azul':('485673',.95,0,'tecido',.3),'verde':('3E6052',.95,0,'tecido',.3),'mostarda':('A8873F',.95,0,'tecido',.3),'rosa':('C9A9A0',.95,0,'tecido',.3),'oliva':('66785A',.95,0,'tecido',.3),'cinza':('77736F',.98,0,'tecido',.3),'marinho':('3A485E',.95,0,'tecido',.3),'ouro_velho':('8F8262',.95,0,'tecido',.3),'juta':('857B64',1,0,'tecido',.2),
 'louca':('DCD6C8',.3,0,'',1),'esmalte':('CFD6D0',.3,0,'',1),'marmore':('B9B6AE',.35,0,'reboco',1.5),'espelho':('9FB0BC',.12,1,'',1),'papel':('D8CCAE',1,0,'',1),'vidro':('8FA6A8',.15,0,'',1),'garrafa':('2C4A34',.25,0,'',1),
 'planta':('4C6844',.8,0,'',1),'planta2':('5E7A4C',.8,0,'',1),'sebe':('35493A',1,0,'',1),'relva':('43584A',1,0,'relva',1.5),'barro':('8E5A40',.9,0,'',1),'terra':('4A3A30',1,0,'',1),'flor':('8FA0C4',.95,0,'',1),'tronco':('5A483A',1,0,'madeira',.6),
 'l1':('7A3A34',.8,0,'',1),'l2':('3E5E4E',.8,0,'',1),'l3':('46506E',.8,0,'',1),'l4':('8A6C40',.8,0,'',1),'l5':('5E4234',.8,0,'',1),'l6':('8A8070',.8,0,'',1),
 'luz':('F2D9A8',.8,0,'',1),'luz_verde':('4E8A68',.4,0,'',1),'brilho':('FFE2B0',.9,0,'',1),'brasa':('3A1A10',1,0,'',1),'chuva':('2A3A52',.1,0,'',1),'janela_acesa':('CFC39A',.8,0,'',1),'fuligem':('17120F',1,0,'',1),
 'tela1':('5A5444',.8,0,'',1),'tela2':('3C4A50',.8,0,'',1),'mapa':('B8A882',.95,0,'mapa',1),'retrato':('6A5A48',.8,0,'retrato',1),
}
def material(n):
    m = bpy.data.materials.get('cen_'+n)
    if not m:
        m = bpy.data.materials.new('cen_'+n)
        try: m.use_nodes = True
        except Exception: pass
        b = [x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'][0]
        h = MAT[n][0]; c = [int(h[i:i+2],16)/255 for i in (0,2,4)]; c = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c]
        for i in b.inputs:
            if i.identifier == 'Base Color': i.default_value = (*c,1)
            if i.identifier == 'Roughness': i.default_value = MAT[n][1]
            if i.identifier == 'Metallic': i.default_value = 0
        m.diffuse_color = (*c,1)
        if n in ('chuva','janela_acesa'):  # vidro: deixa a luz de fora passar, com a sombra dos caixilhos
            nt = m.node_tree; lp = nt.nodes.new('ShaderNodeLightPath'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
            out = [x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'][0]; sh = [x for x in lp.outputs if x.identifier == 'Is Shadow Ray'][0]
            nt.links.new(sh, mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    return m

def colecao(sala):
    n = 'cen_'+sala; c = bpy.data.collections.get(n)
    if not c: c = bpy.data.collections.new(n); cena().collection.children.link(c)
    return c
def cena():
    s = bpy.data.scenes.get('Brumas_Cenario') or bpy.data.scenes.new('Brumas_Cenario'); return s
def limpa(sala):
    c = colecao(sala)
    for o in list(c.objects):
        d = o.data; bpy.data.objects.remove(o)
        if d and d.users == 0: bpy.data.meshes.remove(d)

class Em:
    def __init__(s, p, m): s.p, s.m = p, m
    def __enter__(s): s.p.pilha.append(s.p.pilha[-1] @ s.m); return s.p
    def __exit__(s, *a): s.p.pilha.pop()

class Peca:
    """Uma peca do cenario. Frente local = +z. ry em graus: 0 olha para o sul, 90 para o leste."""
    def __init__(s, sala, nome, x=0, z=0, ry=0, y=0):
        s.sala, s.nome = sala, nome; s.o = (x, y, z, ry); s.v, s.f, s.m, s.sm = [], [], [], []; s.pilha = [Matrix.Identity(4)]
    def em(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, e=1):
        return Em(s, Matrix.Translation((x,y,z)) @ Matrix.Rotation(R(ry),4,'Y') @ Matrix.Rotation(R(rx),4,'X') @ Matrix.Rotation(R(rz),4,'Z') @ (Matrix.Scale(e,4) if not isinstance(e,tuple) else Matrix.Diagonal((*e,1))))
    def malha(s, pts, faces, mat, liso=False):
        b = len(s.v); M = s.pilha[-1]; s.v += [tuple(M @ Vector(p)) for p in pts]
        inv = M.to_3x3().determinant() < 0
        for i, f in enumerate(faces):
            s.f.append(tuple(b+k for k in (reversed(f) if inv else f))); s.m.append(mat[i] if isinstance(mat, list) else mat); s.sm.append(liso)
    def q(s, a, b, c, d, mat): s.malha([a,b,c,d], [(0,1,2,3)], mat)
    def cx(s, w, h, d, mat, x=0, y=0, z=0, b=.012, rx=0, ry=0, rz=0, sem=''):
        """Caixa apoiada em y, com quina chanfrada. sem = faces a omitir: b(aixo) t(ras) c(ima)."""
        hw, hd = w/2, d/2; b = min(b, w*.3, h*.3, d*.3)
        with s.em(x, y, z, rx, ry, rz):
            if b <= 0:
                P = [(-hw,0,hd),(hw,0,hd),(hw,h,hd),(-hw,h,hd),(-hw,0,-hd),(hw,0,-hd),(hw,h,-hd),(-hw,h,-hd)]
                F = {'f':(0,1,2,3),'t':(5,4,7,6),'d':(1,5,6,2),'e':(4,0,3,7),'c':(3,2,6,7),'b':(4,5,1,0)}
                s.malha(P, [F[k] for k in F if k not in sem], mat); return
            P, idx = [], {}
            for sx in (-1,1):
                for sy in (-1,1):
                    for sz in (-1,1):
                        X, Y, Z = sx*hw, h/2+sy*h/2, sz*hd
                        for ax in 'xyz':
                            idx[(sx,sy,sz,ax)] = len(P)
                            P.append((X if ax=='x' else X-sx*b, Y if ax=='y' else Y-sy*b, Z if ax=='z' else Z-sz*b))
            F = []
            def face(ks):
                pts = [Vector(P[k]) for k in ks]; n = (pts[1]-pts[0]).cross(pts[2]-pts[0]); c = sum(pts, Vector())/len(pts)-Vector((0,h/2,0))
                F.append(tuple(ks) if n.dot(c) > 0 else tuple(reversed(ks)))
            C = [(-1,-1),(1,-1),(1,1),(-1,1)]
            if 'd' not in sem: face([idx[(1,a,c,'x')] for a,c in C])
            if 'e' not in sem: face([idx[(-1,a,c,'x')] for a,c in C])
            if 'c' not in sem: face([idx[(a,1,c,'y')] for a,c in C])
            if 'b' not in sem: face([idx[(a,-1,c,'y')] for a,c in C])
            if 'f' not in sem: face([idx[(a,c,1,'z')] for a,c in C])
            if 't' not in sem: face([idx[(a,c,-1,'z')] for a,c in C])
            for a in (-1,1):
                for c in (-1,1):
                    if not ('b' in sem and a<0):
                        face([idx[(-1,a,c,'y')],idx[(1,a,c,'y')],idx[(1,a,c,'z')],idx[(-1,a,c,'z')]])
                        face([idx[(c,a,-1,'y')],idx[(c,a,1,'y')],idx[(c,a,1,'x')],idx[(c,a,-1,'x')]])
                    if not ('t' in sem and c<0): face([idx[(a,-1,c,'x')],idx[(a,1,c,'x')],idx[(a,1,c,'z')],idx[(a,-1,c,'z')]])
            if not sem:
                for a in (-1,1):
                    for c in (-1,1):
                        for e in (-1,1): face([idx[(a,c,e,k)] for k in 'xyz'])
            s.malha(P, F, mat)
    def torno(s, perfil, mat, x=0, y=0, z=0, seg=12, liso=True, rx=0, ry=0, rz=0, e=1):
        """Solido de revolucao. perfil = [(raio, altura)...] de baixo para cima."""
        P, F = [], []
        for r, h in perfil:
            for i in range(seg): a = 2*pi*i/seg; P.append((r*math.sin(a), h, r*math.cos(a)))
        for j in range(len(perfil)-1):
            for i in range(seg):
                k = (i+1)%seg; a,b,c,d = j*seg+i, j*seg+k, (j+1)*seg+k, (j+1)*seg+i
                if perfil[j][0] < 1e-6: F.append((a,c,d))
                elif perfil[j+1][0] < 1e-6: F.append((a,b,d))
                else: F.append((a,b,c,d))
        if perfil[0][0] > 1e-6: F.append(tuple(reversed(range(seg))))
        if perfil[-1][0] > 1e-6: n = (len(perfil)-1)*seg; F.append(tuple(range(n, n+seg)))
        with s.em(x,y,z,rx,ry,rz,e): s.malha(P, F, mat, liso)
    def cil(s, r0, r1, h, mat, x=0, y=0, z=0, seg=12, rx=0, ry=0, rz=0): s.torno([(r0,0),(r1,h)], mat, x,y,z, seg, True, rx,ry,rz)
    def bola(s, r, mat, x=0, y=0, z=0, e=1, seg=12, rx=0, ry=0, rz=0): n = seg//2; s.torno([(r*math.sin(pi*i/n), -r*math.cos(pi*i/n)) for i in range(n+1)], mat, x,y,z, seg, True, rx,ry,rz, e)
    def almofada(s, w, h, d, mat, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=.35, seg=16):
        """Volume macio (superelipse) apoiado em y."""
        sg = lambda v, p: math.copysign(abs(v)**p, v); n = seg//2; P, F = [], []
        for j in range(n+1):
            f = -pi/2+pi*j/n
            for i in range(seg):
                t = 2*pi*(i+.5)/seg; P.append((w/2*sg(math.cos(f),k)*sg(math.sin(t),k), h/2+h/2*sg(math.sin(f),k*1.3), d/2*sg(math.cos(f),k)*sg(math.cos(t),k)))
        for j in range(n):
            for i in range(seg): q = (i+1)%seg; F.append((j*seg+i, j*seg+q, (j+1)*seg+q, (j+1)*seg+i))
        with s.em(x,y,z,rx,ry,rz): s.malha(P, F, mat, True)
    def tubo(s, pts, r, mat, seg=6, fecha=False):
        """Tubo ao longo de pontos; r pode ser lista."""
        pts = [Vector(p) for p in pts]; n = len(pts); P, F = [], []; up = Vector((0,0,1)); rs = r if isinstance(r, list) else [r]*n
        for i, p in enumerate(pts):
            t = ((pts[(i+1)%n] if fecha or i<n-1 else p)-(pts[i-1] if fecha or i>0 else p)).normalized()
            a = t.cross(up if abs(t.dot(up))<.95 else Vector((0,1,0))).normalized(); c = a.cross(t)
            if i and P:
                pv = Vector(P[-seg])-pts[i-1]; pv -= t*pv.dot(t)
                if pv.length > 1e-6: a = pv.normalized(); c = t.cross(a)*-1; c = a.cross(t)
            for k in range(seg): g = 2*pi*k/seg; P.append(tuple(p+(a*math.cos(g)+c*math.sin(g))*rs[i]))
        for i in range(n if fecha else n-1):
            for k in range(seg): q=(k+1)%seg; j=(i+1)%n; F.append((i*seg+k, j*seg+k, j*seg+q, i*seg+q))
        if not fecha: F.append(tuple(range(seg))); F.append(tuple(reversed(range((n-1)*seg, n*seg))))
        s.malha(P, F, mat, seg > 5)
    def ext(s, poli, d, mat, x=0, y=0, z=0, rx=0, ry=0, rz=0, liso=False):
        """Extrude um poligono XY (anti-horario) em z, centrado."""
        n = len(poli); P = [(a,b,d/2) for a,b in poli]+[(a,b,-d/2) for a,b in poli]
        F = [tuple(range(n)), tuple(reversed(range(n,2*n)))]+[(i, n+i, n+(i+1)%n, (i+1)%n) for i in range(n)]
        with s.em(x,y,z,rx,ry,rz): s.malha(P, F, mat, liso)
    def fim(s):
        x,y,z,ry = s.o; me = bpy.data.meshes.new(s.nome)
        me.from_pydata([(a, -c, b) for a,b,c in s.v], [], s.f)
        nomes = sorted(set(s.m)); ix = {n:i for i,n in enumerate(nomes)}
        for n in nomes: me.materials.append(material(n))
        me.polygons.foreach_set('material_index', [ix[n] for n in s.m]); me.polygons.foreach_set('use_smooth', s.sm); me.update()
        o = bpy.data.objects.new(s.sala+'_'+s.nome, me); o.location = (x,-z,y); o.rotation_euler = (0,0,R(ry)); colecao(s.sala).objects.link(o); return o

# ---- casca da sala: paredes com vaos, lambri, rodape, moldura, janelas -------------------------
class Sala:
    def __init__(s, sala, x0, x1, z0, z1, h, par, lamb, piso, teto='teto', dado=.95, vaos={}, alto=None, moldura=True, par2=None, h2=1.5, abobada=False, porta='mad_esc', piso_p=None, sem_teto=False):
        """vaos = {'N': [(a, b, y0, y1, tipo)]}; tipo: porta, arco ou janela. a..b na coordenada da parede."""
        p = s.p = Peca(sala, 'casca'); s.c = (x0,x1,z0,z1,h); e = .06; s.par, s.lamb = par, lamb
        X0,X1,Z0,Z1 = x0+e,x1-e,z0+e,z1-e
        p.q((X0-e,0,Z1+e),(X1+e,0,Z1+e),(X1+e,0,Z0-e),(X0-e,0,Z0-e), piso)
        if not sem_teto: p.q((X0,h,Z0),(X1,h,Z0),(X1,h,Z1),(X0,h,Z1), teto)
        s.lados = {'N':((0,0,Z0),(1,0,0),(0,0,1),X0,X1),'S':((0,0,Z1),(1,0,0),(0,0,-1),X0,X1),'W':((X0,0,0),(0,0,1),(1,0,0),Z0,Z1),'E':((X1,0,0),(0,0,1),(-1,0,0),Z0,Z1)}
        for k in 'NSWE':
            vs = sorted(vaos.get(k, []))
            cortes = sorted({s.lados[k][3], s.lados[k][4], *[v for w in vs for v in w[:2]]})
            for a, b in zip(cortes, cortes[1:]):
                if b-a < .002: continue
                meio = (a+b)/2; faixas = [(0,h)]
                for w in vs:
                    if w[0] < meio < w[1]: faixas = [(u,v) for f0,f1 in faixas for u,v in ((f0,min(f1,w[2])),(max(f0,w[3]),f1)) if v-u > .002]
                for f0,f1 in faixas:
                    base = f0 < .01 and dado > 0
                    if base and f1 >= dado:
                        s.quad(k,a,b,0,dado,0,lamb); s.lambri(k,a,b,dado,lamb)
                        s.superior(k,a,b,dado,f1,par,par2,h2)
                    elif base: s.quad(k,a,b,0,f1,0,lamb); s.lambri(k,a,b,f1,lamb)
                    else: s.superior(k,a,b,f0,f1,par,par2,h2)
                if moldura and faixas and faixas[-1][1] >= h-.01:
                    s.barra(k,a,b,h-.14,h,.05,lamb); s.barra(k,a,b,h-.05,h,.1,lamb)
            for w in vs: s.vao(k, *w)
    def pt(s, k, u, y, d):
        o,t,n,_,_ = s.lados[k]; return tuple(o[i]+t[i]*u+n[i]*d+(y if i==1 else 0) for i in range(3))
    def quad(s, k, a, b, y0, y1, d, mat):
        P = [s.pt(k,a,y0,d),s.pt(k,b,y0,d),s.pt(k,b,y1,d),s.pt(k,a,y1,d)]
        n = (Vector(P[1])-Vector(P[0])).cross(Vector(P[2])-Vector(P[0]))
        s.p.q(*(P if n.dot(Vector(s.lados[k][2])) > 0 else P[::-1]), mat)
    def superior(s, k, a, b, y0, y1, par, par2, h2):
        if par2 and y0 < h2 < y1: s.quad(k,a,b,y0,h2,0,par); s.quad(k,a,b,h2,y1,0,par2); s.barra(k,a,b,h2,h2+.04,.02,s.lamb if s.lamb!='azulejo' else 'verde')
        else: s.quad(k,a,b,y0,y1,0, par2 if par2 and y0 >= h2 else par)
    def barra(s, k, a, b, y0, y1, d, mat, ch=.008, d0=0):
        """Barra encostada na parede, sem as costas."""
        w, h = b-a, y1-y0; ch = min(ch, h*.3, d*.6)
        P = [s.pt(k,u,y,q) for u,y,q in ((a,y0,d0),(b,y0,d0),(b,y1,d0),(a,y1,d0),(a,y0,d-ch),(b,y0,d-ch),(b,y1,d-ch),(a,y1,d-ch),(a+ch,y0+ch,d),(b-ch,y0+ch,d),(b-ch,y1-ch,d),(a+ch,y1-ch,d))]
        F = [(8,9,10,11),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,10,9),(6,7,11,10),(7,4,8,11)]
        if k in 'SW': F = [tuple(reversed(f)) for f in F]
        s.p.malha(P, F, mat)
    def lambri(s, k, a, b, h, mat):
        s.barra(k,a,b,0,.17,.03,mat); s.barra(k,a,b,h-.05,h+.02,.045,mat)
        if h < .6: return
        n = max(1, round((b-a)/.62)); w = (b-a)/n
        for i in range(n):
            if w > .24: s.barra(k,a+i*w+.07,a+(i+1)*w-.07,.25,h-.13,.02,mat,.018)
    def vao(s, k, a, b, y0, y1, tipo):
        m = 'mad_esc'; L = .12
        if tipo in ('porta','arco','nu'):
            if tipo != 'nu':
                s.barra(k,a-L,a,0,y1+L,.035,m); s.barra(k,b,b+L,0,y1+L,.035,m); s.barra(k,a,b,y1,y1+L,.035,m); s.barra(k,a-L-.03,b+L+.03,y1+L,y1+L+.05,.06,m)
            for u,sg in ((a,1),(b,-1)):  # ombreiras: metade da espessura da parede
                P = [s.pt(k,u,0,0),s.pt(k,u,0,-.061),s.pt(k,u,y1,-.061),s.pt(k,u,y1,0)]
                n = (Vector(P[1])-Vector(P[0])).cross(Vector(P[2])-Vector(P[0])); t = Vector(s.lados[k][1])*sg
                s.p.q(*(P if n.dot(t)>0 else P[::-1]), m)
            P = [s.pt(k,a,y1,0),s.pt(k,b,y1,0),s.pt(k,b,y1,-.061),s.pt(k,a,y1,-.061)]
            n = (Vector(P[1])-Vector(P[0])).cross(Vector(P[2])-Vector(P[0])); s.p.q(*(P if n.y<0 else P[::-1]), m)
        else: s.janela(k,a,b,y0,y1,tipo)
    def janela(s, k, a, b, y0, y1, cort):
        m, f, L = 'mad_esc', .12, .1; p = s.p
        cen = Vector(s.pt(k,(a+b)/2,(y0+y1)/2,-f/2))
        for Q in (((a,y0),(a,y1)),((b,y0),(b,y1)),((a,y0),(b,y0)),((a,y1),(b,y1))):
            P = [s.pt(k,*Q[0],0),s.pt(k,*Q[1],0),s.pt(k,*Q[1],-f),s.pt(k,*Q[0],-f)]; n = (Vector(P[1])-Vector(P[0])).cross(Vector(P[2])-Vector(P[0]))
            p.q(*(P if n.dot(cen-Vector(P[0]))>0 else P[::-1]), m)
        s.quad(k,a,b,y0,y1,-f+.005,'chuva')
        for i in (1,2): u = a+(b-a)*i/3; s.barra(k,u-.018,u+.018,y0,y1,-f+.045,m,.006,-f)
        for i in (1,2): v = y0+(y1-y0)*i/3; s.barra(k,a,b,v-.015,v+.015,-f+.04,m,.006,-f)
        for u in (a,b-.05): s.barra(k,u,u+.05,y0,y1,-f+.06,m,.006,-f)
        for v in (y0,y1-.05): s.barra(k,a,b,v,v+.05,-f+.06,m,.006,-f)
        s.barra(k,a-L,a,y0-.02,y1+L,.03,m); s.barra(k,b,b+L,y0-.02,y1+L,.03,m); s.barra(k,a,b,y1,y1+L,.03,m); s.barra(k,a-L-.04,b+L+.04,y0-.08,y0,.12,m)
        if cort in MAT:
            yv = y1+.22; P = [s.pt(k,a-.42,yv,.1),s.pt(k,b+.42,yv,.1)]; p.tubo(P,.016,'latao',8)
            for q in P: p.bola(.032,'latao',*q,seg=8)
            for lado in (-1,1):
                u0 = a-.36 if lado<0 else b+.02; w = .34; N = 18; V, F = [], []; nv = 7; yb = .06
                for j in range(nv+1):
                    t = j/nv; y = yv-(yv-yb)*t; cint = 1-.42*math.exp(-((t-.62)/.13)**2); desl = (.06 if lado<0 else -.06)*-math.exp(-((t-.62)/.2)**2)
                    for i in range(N+1): c = i/N-.5; V.append(s.pt(k,u0+w/2+c*w*cint+desl,y,.1+.035*math.sin(i*2.1)*(.5+.5*t)))
                for j in range(nv):
                    for i in range(N): F.append((j*(N+1)+i,(j+1)*(N+1)+i,(j+1)*(N+1)+i+1,j*(N+1)+i+1))
                if k in 'SW': F = [tuple(reversed(x)) for x in F]
                p.malha(V,F,cort,True)
    def vigas(s, eixo, pos, mat='teto_mad', w=.16, h=.18):
        x0,x1,z0,z1,H = s.c
        for v in pos: s.p.cx(*((w,h,z1-z0-.12) if eixo=='x' else (x1-x0-.12,h,w)), mat, *((v,H-h,(z0+z1)/2) if eixo=='x' else ((x0+x1)/2,H-h,v)), b=.02, sem='c')
    def fim(s): return s.p.fim()

# ---- moveis e objetos ---------------------------------------------------------------------------
def perna(p, h, x, z, mat, r=.032, tipo='torneada'):
    if tipo == 'torneada': p.torno([(r*.55,0),(r*.7,h*.04),(r*.6,h*.1),(r*1.05,h*.5),(r*.7,h*.6),(r*1.15,h*.65),(r*.8,h*.7),(r*1.1,h*.74),(r*1.1,h)], mat, x,0,z, 8)
    elif tipo == 'cabriole': p.tubo([(x*1.02,0.012,z*1.02),(x*.97,h*.2,z*.97),(x*.98,h*.55,z*.98),(x*1.05,h*.8,z*1.05),(x,h,z)], [r*.8,r*.5,r*.65,r*1.15,r*1.1], mat, 6)
    else: p.torno([(r*.6,0),(r,h)], mat, x,0,z, 4, False, ry=45)
def mesa(p, w, h, d, mat, r=.035, tipo='torneada', saia=.1, tampo=.035, inset=.07):
    p.cx(w,tampo,d,mat,0,h-tampo,0,b=.012); p.cx(w-inset*1.4,saia,d-inset*1.4,mat,0,h-tampo-saia,0,sem='c')
    for sx in (-1,1):
        for sz in (-1,1): perna(p,h-tampo,sx*(w/2-inset),sz*(d/2-inset),mat,r,tipo)
def cadeira(p, w, h, d, mat, est, balao=True):
    a = .43
    for sx in (-1,1):
        perna(p,a,sx*(w/2-.045),d/2-.05,mat,.026,'cabriole'); p.tubo([(sx*(w/2-.06),.01,-d/2+.01),(sx*(w/2-.05),a,-d/2+.05)],[.016,.024],mat,6)
    p.cx(w-.03,.06,d-.05,mat,0,a-.05,0); p.almofada(w-.07,.09,d-.09,est,0,a-.02,.005,k=.45,seg=12)
    n = 14; topo = []
    for i in range(n+1):
        t = i/n; ang = pi*(1.12-1.24*t); y = a+.02+(h-a)*(.56+.42*math.sin(max(-.35,math.sin(ang))*pi/2)); xx = math.cos(ang)*(w/2-.045)
        topo.append((xx, y, -d/2+.05-.09*(y-a)/(h-a)))
    topo = [(-(w/2-.06),a,-d/2+.05)]+topo+[((w/2-.06),a,-d/2+.05)]; p.tubo(topo,.02,mat,6)
    p.ext([(-.05,0),(.05,0),(.035,.12),(.075,.28),(.05,h-a-.06),(-.05,h-a-.06),(-.075,.28),(-.035,.12)],.018,mat,0,a+.03,-d/2+.005,rx=-9)
def poltrona(p, w, h, d, mat, pe='mad_esc', capitone=True):
    for sx in (-1,1):
        for sz in (-1,1): perna(p,.12,sx*(w/2-.09),sz*(d/2-.09),pe,.03)
    p.almofada(w-.04,.26,d-.04,mat,0,.1,0,k=.25); p.almofada(w-.3,.17,d-.2,mat,0,.31,.06,k=.35)
    p.almofada(w-.06,h-.28,.22,mat,0,.28,-d/2+.12,rx=-7,k=.35)
    for sx in (-1,1):
        p.almofada(.17,.4,d-.08,mat,sx*(w/2-.09),.2,.02,k=.3); p.torno([(.0,0),(.075,.005),(.085,.03),(.085,d-.2),(.075,d-.175),(0,d-.17)],mat,sx*(w/2-.09),.59,-d/2+.16,10,rx=90)
    if capitone:
        for i in range(3):
            for j in range(2): p.bola(.014,'latao',(i-1)*(w-.35)*.36,h*.62+j*.17,-d/2+.245-.03*j,seg=6)
def livros(p, w, y, z, prof, rnd, alt=.3):
    x = -w/2
    while x < w/2-.03:
        if rnd.random() < .06: x += .05+rnd.random()*.12; continue
        lw = .026+rnd.random()*.036; lh = alt*(.68+rnd.random()*.3); m = rnd.choice(['l1','l2','l3','l4','l5','l5','l1','l6'])
        if x+lw > w/2: break
        p.cx(lw,lh,prof*(.75+rnd.random()*.2),m,x+lw/2,y,z,b=.004,sem='bt',rz=(rnd.random()*7-1 if rnd.random()<.1 else 0)); x += lw+.002
def estante(p, w, h, d, mat, seed=1, prat=5, y0=.12, cheia=1, vazias=()):
    rnd = random.Random(seed); p.cx(w+.06,y0,d+.03,mat,0,0,0,sem='bt'); p.cx(w+.1,.1,d+.06,mat,0,h-.1,.01,sem='t'); p.cx(w+.05,.06,d+.02,mat,0,h-.17,.005,sem='t')
    n = max(1,round(w/1.0)); 
    for i in range(n+1): p.cx(.045,h-y0-.1,d-.02,mat,-w/2+.022+(w-.045)*i/n,y0,0,b=.006,sem='bc'); p.cx(.06,h-y0-.17,.015,mat,-w/2+.022+(w-.045)*i/n,y0,d/2-.008,b=.005,sem='tbc')
    p.q((-w/2,y0,-d/2+.02),(w/2,y0,-d/2+.02),(w/2,h-.1,-d/2+.02),(-w/2,h-.1,-d/2+.02),'preto')
    ph = (h-y0-.18)/prat
    for j in range(prat):
        p.cx(w-.04,.028,d-.03,mat,0,y0+j*ph,0,b=.004,sem='t')
        for i in range(n):
            if (j,i) in vazias: continue
            with p.em(-w/2+w*(i+.5)/n,0,0): livros(p,w/n-.07,y0+j*ph+.028,.0,d-.06,rnd,min(.34,ph-.07))
def armario(p, w, h, d, mat, portas=2):
    p.cx(w,h-.2,d-.03,mat,0,.1,-.01); p.cx(w+.08,.09,d+.05,mat,0,h-.1,.01); p.cx(w+.04,.05,d+.02,mat,0,h-.14,0); p.cx(w+.03,.09,d+.01,mat,0,.05,0)
    for sx in (-1,1): p.bola(.05,mat,sx*(w/2-.07),.04,d/2-.07,seg=8); p.bola(.05,mat,sx*(w/2-.07),.04,-d/2+.07,seg=8)
    pw = (w-.08)/portas
    for i in range(portas):
        x = -w/2+.04+pw*(i+.5)
        for y0,y1 in ((.2,.2+(h-.5)*.4),(.26+(h-.5)*.4,h-.24)):
            p.cx(pw-.03,y1-y0,.02,mat,x,y0,d/2-.02,sem='t'); p.cx(pw-.15,y1-y0-.13,.025,mat,x,y0+.065,d/2-.008,b=.022,sem='t')
        p.bola(.018,'latao',x+(pw/2-.045)*(1 if i%2==0 else -1),h*.48,d/2+.012,seg=8)
def gavetas(p, w, y, h, d, mat, cols=1, x=0):
    for i in range(cols):
        gw = w/cols-.02; gx = x-w/2+w/cols*(i+.5); p.cx(gw,h,.018,mat,gx,y,d/2,b=.008,sem='t'); p.cx(gw-.08,h-.05,.012,mat,gx,y+.025,d/2+.01,b=.01,sem='t'); p.torno([(.008,0),(.016,.018),(.009,.03),(0,.034)],'latao',gx,y+h/2,d/2+.016,8,rx=90)
def aparador(p, w, h, d, mat, pe='torneada'):
    p.cx(w,.035,d,mat,0,h-.035,0); p.cx(w-.05,h-.3,d-.04,mat,0,.2,0)
    for sx in (-1,1):
        for sz in (-1,1): perna(p,.21,sx*(w/2-.06),sz*(d/2-.06),mat,.035)
    n = max(2,round(w/.6)); gavetas(p,w-.1,h-.19,.13,d-.04,mat,n)
    for i in range(n): x=-(w-.1)/2+(w-.1)/n*(i+.5); p.cx((w-.1)/n-.03,h-.46,.018,mat,x,.24,d/2-.02,sem='t'); p.cx((w-.1)/n-.13,h-.56,.02,mat,x,.29,d/2-.01,b=.018,sem='t')
def console(p, w, h, d, mat): mesa(p,w,h,d,mat,.03,'cabriole',.12); gavetas(p,w-.16,h-.135,.09,d-.1,mat,1)
def lustre(p, y, teto, n=6, r=.42, mat='latao'):
    p.cil(.012,.012,teto-y-.1,mat,0,y+.1,0,6); p.torno([(0,0),(.05,.02),(.075,.09),(.04,.16),(.03,.24),(.055,.3),(.02,.36)],mat,0,y-.12,0,10); p.torno([(.02,0),(.075,.05),(.08,.06)],mat,0,teto-.06,0,10)
    for i in range(n):
        a = 360*i/n
        with p.em(0,y,0,ry=a):
            p.tubo([(0,-.02,.05),(0,-.13,r*.4),(0,-.12,r*.8),(0,.0,r)],[.012,.013,.012,.012],mat,6); p.torno([(.012,0),(.04,.02),(.045,.03)],mat,0,0,r,8); p.torno([(.03,.03),(.06,.06),(.072,.13),(.05,.2)],'luz',0,0,r,10)
def arandela(p, y, luz='luz'):
    p.torno([(0,0),(.05,.004),(.045,.02),(0,.03)],'latao',0,y,0,10,rx=90); p.tubo([(0,y,.02),(0,y-.05,.09),(0,y-.02,.14),(0,y+.02,.14)],.009,'latao',6); p.torno([(.02,.02),(.055,.05),(.065,.13),(.045,.19)],luz,0,y,.14,10)
def abajur(p, y, h=.42, cup='luz', mat='latao', r=.15): p.torno([(.07,0),(.075,.015),(.03,.04),(.016,.1),(.028,.16),(.012,.24),(.01,h*.7)],mat,0,y,0,10); p.torno([(r,h*.52),(r*.62,h)],cup,0,y,0,12)
def banqueiro(p, y): 
    p.torno([(.08,0),(.085,.015),(.02,.03),(.011,.06),(.011,.27)],'latao',0,y,0,12); p.almofada(.3,.13,.17,'luz_verde',0,y+.25,.02,k=.7); p.cx(.25,.008,.13,'brilho',0,y+.262,.02,b=.002)
def quadro(p, w, h, tela, mold='latao', d=.035, z=0):
    p.cx(w-.08,h-.08,d*.5,tela,0,.04,z,b=0,sem='t')
    for sx in (-1,1): p.cx(.055,h,d,mold,sx*(w/2-.027),0,z,b=.012,sem='t')
    for y in (0,h-.055): p.cx(w-.1,.055,d,mold,0,y,z,b=.012,sem='t')
def vaso(p, r, h, mat='barro'): p.torno([(r*.62,0),(r*.95,h*.75),(r*.92,h*.8),(r*1.05,h*.82),(r*1.05,h*.98),(r*.9,h),(r*.86,h*.9),(0,h*.88)],mat,seg=14)
def folhas(p, y, n, comp, larg, mat, rnd, sobe=.7, cai=.8):
    for i in range(n):
        c = comp*(.7+rnd.random()*.45); V,F=[],[]; s_=5; up=sobe*(.6+rnd.random()*.7)
        for j in range(s_+1):
            t=j/s_; z=c*t*.8; yy=c*up*t-c*cai*t*t*.9; w=larg*math.sin(pi*min(1,t*.86+.12))*(1 if t<1 else .1)
            V+=[(-w/2,yy+w*.18,z),(0,yy,z),(w/2,yy+w*.18,z)]
        for j in range(s_): a=j*3; F+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
        with p.em(0,y,0,ry=360*i/n+rnd.random()*25): p.malha(V,F,mat if i%3 else 'planta2',True); p.malha([(a,b-.004,c_) for a,b,c_ in V],[tuple(reversed(f)) for f in F],mat,True)
def tapete(p, w, d, m1, m2, m3, y=.012):
    faixas=[(0,m1),(.1,m2),(.2,m3),(.28,m1)]; hw,hd=w/2,d/2; p.cx(w,y,d,m1,b=.004,sem='bc')
    for i,(f,m) in enumerate(faixas):
        g=faixas[i+1][0] if i+1<len(faixas) else None; a,b=hw-f,hd-f
        if g is None: p.q((-a,y,b),(a,y,b),(a,y,-b),(-a,y,-b),m); break
        c,e=hw-g,hd-g
        for P in (((-a,y,b),(a,y,b),(c,y,e),(-c,y,e)),((a,y,b),(a,y,-b),(c,y,-e),(c,y,e)),((a,y,-b),(-a,y,-b),(-c,y,-e),(c,y,-e)),((-a,y,-b),(-a,y,b),(-c,y,e),(-c,y,-e))): p.q(*P,m)
def cama(p, w, h, c, col, trav='linho', mat='mad', cab=1.1, ferro=False):
    if ferro:
        for z,H in ((-c/2+.03,cab),(c/2-.03,.8)):
            for sx in (-1,1): p.cil(.022,.022,H,'ferro',sx*(w/2-.03),0,z,8); p.bola(.034,'latao',sx*(w/2-.03),H,z,seg=8)
            for y in (.35,H-.06): p.cil(.014,.014,w-.06,'ferro',-w/2+.03,y,z,6,rz=-90)
            for i in range(5): p.cil(.009,.009,H-.41,'ferro',-w/2+w*(i+1)/6,.35,z,6)
    else:
        for z,H in ((-c/2+.04,cab),(c/2-.04,.72)):
            for sx in (-1,1): perna(p,H,sx*(w/2-.04),z,mat,.045); p.bola(.045,mat,sx*(w/2-.04),H+.03,z,seg=8)
            n=10; p.ext([(-w/2+.06,.25),(w/2-.06,.25)]+[((w/2-.06)*math.cos(pi*i/n),H*.78+H*.2*math.sin(pi*i/n)) for i in range(n+1)],.04,mat,0,0,z)
    p.cx(w-.04,.14,c-.1,mat if not ferro else 'ferro',0,.24,0); p.almofada(w-.06,.27,c-.1,'linho',0,h-.27,0,k=.18)
    V,F=[],[]; N,Mz=14,10; rn=random.Random(int(w*100+c)); 
    for j in range(Mz+1):
        for i in range(N+1):
            u=(i/N-.5)*2; zz=-c/2+.62+(c-.64)*j/Mz; xx=u*(w/2+.045); borda=max(0,abs(u)-.8)/.2; y=h+.014-borda**1.6*.3+math.sin(i*1.7+j)*.006
            V.append((min(max(xx,-w/2-.02),w/2+.02),y,zz))
    for j in range(Mz):
        for i in range(N): a=j*(N+1)+i; F.append((a,a+N+1,a+N+2,a+1))
    p.malha(V,F,col,True); p.cx(w-.02,.05,.16,'linho',0,h-.02,-c/2+.66,b=.02)
    for sx in ((-1,1) if w>1.2 else (0,)): p.almofada(.58,.15,.36,trav,sx*.34,h-.01,-c/2+.3,rx=8,k=.55)
