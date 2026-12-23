# PROTOTYPE - NOT FOR PRODUCTION
# Quartos, passagem, jardim e adega.
QDEF={'rafael':(10,'par_raf','marinho','marinho'),'marina':(14,'par_mar','mostarda','mostarda'),'clarice':(18,'par_cla','rosa','rosa'),'otavio':(22,'par_ota','oliva','oliva'),'vicente':(26,'par_vic','cinza','cinza')}
def quarto(q):
    cx,par,tec,cort=QDEF[q]; sl='q_'+q; limpa(sl); r=random.Random(cx)
    s=Sala(sl,cx-2,cx+2,19,24,3.0,par,'lamb_q','tabua',vaos={'N':[(cx-.5,cx+.5,0,2.2,'porta')],'S':[(cx+.45,cx+1.35,1.3,2.45,cort)]},dado=.95 if q!='vicente' else .17); s.fim()
    p=Peca(sl,'cama',cx+.9,22.9,180); cama(p,1.5,.65,2.0,tec,ferro=(q=='vicente'),mat='mad' if q!='clarice' else 'mad_clara'); p.fim()
    p=Peca(sl,'criado_mudo',cx-.1,23.6,180)
    if q=='rafael': aparador(p,.44,.72,.4,'mad_esc') if False else (mesa(p,.4,.55,.4,'mad',.026,'torneada',.14),gavetas(p,.28,.4,.1,.3,'mad_esc'))
    else: mesa(p,.4,.55,.4,'mad' if q!='vicente' else 'mad_velha',.024,'cabriole' if q in('clarice','marina') else 'reta',.14); gavetas(p,.28,.4,.1,.3,'mad_esc')
    if q!='vicente': 
        with p.em(0,.55,-.02): abajur(p,0,.36,'luz',r=.125)
    else: 
        with p.em(0,.55,0): p.cx(.13,.035,.18,'preto',b=.005,ry=10); p.torno([(.03,0),(.035,.09)],'vidro',.12,0,.08,10)
    p.fim()
    p=Peca(sl,'armario',cx-1.64,23.3,90); armario(p,1.1,2.0,.58,{'clarice':'mad_clara','vicente':'mad_velha'}.get(q,'mad_esc')); p.fim()
    p=Peca(sl,'mesa',cx-1.57,20.6,90); m='mad' if q!='vicente' else 'mad_velha'; mesa(p,.9,.74,.6,m,.028,'torneada' if q!='vicente' else 'reta',.12); gavetas(p,.7,.62,.09,.48,'mad_esc',2 if q!='vicente' else 1); p.fim()
    if q!='vicente': p=Peca(sl,'cadeira',cx-1.0,20.9,-90); cadeira(p,.42,.92,.42,'mad_esc' if q!='clarice' else 'mad_clara',tec); p.fim()
    p=Peca(sl,'tapete',cx+.0,21.0); tapete(p,1.7,1.3,tec if q!='vicente' else 'juta','ouro_velho','l5' if q!='clarice' else 'verde'); p.fim()
    p=Peca(sl,'pendente',cx,21.5)
    if q=='vicente': p.cil(.006,.006,.65,'preto',0,2.35,0,5); p.cil(.02,.022,.06,'latao',0,2.31,0,8); p.bola(.045,'brilho',0,2.27,0,seg=10)
    else: p.cil(.008,.008,.45,'latao',0,2.55,0,5); p.torno([(.17,2.28),(.18,2.32),(.12,2.46),(.04,2.56)],'luz',seg=14); p.torno([(.05,2.95),(.06,3.0)],'latao',seg=10)
    p.fim()
    if q=='rafael':
        p=Peca(sl,'lareira',11.75,20.9,-90); f='marmore'; [p.cx(.24,.86,.36,f,sx*.38,0,0,b=.015) for sx in (-1,1)]; p.cx(1.0,.18,.36,f,0,.8,0,b=.015); p.cx(1.12,.05,.44,f,0,.97,.01,b=.015); p.cx(.96,.04,.3,'pedra',0,0,.3)
        p.q((-.27,0,-.1),(.27,0,-.1),(.27,.8,-.1),(-.27,.8,-.1),'fuligem'); p.q((-.262,0,.16),(-.262,0,-.1),(-.262,.8,-.1),(-.262,.8,.16),'fuligem'); p.q((.262,0,-.1),(.262,0,.16),(.262,.8,.16),(.262,.8,-.1),'fuligem'); p.q((-.27,.004,.18),(.27,.004,.18),(.27,.004,-.1),(-.27,.004,-.1),'fuligem'); p.cx(.44,.1,.02,'ferro',0,.03,.14); p.cx(.6,.8,.03,'espelho',0,1.15,-.14,b=0); 
        with p.em(0,1.12,-.13): quadro(p,.66,.86,'espelho','latao')
        p.fim()
        p=Peca(sl,'radiador',11.81,19.5,-90); [p.cx(.055,.56,.12,'esmalte',-.25+.072*i,.05,0,b=.02) for i in range(8)]; p.cx(.58,.03,.05,'esmalte',0,.1,0); p.fim()
        p=Peca(sl,'porta_malas',8.45,19.5,90); [p.cx(.03,.46,.03,'mad',sx*.26,0,sz*.2) for sx in (-1,1) for sz in (-1,1)]; [p.cx(.56,.02,.05,'mad',0,.44,-.18+.09*i,b=.004) for i in range(5)]; p.cx(.52,.2,.36,'couro_marrom',0,.46,0,b=.025); [p.cx(.03,.206,.366,'l5',sx*.16,.457,0,b=.004) for sx in (-1,1)]; p.tubo([(-.07,.56,.18),(-.06,.6,.22),(.06,.6,.22),(.07,.56,.18)],.009,'l5',5); p.fim()
        p=Peca(sl,'quadro',8.065,21.75,90,1.5); quadro(p,.5,.4,'tela2'); p.fim()
    if q=='marina':
        p=Peca(sl,'bau',15.6,20.6,-90); p.cx(.9,.5,.5,'l3',0,.02,0,b=.012); [p.cx(.04,.52,.52,'latao',x,.01,0,b=.006) for x in (-.43,0,.43)]; p.cx(.12,.09,.02,'latao',0,.3,.25); [p.cx(.11,.08,.004,m,x,y,.253,b=.001,rz=a) for x,y,m,a in ((-.25,.12,'papel',8),(.22,.3,'rosa',-12),(.27,.1,'papel',5))]; p.fim()
        p=Peca(sl,'papeis',12.42,20.3,90,.74); p.cx(.21,.03,.29,'papel',-.32,0,.06,b=.002,ry=-6); [p.bola(.035+.008*(i%2),'papel',x,.03,z,(1,.8,1.1),7,ry=40*i) for i,(x,z) in enumerate(((.33,.14),(.37,.02)))]; p.fim()
        p=Peca(sl,'amassados',12.95,20.1); [p.bola(.045,'papel',x,.04,z,(1,.8,1.1),7,ry=40*i) for i,(x,z) in enumerate(((0,0),(.22,.12),(-.16,.2),(.1,-.24)))]; p.torno([(.11,0),(.14,.28),(.13,.28),(.1,.02),(0,.02)],'juta',-.35,0,-.55,12); p.fim()
        p=Peca(sl,'lencos',12.065,21.5,90,1.55); p.cx(.6,.06,.03,'mad'); [p.cx(.09,.62-.1*i,.03,m,-.2+.2*i,-.6+.1*i,.045,b=.012) for i,m in enumerate(('mostarda','vinho','azul'))]; p.fim()
        p=Peca(sl,'cartaz',15.935,21.6,-90,1.2); quadro(p,.6,.85,'tela1','mad_esc'); p.fim()
    if q=='clarice':
        p=Peca(sl,'penteadeira',19.62,20.6,-90); mesa(p,.9,.75,.42,'mad_clara',.024,'cabriole',.13); gavetas(p,.74,.63,.09,.32,'mad_clara',3)
        for sx,ang in ((0,0),(-1,28),(1,-28)):
            with p.em(sx*.3,.77,-.14+abs(sx)*.045,ry=ang): h=.62 if sx==0 else .46; w=.17 if sx==0 else .1; p.ext([(w*math.cos(2*pi*i/16),h/2+h/2*math.sin(2*pi*i/16)) for i in range(16)],.02,'mad_clara'); p.ext([((w-.022)*math.cos(2*pi*i/16),h/2+(h/2-.022)*math.sin(2*pi*i/16)) for i in range(16)],.026,'espelho')
        [p.torno([(.02,0),(.028,.03),(.012,.06),(.014,.08)],m,x,.75,z,8) for x,z,m in ((-.3,.08,'rosa'),(-.22,.12,'vidro'),(.3,.09,'l3'))]; p.cx(.12,.03,.07,'latao',.2,.75,.12,b=.006); p.fim()
        p=Peca(sl,'banquinho',18.98,20.6,-90); p.almofada(.42,.12,.36,'rosa',0,.38,0,k=.5); [perna(p,.4,sx*.15,sz*.12,'mad_clara',.02,'cabriole') for sx in (-1,1) for sz in (-1,1)]; p.fim()
        p=Peca(sl,'casa_coberta',19.45,21.55,-90)  # casa de bonecas coberta por lencol
        p.cx(.6,.06,.5,'mad_clara',0,.0,0); V=[];N=32; sg=lambda v,e:math.copysign(abs(v)**e,v)
        for j,(y,hx,hz) in enumerate(((.97,.2,.012),(.95,.23,.05),(.7,.28,.235),(.64,.295,.255),(.34,.305,.27),(.03,.36,.33))):
            for i in range(N): a=2*pi*(i+.5)/N; V.append((hx*sg(math.sin(a),.4)*(1+(.05*math.sin(5*a) if j==5 else .02*math.sin(7*a) if j==4 else 0)),y,hz*sg(math.cos(a),.4)*(1+(.06*math.cos(6*a) if j==5 else 0))))
        p.malha(V,[(j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N) for j in range(5) for i in range(N)]+[tuple(range(N))],'linho',True); p.cx(.09,.2,.09,'linho',.14,.8,0,b=.02); p.fim()
        p=Peca(sl,'chapeleiras',16.36,23.3,90,2.0); [p.torno([(r_,0),(r_,.16),(r_+.012,.16),(r_+.012,.2),(0,.205)],m,x,y,0,18) for r_,m,x,y in ((.19,'rosa',-.2,0),(.15,'verde',.25,0),(.15,'linho',-.2,.205))]; p.fim()
        p=Peca(sl,'quadro',16.065,21.75,90,1.5); quadro(p,.42,.55,'tela1','latao'); p.fim()
    if q=='otavio':
        p=Peca(sl,'lavatorio',23.62,20.6,-90); mesa(p,.8,.8,.42,'mad',.026,'torneada',.1); p.cx(.78,.02,.4,'marmore',0,.8,0,b=.004); p.torno([(.08,0),(.17,.08),(.2,.1),(.19,.105),(.09,.02),(0,.02)],'louca',.1,.82,.02,18); p.torno([(.05,0),(.09,.08),(.08,.18),(.05,.24),(.07,.28)],'louca',-.24,.82,-.04,14); p.cx(.3,.36,.02,'linho',.42,.4,.0,ry=90,b=.008); p.cx(.44,.6,.03,'espelho',0,1.15,-.17,b=0)
        with p.em(0,1.12,-.17): quadro(p,.5,.66,'espelho','mad')
        p.fim()
        p=Peca(sl,'biombo',23.3,21.75)
        for i,a in enumerate((28,-28,28)):
            with p.em(.0,0,0): 
                with p.em(-.36+.36*i+ .1,0,.0,ry=a): p.cx(.4,.05,.03,'mad_esc',0,.06,0); p.cx(.4,.05,.03,'mad_esc',0,1.6,0); [p.cx(.03,1.66,.03,'mad_esc',sx*.19,0,0) for sx in (-1,1)]; p.cx(.35,1.5,.012,'linho',0,.11,0,b=.003); p.cx(.35,.03,.02,'mad_esc',0,.85,0)
        p.fim()
        p=Peca(sl,'boticario',20.13,21.9,90,1.35); p.cx(.8,.03,.18,'mad'); p.cx(.8,.03,.18,'mad',0,.3,0); [p.cx(.03,.55,.18,'mad',sx*.4,0,0) for sx in (-1,1)]
        for j in range(2):
            for i in range(6): p.torno([(.035,0),(.036,.11),(.018,.14),(.022,.155),(.0,.17)],('l2','l4','louca','l5','garrafa','vidro')[(i+3*j)%6],-.31+.125*i,.03+.3*j,0,10); p.cx(.04,.04,.003,'papel',-.31+.125*i,.07+.3*j,.037,b=.001)
        p.fim()
        p=Peca(sl,'manta',22.6,22.4,180,.668); p.cx(.8,.03,.62,'linho',b=.012,ry=4); p.fim()
    if q=='vicente':
        p=Peca(sl,'bau',27.6,20.6,-90); p.cx(.9,.4,.48,'mad_velha',0,.02,0,b=.012); p.cx(.94,.07,.52,'mad_velha',0,.42,0,b=.02); [p.cx(.05,.41,.5,'ferro',x,.02,0,b=.006) for x in (-.3,.3)]; p.cx(.08,.09,.02,'ferro',0,.33,.25); p.fim()
        p=Peca(sl,'oratorio',27.94,21.6,-90,1.3); p.cx(.4,.03,.16,'mad',0,0,.04); p.cx(.36,.5,.02,'mad',0,.03,-.02); p.ext([(-.2,.53),(.2,.53),(0,.68)],.12,'mad',0,0,.03); [p.cx(.02,.5,.12,'mad',sx*.17,.03,.03) for sx in (-1,1)]; p.cx(.025,.28,.02,'mad_clara',0,.12,.03,b=.004); p.cx(.15,.025,.02,'mad_clara',0,.28,.03,b=.004); p.cil(.02,.018,.05,'linho',.1,.03,.06,8); p.fim()
        p=Peca(sl,'crucifixo',26.55 if False else 26.0,23.935,180,1.75); p.cx(.04,.34,.02,'mad_esc',.0,0,0,b=.004); p.cx(.2,.04,.02,'mad_esc',0,.2,0,b=.004); p.fim()
        p=Peca(sl,'fraque',24.075,21.9,90,.9); p.tubo([(0,1.0,.03),(0,.95,.05),(-.2,.86,.07)],.008,'mad',5); p.tubo([(0,.95,.05),(.2,.86,.07)],.008,'mad',5); p.ext([(-.17,.1),(-.05,.0),(.05,.0),(.17,.1),(.2,.6),(.23,.8),(.08,.9),(-.08,.9),(-.23,.8),(-.2,.6)],.09,'preto',0,0,.07); [p.cx(.075,.6,.075,'preto',sx*.235,.22,.07,b=.02,rz=sx*4) for sx in (-1,1)]; p.ext([(-.045,.9),(0,.5),(.045,.9)],.012,'linho',0,0,.12); p.fim()

