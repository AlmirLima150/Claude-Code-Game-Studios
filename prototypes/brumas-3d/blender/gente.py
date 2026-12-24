# PROTOTYPE - NOT FOR PRODUCTION
# As pessoas do caso, em figuras de maquete: contorno forte e rosto sem feicoes. Precisa de cenario_lib.
MAT.update({
 'g_rosto':('5C4A41',.9,0,'',1),'g_mao':('6E584B',.85,0,'',1),'g_terno':('343944',.85,0,'tecido',.12),'g_terno2':('272B34',.85,0,'tecido',.12),'g_camisa':('CFC7B6',.9,0,'',1),'g_gravata':('7A2630',.6,0,'',1),'g_brilhantina':('17130F',.45,0,'',1),'g_sapato':('17151A',.45,0,'',1),
 'g_verde':('3A5E4C',.85,0,'tecido',.12),'g_xale':('8E6E66',.95,0,'tecido',.12),'g_ruivo':('4E2A1C',.7,0,'',1),'g_meia':('2A2422',.8,0,'',1),'g_perola':('E2DACB',.35,0,'',1),
 'g_tweed':('5E5344',.95,0,'tecido',.1),'g_colete':('6E4A2C',.85,0,'tecido',.12),'g_calca':('3E3A36',.9,0,'tecido',.12),'g_barba':('A9A297',.95,0,'',1),
 'g_casaca':('23242A',.85,0,'tecido',.12),'g_listra':('4A4A50',.9,0,'tecido',.12),'g_grisalho':('8A8780',.9,0,'',1),
 'g_ameixa':('5E3A54',.88,0,'tecido',.12),'g_mostarda':('A8873F',.95,0,'tecido',.12),'g_preto':('201C22',.75,0,'',1),
 'g_cachi':('8A6E48',.92,0,'tecido',.12),'g_boina':('6A5238',.95,0,'tecido',.1),'g_brim':('46525E',.92,0,'tecido',.12),'g_cachecol':('8A3A30',.95,0,'tecido',.12),
})
def loft(p, secs, mat, seg=20, k=.75, tampa=True):
    """Volume por secoes horizontais: (y, meia largura, meia espessura[, dz[, dx]]). k < 1 deixa a secao mais quadrada."""
    sg=lambda v,e: math.copysign(abs(v)**e,v); V=[];F=[]
    for s in secs:
        y,rx,rz=s[:3]; dz=s[3] if len(s)>3 else 0; dx=s[4] if len(s)>4 else 0
        for i in range(seg): a=2*pi*(i+.5)/seg; V.append((dx+rx*sg(math.sin(a),k),y,dz+rz*sg(math.cos(a),k)))
    for j in range(len(secs)-1):
        for i in range(seg): q=(i+1)%seg; F.append((j*seg+i,j*seg+q,(j+1)*seg+q,(j+1)*seg+i))
    if tampa: F.append(tuple(reversed(range(seg)))); n=(len(secs)-1)*seg; F.append(tuple(range(n,n+seg)))
    p.malha(V,F,mat,True)
def braco(p, lado, ombro, cotovelo, punho, manga, r=(.062,.052,.042), punhoc='g_camisa', mao=(0,-.09,.02), m2='g_mao'):
    s=lado; ombro=(ombro[0]-.02,ombro[1]-.032,ombro[2]); q=lambda v:(s*v[0],v[1],v[2]); O,C,P=map(q,(ombro,cotovelo,punho)); mid=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*t for i in range(3))
    p.bola(r[0]*1.03,manga,*O,seg=12); p.tubo([O,mid(O,C,.5),mid(O,C,.92),mid(C,P,.12),mid(C,P,.6),P],[r[0],(r[0]+r[1])/2,r[1],r[1],(r[1]+r[2])/2,r[2]*1.05],manga,10)
    d=(Vector(P)-Vector(C)).normalized(); F=tuple(Vector(P)+d*.018); 
    if punhoc: p.tubo([P,F],r[2]*.86,punhoc,10)
    M=Vector(F)+Vector((s*mao[0],mao[1]*.45,mao[2]*.9)); p.tubo([F,tuple(M),tuple(M+Vector((s*mao[0],mao[1]*.5,mao[2])))],[r[2]*.62,r[2]*.95,r[2]*.5],m2,8); p.tubo([F,tuple(Vector(F)+Vector((-s*.028,mao[1]*.5,.03)))],[r[2]*.4,r[2]*.3],m2,6)