def alcova():
    sl='alcova'; limpa(sl); p=Peca(sl,'casca'); f='pedra_ad'; x0,x1,z0,z1,h=-1.6,-.0,2.3,3.7,2.35
    p.q((x0,-1.8,z0),(x1,-1.8,z0),(x1,h,z0),(x0,h,z0),f); p.q((x1,-1.8,z1),(x0,-1.8,z1),(x0,h,z1),(x1,h,z1),f); p.q((x0,-1.8,z1),(x0,-1.8,z0),(x0,h,z0),(x0,h,z1),f); p.q((x0,h,z0),(x1,h,z0),(x1,h,z1),(x0,h,z1),f)
    p.cx(.42,.12,1.4,'pedra_ad',-.2,-.12,3.0,b=.01); [p.cx(.24,.2,1.38,'pedra_ad',-.5-.2*i,-.3-.25*i,3.0,b=.015) for i in range(6)]
    p.tubo([(-.35,.9,3.62),(-1.4,-.35,3.62)],.02,'ferro',6); [p.tubo([(-.4-.3*i,.84-.36*i,3.64),(-.4-.3*i,-.2-.33*i,3.64)],.01,'ferro',5) for i in range(4)]; p.fim()

def jardim():
    sl='jardim'; limpa(sl); r=random.Random(12)
    p=Peca(sl,'fachada'); W0,W1=-1,21; H=4.6; F='fachada'; jan=[(3.35,4.65,1.1,2.6),(14.0,15.2,1.1,2.6),(17.2,18.4,1.1,2.6)]
    cortes=sorted({W0,W1,9.4,10.6,*[v for j in jan for v in j[:2]]})
    for a,b in zip(cortes,cortes[1:]):
        m=(a+b)/2; fx=[(0,H)]
        for j in jan+[(9.4,10.6,0,2.2)]:
            if j[0]<m<j[1]: fx=[(0,j[2]),(j[3],H)]
        for u,v in fx:
            if v-u>.01: p.q((b,u,-.04),(a,u,-.04),(a,v,-.04),(b,v,-.04),F)
        if not 9.4<m<10.6: p.cx(b-a,.5,.08,'pedra',m,0,-.07,b=.015)
    for a,b,u,v in jan:
        p.q((b,u,-.0),(a,u,-.0),(a,v,-.0),(b,v,-.0),'janela_acesa' if a>5 else 'chuva'); 
        for x in (a,b): p.cx(.09,v-u+.16,.09,'mad_esc',x,u-.08,-.07)
        for y in (u-.1,v): p.cx(b-a+.26,.1,.13,'marmore',(a+b)/2,y,-.08)
        for i in (1,2): p.cx(.03,v-u,.03,'mad_esc',a+(b-a)*i/3,u,-.02,b=0); p.cx(b-a,.03,.03,'mad_esc',(a+b)/2,u+(v-u)*i/3,-.02,b=0)
        for sx,x in ((-1,a-.36),(1,b+.36)):
            p.cx(.56,v-u+.06,.04,'l2',x,u-.03,-.09); [p.cx(.46,.055,.02,'l2',x,u+.08+.115*i,-.12,b=.004,rx=24) for i in range(int((v-u-.1)/.115))]
    for x in (9.3,10.7): p.cx(.18,2.35,.12,'marmore',x,0,-.09,b=.015)
    p.cx(1.75,.22,.2,'marmore',10,2.3,-.12,b=.02); p.ext([(-.9,0),(.9,0),(0,.42)],.22,'marmore',10,2.52,-.12)
    p.cx(22,.14,.5,'mad_esc',10,H-.05,-.24,b=.02); [p.cx(.1,.16,.42,'mad_esc',-.8+.75*i,H-.2,-.24,b=.01) for i in range(30)]
    p.q((21.3,H+.05,-.62),(-1.3,H+.05,-.62),(-1.3,H+1.7,1.6),(21.3,H+1.7,1.6),'telha'); p.tubo([(-1.2,H+.02,-.62),(21.2,H+.02,-.62)],.06,'ferro',8); [p.tubo([(x,H,-.55),(x,H-.35,-.14),(x,.1,-.12)],.045,'ferro',8) for x in (-.6,8.5,20.6)]
    p.cx(1.9,.16,1.0,'laje',10,-.06,-.55,b=.02); p.fim()
    p=Peca(sl,'hera')
    for i in range(420):
        t=r.random(); x=12.2+ (r.random()-.5)*2.3*(1-t*.55)+.25*math.sin(5*t); y=t*3.9; q=.07+.06*r.random()
        with p.em(x,y,-.055-.05*r.random(),rx=r.random()*50-25,ry=180+r.random()*60-30,rz=r.random()*360): p.malha([(0,-q,0),(q*.8,0,.02),(0,q,0),(-q*.8,0,.02)],[(0,1,2,3)],r.choice(['sebe','planta','sebe']))
    p.fim()
    p=Peca(sl,'chao'); N,M=44,22; V=[]
    for j in range(M+1):
        for i in range(N+1): x=-1.5+23*i/N; z=-10.5+10.5*j/M; V.append((x,-.03+.035*math.sin(x*1.3+z*.7)*math.cos(z*1.1),z))
    p.malha(V,[(j*(N+1)+i,(j+1)*(N+1)+i,(j+1)*(N+1)+i+1,j*(N+1)+i+1) for j in range(M) for i in range(N)],'relva',True); p.fim()
    p=Peca(sl,'caminho'); 
    for x,z,w,d in [(10,-1.45,1.15,.75),(9.9,-2.3,1.0,.72),(9.4,-3.05,1.05,.7),(8.6,-3.6,.95,.75),(7.7,-4.0,1.0,.75),(6.8,-4.35,.95,.7),(5.95,-4.8,.9,.65),(5.35,-5.55,.75,.75),(5.0,-6.4,.75,.75),(4.75,-7.1,.7,.6),(10.8,-3.2,.95,.7),(11.7,-3.9,.95,.7),(12.6,-4.5,.95,.7),(13.5,-5.0,.9,.7),(14.2,-5.4,.8,.7)]:
        n=7; p.ext([(w/2*(.86+.2*r.random())*math.cos(2*pi*i/n),d/2*(.86+.2*r.random())*math.sin(2*pi*i/n)) for i in range(n)],.07,'laje',x,.02,z,rx=-90)
    p.fim()
    p=Peca(sl,'galpao',3,-7); W,D,H=2.6,2.2,2.0
    for sx in (-1,1): [p.cx(.03,H-.02*r.random(),D/9-.012,'mad_velha',sx*(W/2-.015),.06,-D/2+D/9*(i+.5),b=.006) for i in range(9)]
    for sz in (-1,1): [p.cx(W/11-.012,H-.02*r.random(),.03,'mad_velha',-W/2+W/11*(i+.5),.06,sz*(D/2-.015),b=.006) for i in range(11)]
    for sz in (-1,1): p.ext([(-W/2,2.0),(W/2,2.0),(0,2.75)],.04,'mad_velha',0,0,sz*(D/2-.03))
    for sx in (-1,1): p.q(*[(a,b,c) for a,b,c in ([(0,2.82,D/2+.2),(1.55,1.92,D/2+.2),(1.55,1.92,-D/2-.2),(0,2.82,-D/2-.2)] if sx>0 else [(0,2.82,-D/2-.2),(-1.55,1.92,-D/2-.2),(-1.55,1.92,D/2+.2),(0,2.82,D/2+.2)])],'telha'); p.cx(.06,.12,D+.4,'mad_esc',sx*1.55,1.84,0)
    p.cx(W+.08,.12,D+.08,'pedra',0,-.04,0); [p.cx(.09,2.05,.09,'mad_esc',sx*W/2,0,sz*D/2) for sx in (-1,1) for sz in (-1,1)]
    p.cx(.5,.42,.04,'mad_esc',0,1.25,D/2); p.q((-.2,1.3,D/2+.022),(.2,1.3,D/2+.022),(.2,1.62,D/2+.022),(-.2,1.62,D/2+.022),'chuva')
    with p.em(1.36,1.9,.9,ry=90): p.tubo([(0,.1,-.05),(0,.16,.08),(0,.08,.14)],.012,'ferro',6); p.torno([(.05,-.12),(.075,.05),(.02,.1)],'luz',0,0,.14,6,False)
    p.fim()
    p=Peca(sl,'estatua',15,-6); P_='marmore' ; Q='pedra'
    p.cx(1.15,.16,1.15,Q,0,-.02,0,b=.03); p.cx(.9,.8,.9,Q,0,.14,0,b=.03); p.cx(1.02,.1,1.02,Q,0,.92,0,b=.03); p.cx(.5,.24,.02,'latao',0,.46,.455,b=.004)
    N=30; V=[]; pr=((1.02,.44,.42),(1.25,.40,.37),(1.7,.35,.30),(2.1,.33,.24),(2.32,.32,.20),(2.43,.25,.17),(2.5,.16,.14),(2.62,.17,.15))
    for y,rx,rz in pr:
        k=max(0,(2.4-y)/1.4)
        for i in range(N): a=2*pi*i/N; o=1+.085*k*math.cos(8*a)+.04*k*math.sin(13*a); V.append((rx*o*math.sin(a),y+(.04*math.sin(3*a) if y<1.1 else 0),rz*o*math.cos(a)-.05*k))
    p.malha(V,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pr)-1) for i in range(N)],Q,True)
    p.bola(.115,'fuligem',0,2.64,.0,(1,1.15,1.05),14); p.torno([(.12,2.7),(.4,2.66),(.41,2.675),(.16,2.73),(.15,2.88),(.1,2.92),(0,2.9)],Q,0,0,.03,20,rx=6)
    p.tubo([(.24,2.25,.08),(.33,2.0,.2),(.33,1.86,.3)],[.075,.06,.045],Q,8); p.tubo([(.33,1.02,.36),(.33,1.9,.31)],.018,'ferro',6); p.bola(.035,'ferro',.33,1.92,.31,seg=8); p.fim()
    def cerca(nome,x0,x1,z0,z1,h=1.5):
        p=Peca(sl,nome); nx=max(1,round((x1-x0)/.35)); nz=max(1,round((z1-z0)/.35)); V=[]; F=[]; f=lambda a,b,c:.07*math.sin(a*3.1+b*2.3)+.06*math.sin(c*3.7+b*4.1+a)
        def painel(n,m,P):
            b=len(V); [V.append(P(i/n,j/m)) for j in range(m+1) for i in range(n+1)]; F.extend((b+j*(n+1)+i,b+j*(n+1)+i+1,b+(j+1)*(n+1)+i+1,b+(j+1)*(n+1)+i) for j in range(m) for i in range(n))
        X=lambda u:x0+(x1-x0)*u; Z=lambda u:z0+(z1-z0)*u; T=lambda x,z:h+.12*math.sin(x*1.1)+.1*math.sin(z*1.7+x*2.3)
        painel(nx,5,lambda u,v:(X(u),T(X(u),z1)*v,z1+f(X(u),v*h,z1)*(.4+v))); painel(nx,5,lambda u,v:(X(1-u),T(X(1-u),z0)*v,z0+f(X(1-u),v*h,z0)*(.4+v))); painel(nz,5,lambda u,v:(x1+f(x1,v*h,Z(1-u))*(.4+v),T(x1,Z(1-u))*v,Z(1-u))); painel(nz,5,lambda u,v:(x0+f(x0,v*h,Z(u))*(.4+v),T(x0,Z(u))*v,Z(u))); painel(nx,nz,lambda u,v:(X(u),T(X(u),Z(1-v))+.03,Z(1-v)))
        p.malha(V,F,'sebe',True)
        for i in range(int((x1-x0+z1-z0)*26)):
            u=r.random(); lado=r.random()<(x1-x0)/(x1-x0+z1-z0); x=X(u) if lado else r.choice([x0,x1]); z=r.choice([z0,z1]) if lado else Z(u); y=r.random()*h*1.05; q=.05+.05*r.random()
            with p.em(x+.05*r.random()*(1 if x>=x1 else -1),y,z+(.09 if z>=z1 else -.09),rx=r.random()*90,ry=r.random()*360): p.malha([(0,-q,0),(q*.7,0,0),(0,q,0),(-q*.7,0,0)],[(0,1,2,3),(3,2,1,0)],r.choice(['sebe','planta']))
        p.fim()
    cerca('sebe_norte',-1,21,-10,-9.6); cerca('sebe_oeste',-1,-.6,-9.6,-.3); cerca('sebe_leste',20.6,21,-9.6,-.3); cerca('sebe_centro',9.0,9.6,-8.2,-5.0,1.25) if False else None
    for i,x in enumerate((4.2,16)):
        p=Peca(sl,'hortensias%d'%i,x,-.72); p.cx(8.4 if i else 8.4,.16,.6,'pedra',0,-.02,0,b=.02); p.cx(8.2,.02,.5,'terra',0,.14,0,b=0)
        for k in range(17):
            xx=-3.95+.49*k+.1*r.random(); 
            if (i==0 and False): continue
            p.bola(.24+.05*r.random(),r.choice(['sebe','planta']),xx,.32,.0,(1.05,.95,.9),9,ry=40*k); [p.bola(.07+.02*r.random(),'flor' if r.random()<.75 else 'rosa',xx+.2*math.cos(1.9*j+k),.5+.09*math.sin(j*2),.15*math.sin(2.1*j+k),1,8) for j in range(4)]
        p.fim()
    for i,x in enumerate((8.95,11.05)): p=Peca(sl,'vaso%d'%i,x,-.75); vaso(p,.22,.42); p.bola(.25,'sebe',0,.62,0,(1,1,1),10); p.bola(.16,'planta',0,.88,0,1,9); p.fim()
    p=Peca(sl,'araucaria',18.6,-7.6); p.torno([(.32,0),(.24,.35),(.2,2),(.16,5),(.1,7.2)],'tronco',seg=10)
    for k in range(3):
        for i in range(9):
            with p.em(0,5.2+.75*k,0,ry=40*i+17*k): L=1.9-.35*k; p.tubo([(0,0,.1),(0,-.05,L*.6),(0,.28,L)],[.05,.035,.02],'tronco',5); p.bola(.3-.03*k,'sebe',0,.36,L,(1.2,.75,1.2),8)
    p.fim()
    p=Peca(sl,'banco',11.2,-9.0); [p.cx(.14,.4,.4,'pedra',sx*.5,0,0,b=.02) for sx in (-1,1)]; p.cx(1.4,.08,.45,'pedra',0,.4,0,b=.02); p.fim()
    p=Peca(sl,'poste',7.5,-1.2); p.torno([(.12,0),(.13,.06),(.07,.14),(.05,.3),(.035,.4),(.032,2.2),(.055,2.25),(.03,2.32),(.06,2.4)],'ferro',seg=10); p.torno([(.09,2.42),(.13,2.72)],'luz',seg=6,liso=False); p.torno([(.17,2.72),(.05,2.86),(.02,2.95),(0,3.0)],'ferro',seg=6,liso=False); p.fim()
    p=Peca(sl,'carrinho',5.1,-8.4,30); p.ext([(-.35,.3),(.25,.3),(.4,.58),(-.45,.58)],.5,'ferro'); p.torno([(.17,-.03),(.18,0),(.17,.03)],'preto',.52,.18,0,12,rx=90); [p.tubo([(.5,.18,sz*.05),(-.3,.38,sz*.24),(-.95,.5,sz*.26)],.02,'mad_velha',6) for sz in (-1,1)]; [p.tubo([(-.25,.32,sz*.18),(-.3,.0,sz*.2)],.016,'ferro',5) for sz in (-1,1)]; p.fim()