def pernas(p, alt, mat, sep=.095, r=(.088,.07,.075), sap='g_sapato', passo=.03):
    for s in (-1,1):
        z=passo*s; loft(p,[(.055,r[2],r[2]*1.15,z,s*sep),(alt*.5,r[1],r[1]*1.1,z*.6+.008,s*sep*.98),(alt*.8,r[0],r[0]*1.1,z*.2,s*sep*.93),(alt+.04,r[0]*1.05,r[0]*1.15,0,s*sep*.9)],mat,14,.85)
        with p.em(s*(sep+.012),0,z+.055,ry=s*9): loft(p,[(0,.052,.145),(.025,.054,.148),(.05,.05,.13,-.012),(.085,.042,.075,-.055),(.1,.036,.05,-.07)],sap,14,.85)
def cabeca(p, y, e=1, incl=0, ry=0):
    """Rosto liso, com nariz e queixo so para o perfil."""
    with p.em(0,y,0,rx=incl,ry=ry,e=e):
        loft(p,[(-.135,.03,.035,.028),(-.12,.052,.055,.02),(-.08,.07,.08,.008),(-.02,.082,.096,0),(.04,.086,.102,-.004),(.09,.078,.094,-.008),(.125,.05,.062,-.012),(.14,.018,.025,-.014)],'g_rosto',18,.95)
        p.malha([(-.013,-.045,.09),(.013,-.045,.09),(0,-.04,.122),(0,.028,.094),(-.009,.02,.09),(.009,.02,.09)],[(0,1,2),(1,5,2),(5,3,2),(3,4,2),(4,0,2)],'g_rosto'); [p.bola(.021,'g_rosto',s*.086,-.005,-.004,(.45,1.15,.8),8) for s in (-1,1)]
def pescoco(p, y0, y1, r=.05, dz=0): p.tubo([(0,y0,dz-.01),(0,y1,dz)],[r*1.15,r],'g_rosto',12)
def lapelas(p, y0, y1, w, perfil, mat, camisa='g_camisa', grav=None):
    """Peito aberto do paleto: camisa, gravata e lapelas acompanham o perfil [(y, z da frente)]."""
    def zf(y):
        for (a,c),(b,d) in zip(perfil,perfil[1:]):
            if a<=y<=b: return c+(d-c)*(y-a)/(b-a)
        return perfil[-1][1] if y>perfil[-1][0] else perfil[0][1]
    n=8; ys=[y0+(y1-y0)*i/n for i in range(n+1)]; larg=lambda y:w*.62*(y-y0)/(y1-y0)
    V=[q for y in ys for q in ((-larg(y),y,zf(y)+.004),(larg(y),y,zf(y)+.004))]; p.malha(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],camisa)
    for s in (-1,1):
        V=[]
        for i,y in enumerate(ys):
            t_=i/n; ab=.004+w*(1.0*min(1,t_/.66) if t_<.67 else .78-.55*(t_-.67)); x0=larg(y); V+=[(s*x0,y,zf(y)+.012),(s*max(x0+.004,ab),y,zf(y)+.007-.12*max(0,ab-.05))]
        p.malha(V,[((2*i,2*i+1,2*i+3,2*i+2) if s>0 else (2*i+2,2*i+3,2*i+1,2*i)) for i in range(n)],mat)
    if grav:
        V=[]; h=y1-y0; gy=[y0+.015,y0+.07]+[y0+.07+(h-.125)*i/6 for i in range(1,7)]+[y1-.04,y1-.005]; gx=[.002,.026]+[.026-.002*i for i in range(1,7)]+[.014,.022]
        for y,x in zip(gy,gx): V+=[(-x,y,zf(y)+.016),(0,y,zf(y)+.023),(x,y,zf(y)+.016)]
        p.malha(V,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(len(gy)-1) for j in range(2)],grav)
def rafael():  # ombros quadrados, terno reto, alto
    p=Peca('gente','rafael'); pernas(p,.9,'g_terno2',.1,(.092,.07,.078))
    loft(p,[(.74,.2,.135),(.84,.195,.13),(1.03,.172,.118,.002),(1.2,.195,.132,.006),(1.36,.225,.135,0),(1.455,.232,.115,-.01),(1.505,.19,.085,-.018),(1.535,.075,.062,-.02)],'g_terno',22,.68)
    for s in (-1,1): p.cx(.085,.014,.016,'g_terno2',s*.115,.98,.118,rz=s*4)
    lapelas(p,1.07,1.515,.125,[(1.03,.12),(1.2,.138),(1.36,.135),(1.455,.105),(1.505,.068),(1.535,.05)],'g_terno2',grav='g_gravata'); p.cx(.05,.022,.008,'g_camisa',.115,1.31,.137,rz=-6); [p.bola(.009,'g_preto',.012,y,.136,seg=6) for y in (1.04,.95)]
    braco(p,1,(.235,1.43,-.015),(.29,1.14,-.05),(.265,.9,.05),'g_terno',(.066,.056,.045)); braco(p,-1,(.235,1.43,-.015),(.315,1.16,-.07),(.2,.95,.07),'g_terno',(.066,.056,.045),mao=(-.03,-.05,.0))
    pescoco(p,1.5,1.63,.054); p.torno([(.066,1.515),(.062,1.56),(.054,1.56)],'g_camisa',0,0,-.008,14); cabeca(p,1.735)
    with p.em(0,1.735,0): loft(p,[(-.03,.088,.05,-.066),(.03,.093,.082,-.036),(.08,.09,.1,-.014),(.125,.07,.088,-.008),(.152,.035,.05,-.012)],'g_brilhantina',18,.9); p.almofada(.13,.045,.07,'g_brilhantina',.012,.098,.062,rz=-8,k=.6,seg=12)
    p.fim()
def clarice():  # vestido em sino, cabelo curto em capacete, xale
    p=Peca('gente','clarice'); 
    for s in (-1,1): p.tubo([(s*.065,.07,.01),(s*.07,.3,0),(s*.075,.5,0)],[.03,.045,.055],'g_meia',10); [loft(p,[(.0,.036,.03,-.08,s*.07),(.055,.03,.028,-.075,s*.07)],'g_sapato',10,.9)]; loft(p,[(.0,.036,.075,.055,s*.07),(.03,.036,.08,.05,s*.07),(.075,.03,.05,-.01,s*.07)],'g_sapato',12,.9)
    N=36; pr=((.36,.35),(.4,.355),(.62,.29),(.84,.2),(.98,.142),(1.02,.132)); V=[]
    for y,r in pr:
        k=max(0,(1.0-y)/.65)
        for i in range(N): a=2*pi*i/N; o=1+.055*k*math.cos(9*a); V.append((r*o*math.sin(a),y+(.012*math.cos(9*a) if y<.5 else 0),r*o*.92*math.cos(a)))
    p.malha(V,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pr)-1) for i in range(N)]+[tuple(reversed(range(N)))],'g_verde',True); p.torno([(.136,.985),(.142,1.0),(.14,1.035),(.13,1.04)],'g_preto',seg=20,z=0)
    loft(p,[(1.02,.128,.1),(1.14,.142,.112,.008),(1.24,.155,.122,.014),(1.33,.165,.1,0),(1.39,.14,.072,-.01),(1.42,.06,.05,-.012)],'g_verde',20,.85)
    p.malha([(-.075,1.405,.045),(0,1.27,.118),(.075,1.405,.045)],[(0,1,2)],'g_rosto'); [p.bola(.0095,'g_perola',.066*math.sin(a),1.392-.03*math.cos(a)**2,.02+.055*math.cos(a),seg=6) for a in [(-1.5+3*i/14) for i in range(15)]]
    # xale caido nos cotovelos
    V=[];M_=16
    for i in range(M_+1):
        t=i/M_; a=-2.45+4.9*t; x=math.sin(a); c=math.cos(a)
        for j,(dy,dr) in enumerate(((0,.0),(-.12,.03),(-.27,.045))): V.append(((.2+dr)*x,1.36-.17*abs(math.cos(a*.5+pi/2))**1.4+dy*(1.05-.2*abs(x))+.01*math.sin(9*t*pi),-.015-(.115+dr)*(-c) if False else -.02-(.12+dr)*c*(1 if c>0 else .75)))
    F=[(i*3+j,(i+1)*3+j,(i+1)*3+j+1,i*3+j+1) for i in range(M_) for j in range(2)]; p.malha(V,F,'g_xale',True); p.malha([(a*.985,b,c*.985) for a,b,c in V],[f[::-1] for f in F],'g_xale',True)
    braco(p,1,(.15,1.335,-.01),(.215,1.1,-.02),(.07,1.045,.135),'g_verde',(.042,.036,.028),None,mao=(-.04,-.02,.02)); braco(p,-1,(.15,1.335,-.01),(.215,1.09,-.02),(.07,1.025,.14),'g_verde',(.042,.036,.028),None,mao=(-.04,.0,.02))
    pescoco(p,1.4,1.51,.04); cabeca(p,1.605,.94,incl=6)
    with p.em(0,1.605,0,rx=6): loft(p,[(-.105,.078,.05,-.05),(-.08,.106,.075,-.035),(-.02,.11,.088,-.026),(.05,.103,.1,-.016),(.105,.08,.09,-.014),(.14,.035,.045,-.016)],'g_ruivo',20,.9); [p.almofada(.034,.15,.11,'g_ruivo',s*.088,-.1,.022,k=.55,seg=12) for s in (-1,1)]; p.almofada(.15,.05,.05,'g_ruivo',0,.055,.075,k=.6,seg=12)
    p.fim()