def adega():
    sl='adega'; limpa(sl); x0,x1,z0,z1=40.06,47.94,-7.94,-.06; f='pedra_ad'; p=Peca(sl,'casca')
    p.q((40,0,0),(48,0,0),(48,0,-8),(40,0,-8),'laje')
    n=16; hs=2.3; hc=3.4; arc=[(z0+(z1-z0)*(1-math.cos(pi*i/n))/2, hs+(hc-hs)*math.sin(pi*i/n)) for i in range(n+1)]
    for z,sg in ((z0,1),(z1,-1)): p.q(*( [(x0,0,z),(x1,0,z),(x1,hs,z),(x0,hs,z)][::sg] ),f)
    for x,sg in ((x0,1),(x1,-1)):
        P=[(x,0,z1),(x,0,z0)]+[(x,b,a) for a,b in arc]; p.malha(P,[tuple(range(len(P)))[::sg]],f)
    for (a,b),(c,d) in zip(arc,arc[1:]): p.malha([(x0,b,a),(x1,b,a),(x1,d,c),(x0,d,c)],[(0,1,2,3)],'tijolo',True)
    for x in (42,44,46):
        for (a,b),(c,d) in zip(arc,arc[1:]):
            q=lambda z,y:(z+(-4-z)*.07,y-.13); a2,b2=q(a,b); c2,d2=q(c,d); p.malha([(x-.16,b2,a2),(x+.16,b2,a2),(x+.16,d2,c2),(x-.16,d2,c2),(x-.16,b,a),(x-.16,d,c),(x+.16,b,a),(x+.16,d,c)],[(0,1,2,3),(4,0,3,5),(1,6,7,2)],'pedra')
        for z,sg in ((z0,1),(z1,-1)): p.cx(.36,2.32,.24,'pedra',x,0,z+sg*.1,b=.02); p.cx(.44,.12,.34,'pedra',x,2.2,z+sg*.13,b=.02); p.cx(.46,.2,.36,'pedra',x,0,z+sg*.13,b=.02)
    p.fim(); r=random.Random(9)
    for i,z in enumerate((-6.6,-4.0,-1.4)):
        p=Peca(sl,'adega_garrafas%d'%i,40.4,z,90)
        for sx in (-1.18,-.4,.4,1.18): [p.cx(.06,2.0,.06,'mad_velha',sx,0,sz*.2) for sz in (-1,1)]
        for j in range(6): [p.cx(2.42,.03,.05,'mad_velha',0,.12+.36*j,sz*.2,b=.005) for sz in (-1,1)]
        p.cx(2.46,.05,.5,'mad_velha',0,1.98,0)
        for j in range(5):
            for k in range(16):
                if r.random()<.22: continue
                p.torno([(0,0),(.038,.0),(.038,.19),(.015,.25),(.015,.3),(0,.3)],'garrafa',-1.1+.147*k,.19+.36*j,-.16,8,rx=90)
        p.fim()
    for i,z in enumerate((-6.8,-5.7,-4.6)):
        p=Peca(sl,'barril%d'%i,46.8,z,-90); p.torno([(.36,-.45),(.42,-.25),(.45,0),(.42,.25),(.36,.45)],'mad',0,.5,0,18,rx=90); [p.torno([(a,-.02),(a+.012,-.02),(a+.012,.03),(a,.03)],'ferro',0,.5,q,18,rx=90) for q,a in ((-.36,.39),(-.16,.432),(.16,.432),(.36,.39))]; p.torno([(0,0),(.33,.0),(.33,.01)],'mad_velha',0,.5,.44,18,rx=90); p.cil(.02,.018,.12,'latao',0,.28,.44,8,rx=90); [p.cx(.12,.16,.9,'mad_velha',sx*.32,0,0,b=.02) for sx in (-1,1)]; p.fim()
    def caixote(p,w,h,d,m='mad_velha'):
        p.cx(w-.04,h-.02,d-.04,'preto',0,.01,0,b=0); n=max(3,round(h/.16))
        for j in range(n):
            y=j*h/n+.006; [p.cx(w,h/n-.014,.02,m,0,y,sz*(d/2-.01),b=.004) for sz in (-1,1)]; [p.cx(.02,h/n-.014,d,m,sx*(w/2-.01),y,0,b=.004) for sx in (-1,1)]
        k=max(3,round(w/.15)); [p.cx(w/k-.01,.02,d,m,-w/2+w/k*(i+.5),h-.02,0,b=.004) for i in range(k)]; [p.cx(.05,h,.02,m,sx*(w/2-.03),0,sz*(d/2+.008),b=.004) for sx in (-1,1) for sz in (-1,1)]
    p=Peca(sl,'caixote_central',44,-4); caixote(p,.6,.8,.6); p.fim()
    p=Peca(sl,'caixotes',43,-7.55); 
    with p.em(-.3,0,0): caixote(p,.56,.5,.54)
    with p.em(.32,0,.02,ry=7): caixote(p,.54,.44,.5)
    with p.em(-.24,.5,0,ry=-9): caixote(p,.5,.4,.46)
    p.almofada(.5,.3,.4,'juta',.36,.43,0,k=.6); p.fim()
    p=Peca(sl,'barril_pe',45.2,-7.45); p.torno([(.27,0),(.33,.25),(.35,.47),(.33,.7),(.27,.95),(.25,.95),(.25,.9),(0,.9)],'mad',seg=18); [p.torno([(a,-.02),(a+.012,-.02),(a+.012,.03),(a,.03)],'ferro',0,y,0,18) for y,a in ((.1,.295),(.3,.337),(.65,.337),(.86,.295))]; p.fim()
    p=Peca(sl,'bancada',45,-.4,180); mesa(p,1.6,.85,.5,'mad_velha',.05,'reta',.12,.05); p.cx(1.4,.03,.4,'mad_velha',0,.2,0); [p.torno([(0,0),(.038,0),(.038,.19),(.015,.25),(.015,.3)],'garrafa',-.6+.12*i,.85,-.08,8) for i in range(5)]; p.torno([(.05,0),(.015,.12),(.09,.22),(.1,.22)],'cobre',.1,.85,0,12); p.cx(.3,.14,.2,'mad',.5,.85,-.04,b=.008); p.fim()
    p=Peca(sl,'caracol',41.5,-1.2); p.cil(.07,.07,3.4,'ferro',seg=12); 
    for i in range(14):
        with p.em(0,.06+.235*i,0,ry=math.degrees(i*.5)): p.ext([(.05,-.05),(.82,-.2),(.82,.2),(.05,.05)],.045,'ferro',0,0,0,rx=-90); p.cil(.012,.012,.9,'ferro',.76,.02,0,5)
    p.tubo([(.76*math.cos(-i*.25),.98+.1175*i,.76*math.sin(-i*.25)) for i in range(27)],.02,'ferro',6); p.fim()
    p=Peca(sl,'lanterna_teto',42.3,-1.5); p.cil(.006,.006,.55,'ferro',0,2.42,0,5); p.torno([(.08,2.12),(.085,2.36)],'luz',seg=6,liso=False); p.torno([(.1,2.36),(.03,2.45)],'ferro',seg=6,liso=False); p.torno([(.09,2.08),(.1,2.12)],'ferro',seg=6,liso=False); p.fim()
    p=Peca(sl,'sacos',47.45,-7.4); [p.almofada(.5,.42,.4,'juta',x,y,z,k=.6,ry=a) for x,y,z,a in ((-.1,0,0,10),(-.6,0,-.05,-20),(-.35,.36,-.05,30))]; p.fim()
TUDO=['biblioteca','vestibulo','jantar','escritorio','copa','corredor','alcova','jardim','adega']
def tudo():
    for k in TUDO: globals()[k]()
    for q in QDEF: quarto(q)