def otavio():  # largo e oval, colete, oculos, barba
    p=Peca('gente','otavio'); pernas(p,.76,'g_calca',.115,(.105,.082,.082))
    loft(p,[(.66,.21,.17,.02),(.78,.265,.225,.035),(.94,.29,.25,.045),(1.1,.275,.225,.03),(1.24,.245,.175,.008),(1.33,.205,.125,-.012),(1.385,.08,.07,-.02)],'g_tweed',24,.88)
    V=[]; K=10; seg=((.76,.225,.18),(.88,.262,.215),(.98,.292,.215),(1.1,.268,.19),(1.22,.2,.15),(1.31,.13,.09))
    for y,z,w in seg:
        for i in range(K+1): u=i/K*2-1; V.append((w*u,y,.012+z*math.sqrt(max(0,1-(u*w/.33)**2))))
    p.malha(V,[(j*(K+1)+i,j*(K+1)+i+1,(j+1)*(K+1)+i+1,(j+1)*(K+1)+i) for j in range(5) for i in range(K)],'g_colete',True); [p.bola(.011,'latao',0,y,z,seg=8) for y,z in ((.84,.275),(.94,.303),(1.04,.303),(1.14,.268))]
    p.tubo([(0,.98,.315),(-.07,.945,.305),(-.14,.98,.27)],.005,'latao',5); p.malha([(-.06,1.36,.06),(0,1.24,.175),(.06,1.36,.06)],[(0,1,2)],'g_camisa'); [p.malha([(0,1.345,.1),(s*.055,1.37,.09),(s*.055,1.318,.098)],[(0,1,2) if s<0 else (2,1,0)],'g_gravata') for s in (-1,1)]
    braco(p,1,(.235,1.29,-.01),(.34,1.06,-.03),(.27,.86,.13),'g_tweed',(.072,.062,.05)); braco(p,-1,(.235,1.29,-.01),(.35,1.08,.0),(.19,1.05,.25),'g_tweed',(.072,.062,.05),mao=(-.03,.02,.04))
    pescoco(p,1.36,1.45,.06); cabeca(p,1.545,1.02)
    with p.em(0,1.545,0): loft(p,[(-.17,.03,.03,.05),(-.14,.062,.055,.035),(-.09,.088,.08,.022),(-.045,.094,.09,.006),(-.02,.092,.05,-.04)],'g_barba',18,.9); p.almofada(.1,.026,.035,'g_barba',0,-.066,.092,k=.6,seg=12); loft(p,[(-.05,.092,.045,-.065),(.02,.096,.055,-.055),(.055,.086,.04,-.066)],'g_barba',16,.9); [p.tubo([(s*.038+.026*math.cos(a),.01+.026*math.sin(a),.108) for a in [2*pi*i/12 for i in range(12)]],.0038,'latao',5,True) for s in (-1,1)]; [p.torno([(0,0),(.024,.001),(0,.002)],'brilho',s*.038,.01,.105,12,rx=90) for s in (-1,1)]; p.tubo([(-.012,.014,.108),(.012,.014,.108)],.0035,'latao',5); [p.tubo([(s*.064,.012,.106),(s*.09,.012,.0)],.0032,'latao',5) for s in (-1,1)]
    p.fim()
def vicente():  # fino, curvado, casaca e pano no braco
    p=Peca('gente','vicente'); pernas(p,.88,'g_listra',.08,(.074,.056,.062))
    loft(p,[(.86,.148,.105,.0),(1.02,.142,.1,-.005),(1.18,.158,.108,-.005),(1.32,.17,.108,.008),(1.42,.158,.09,.03),(1.475,.07,.06,.045)],'g_casaca',20,.8)
    for s in (-1,1): p.malha([(s*.02,.9,-.108),(s*.145,.92,-.06),(s*.15,.62,-.1),(s*.07,.44,-.15),(s*.025,.46,-.155)],[(0,1,2,3,4) if s<0 else (4,3,2,1,0)],'g_casaca'); p.malha([(s*.02,.9,-.1),(s*.145,.92,-.055),(s*.15,.62,-.094),(s*.07,.44,-.142),(s*.025,.46,-.147)],[(4,3,2,1,0) if s<0 else (0,1,2,3,4)],'g_casaca')
    lapelas(p,.94,1.45,.1,[(.86,.105),(1.02,.095),(1.18,.103),(1.32,.116),(1.42,.12),(1.475,.105)],'g_preto'); [p.malha([(0,1.43,.143),(s*.045,1.452,.138),(s*.045,1.408,.14)],[(0,1,2) if s<0 else (2,1,0)],'g_preto') for s in (-1,1)]; [p.bola(.007,'latao',s*.05,y,.108,seg=6) for s in (-1,1) for y in (1.0,1.08)]
    braco(p,1,(.17,1.385,.02),(.2,1.12,-.03),(.18,.9,.045),'g_casaca',(.052,.044,.036),mao=(0,-.09,.02),m2='g_camisa'); braco(p,-1,(.17,1.385,.02),(.21,1.13,-.02),(.05,1.09,.19),'g_casaca',(.052,.044,.036),mao=(-.05,0,.02),m2='g_camisa')
    p.cx(.15,.3,.018,'linho',-.135,.8,.12,ry=-55,b=.006); p.cx(.15,.27,.018,'linho',-.125,.83,.075,ry=-55,b=.006); p.almofada(.15,.03,.08,'linho',-.13,1.1,.1,ry=-55,k=.5,seg=12)
    pescoco(p,1.45,1.58,.043,.055); p.torno([(.055,1.47),(.052,1.51),(.045,1.51)],'g_camisa',0,0,.045,12)
    with p.em(0,0,.075): 
        cabeca(p,1.665,.97,incl=9)
        with p.em(0,1.665,0,rx=9): loft(p,[(-.06,.086,.045,-.062),(.02,.09,.06,-.048),(.08,.08,.075,-.032),(.12,.055,.06,-.026),(.138,.025,.03,-.026)],'g_grisalho',18,.9); [p.almofada(.02,.075,.05,'g_grisalho',s*.084,-.055,.02,k=.6,seg=10) for s in (-1,1)]
    p.fim()
def marina():  # vestido longo, coque, echarpe e caderno
    p=Peca('gente','marina'); N=32; pr=((.02,.27,.25),(.1,.25,.23),(.45,.175,.16),(.78,.165,.145),(.92,.17,.14),(1.05,.125,.1)); V=[]
    for y,a_,b_ in pr:
        k=max(0,(.7-y)/.7)
        for i in range(N): a=2*pi*i/N; o=1+.07*k*math.cos(7*a+.5); V.append((a_*o*math.sin(a),y,b_*o*math.cos(a)))
    p.malha(V,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pr)-1) for i in range(N)]+[tuple(reversed(range(N)))],'g_ameixa',True); loft(p,[(1.04,.126,.098),(1.17,.142,.112,.006),(1.27,.155,.12,.012),(1.36,.165,.098,0),(1.42,.135,.07,-.01),(1.455,.055,.048,-.012)],'g_ameixa',20,.85)
    for s in (-1,1): loft(p,[(0,.036,.06,.23,s*.07),(.035,.03,.045,.215,s*.07)],'g_preto',10,.9)
    # echarpe: laco no pescoco e pontas compridas
    p.tubo([(.095*math.sin(a),1.435+.02*math.cos(a),-.01+.082*math.cos(a)) for a in [2*pi*i/14 for i in range(14)]],.032,'g_mostarda',8,True); 
    frente=[(.8,.142),(.92,.145),(1.05,.112),(1.17,.128),(1.27,.142),(1.36,.112),(1.43,.09)]  # onde o vestido passa
    def zf(y):
        for (y0,z0),(y1,z1) in zip(frente,frente[1:]):
            if y0<=y<=y1: return z0+(z1-z0)*(y-y0)/(y1-y0)
        return frente[-1][1]
    for cx,topo,fim,w,inc in ((.05,1.42,.9,.078,-.05),(-.04,1.42,1.06,.074,.07)):
        V=[]; nu,nv=8,12
        for fr in (1,0):
            for j in range(nv+1):
                y=topo+(fim-topo)*j/nv; k=j/nv
                for i in range(nu+1): u=i/nu*2-1; ab=.55+.45*k; V.append((cx+u*w*.5*ab+inc*(topo-y)*.5+.004*math.sin(5*k+cx*40),y,zf(y)+.012+.016*fr+(.007*math.cos(u*7+cx*30)+.004*math.sin(9*k))*(.4+k)-.05*u*u*.3))
        n=(nu+1)*(nv+1); at=lambda f,j,i:(0 if f else n)+j*(nu+1)+i
        F=[(at(1,j,i),at(1,j+1,i),at(1,j+1,i+1),at(1,j,i+1)) for j in range(nv) for i in range(nu)]
        for j in range(nv): F+=[(at(0,j,0),at(0,j+1,0),at(1,j+1,0),at(1,j,0)),(at(1,j,nu),at(1,j+1,nu),at(0,j+1,nu),at(0,j,nu))]
        F+=[(at(1,nv,i),at(0,nv,i),at(0,nv,i+1),at(1,nv,i+1)) for i in range(nu)]; p.malha(V,F,'g_mostarda',True)
        [p.tubo([(cx+(i-2.5)*w*.17+inc*(topo-fim)*.5,fim+.01,zf(fim)+.018),(cx+(i-2.5)*w*.18+inc*(topo-fim)*.5,fim-.05,zf(fim)+.02)],.0045,'g_mostarda',5) for i in range(6)]
    braco(p,-1,(.15,1.365,-.01),(.22,1.12,-.03),(.09,1.09,.165),'g_ameixa',(.044,.038,.03),None,mao=(-.03,.01,.03)); braco(p,1,(.15,1.365,-.01),(.215,1.13,-.01),(.1,1.2,.19),'g_ameixa',(.044,.038,.03),None,mao=(-.03,.04,.0))
    with p.em(-.02,1.1,.215,rx=-52,ry=8): p.cx(.17,.23,.022,'g_preto',0,-.02,0,b=.005); p.cx(.155,.215,.012,'papel',0,-.012,.014,b=.003)
    p.tubo([(.065,1.27,.2),(.03,1.17,.255)],.005,'latao',5); pescoco(p,1.43,1.54,.04); cabeca(p,1.64,.95,incl=-2,ry=-8)
    with p.em(0,1.64,0,ry=-8): loft(p,[(-.06,.082,.05,-.055),(0,.092,.075,-.036),(.06,.092,.095,-.018),(.11,.074,.082,-.016),(.14,.035,.045,-.018)],'g_preto',18,.9); p.bola(.058,'g_preto',0,.09,-.115,(1.1,1,.9),12); p.tubo([(-.07,.14,-.13),(.08,.06,-.11)],.0045,'latao',5); [p.bola(.009,'latao',s*.084,-.045,.0,seg=6) for s in (-1,1)]
    p.fim()
def tonico():  # baixinho, casaco grande demais, boina, cachecol e lanterna
    p=Peca('gente','tonico'); pernas(p,.6,'g_brim',.095,(.088,.076,.082),'l5')
    loft(p,[(.42,.235,.19),(.5,.232,.185),(.75,.212,.165),(.98,.215,.155,.005),(1.12,.222,.145,0),(1.2,.18,.105,-.01),(1.235,.075,.065,-.015)],'g_cachi',22,.78); p.tubo([(0,.43,.196),(0,.8,.17),(0,1.12,.15)],.006,'l5',5); [p.bola(.013,'l5',s*.05,y,z,(1,1,.5),8) for s in (-1,1) for y,z in ((.6,.186),(.8,.172),(1.0,.166))]; [p.cx(.12,.1,.02,'g_cachi',s*.125,.56,.158,b=.008,ry=s*18) for s in (-1,1)]
    for s in (-1,1): p.malha([(s*.01,1.13,.158),(s*.12,1.12,.14),(s*.13,1.21,.07),(s*.05,1.235,.075)],[(0,1,2,3) if s>0 else (3,2,1,0)],'g_boina')
    p.tubo([(.092*math.sin(a),1.24+.014*math.sin(3*a),-.008+.085*math.cos(a)) for a in [2*pi*i/14 for i in range(14)]],.04,'g_cachecol',8,True); p.cx(.09,.26,.03,'g_cachecol',.07,.98,.165,b=.01,rz=-6)
    braco(p,1,(.205,1.12,-.01),(.285,.9,-.01),(.14,.86,.2),'g_cachi',(.068,.062,.054),None,mao=(-.05,.01,.02)); braco(p,-1,(.205,1.12,-.01),(.285,.9,-.01),(.13,.88,.21),'g_cachi',(.068,.062,.054),None,mao=(-.05,.0,.02))
    with p.em(0,.87,.25): p.tubo([(0,-.02,0),(0,.02,.08)],[.028,.03],'ferro',10); p.torno([(.03,0),(.045,.03),(.045,.045),(.04,.045),(0,.04)],'latao',0,.018,.075,12,rx=76); p.torno([(0,0),(.038,.002)],'brilho',0,.029,.121,12,rx=76)
    pescoco(p,1.2,1.32,.045); cabeca(p,1.395,.98,incl=4)
    with p.em(0,1.395,0,rx=4): loft(p,[(-.07,.084,.045,-.06),(.0,.095,.075,-.034),(.05,.094,.08,-.03)],'g_ruivo',16,.9); loft(p,[(.045,.1,.112,-.006),(.075,.125,.135,-.008),(.11,.118,.128,-.014),(.14,.07,.08,-.02),(.15,.01,.01,-.02)],'g_boina',20,.95); p.ext([(.085*math.sin(-1.1+2.2*i/8),.03+.085*math.cos(-1.1+2.2*i/8)) for i in range(9)],.012,'g_boina',0,.052,.055,rx=78); p.bola(.012,'g_boina',0,.152,-.02,seg=6)
    p.fim()
def coronel():  # o fantasma da lenda: so capa, chapeu e bengala
    p=Peca('gente','coronel'); N=36; V=[]; pr=((.03,.43,.38),(.2,.40,.35),(.65,.35,.30),(1.05,.32,.245),(1.32,.30,.20),(1.45,.245,.165),(1.53,.15,.13),(1.66,.165,.145))
    for y,rx,rz in pr:
        k=max(0,(1.45-y)/1.4)
        for i in range(N): a=2*pi*i/N; o=1+.09*k*math.cos(8*a)+.045*k*math.sin(13*a); V.append((rx*o*math.sin(a),y+(.05*math.sin(3*a) if y<.1 else 0)+(.05*math.sin(3*a) if y<.1 else 0)*0,rz*o*math.cos(a)-.05*k))
    p.malha(V,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pr)-1) for i in range(N)],'g_preto',True)
    p.bola(.115,'fuligem',0,1.69,0,(1,1.15,1.05),14); p.torno([(.12,1.75),(.38,1.71),(.39,1.725),(.16,1.78),(.15,1.93),(.1,1.97),(0,1.95)],'g_preto',0,0,.03,20,rx=6)
    p.tubo([(.24,1.28,.08),(.34,1.04,.2),(.34,.92,.3)],[.075,.06,.045],'g_preto',8); p.tubo([(.34,.02,.36),(.34,.96,.31)],.016,'ferro',6); p.bola(.032,'latao',.34,.98,.31,seg=8); p.fim()
def gente():
    limpa('gente'); x=0
    for f in (rafael,clarice,otavio,vicente,marina,tonico,coronel): f()
