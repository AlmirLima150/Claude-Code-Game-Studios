# PROTOTYPE - NOT FOR PRODUCTION
# Jantar, escritorio, copa e corredor.
def jantar():
    sl='jantar'; limpa(sl)
    s=Sala(sl,0,8,8,16,3.4,'par_jan','lamb_jan','taco',vaos={'E':[(11.4,12.6,0,2.2,'porta')],'W':[(11.2,12.8,1.1,2.6,'azul')]}); s.vigas('x',[1.4,2.8,4.2,5.6,7.0]); s.fim()
    p=Peca(sl,'mesa',4.2,11); mesa(p,3.8,.785,1.24,'mad',.06,'torneada',.09,.04,.12)
    # toalha: tampo exato em 0.80, saia ondulada
    N=64; V=[]; per=[]
    for i in range(N):
        t=i/N*2*(3.8+1.3); 
        if t<3.8: q=(-1.9+t,.65)
        elif t<5.1: q=(1.9,.65-(t-3.8))
        elif t<8.9: q=(1.9-(t-5.1),-.65)
        else: q=(-1.9,-.65+(t-8.9))
        per.append(q)
    for j,(y,k) in enumerate(((.8,.99),(.795,1.0),(.7,1.012),(.56,1.02))):
        for i,(a,b) in enumerate(per): o=1+(.012*math.sin(i*2.3) if j>1 else 0); V.append((a*k*o,y+(.02*math.sin(i*.9) if j==3 else 0),b*k*o*(1.02 if j>1 else 1)))
    F=[(j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N) for j in range(3) for i in range(N)]
    p.malha(V,F,'linho',True); p.malha([(a*.99,.8,b*.99) for a,b in per],[tuple(range(N))],'linho')
    for i in range(4):
        for sz in (-1,1):
            x=-1.4+.95*i; z=sz*.42
            p.torno([(0,.802),(.075,.802),(.115,.815),(.118,.819),(.075,.808),(0,.807)],'louca',x,0,z,16); 
            for k in (-1,1): p.cx(.012,.004,.15,'prata',x+k*.155,.802,z,b=.001)
            p.torno([(.03,.802),(.004,.81),(.004,.88),(.032,.91),(.038,.96),(.03,.985)],'vidro',x+.14*1,0,z-sz*.17,10)
    with p.em(0,.8,0): p.torno([(.09,0),(.1,.02),(.03,.05),(.02,.16),(.05,.2),(.18,.25),(.2,.27)],'prata',seg=14); [p.bola(.045,m,.09*math.cos(i*1.26),.3+.02*(i%2),.09*math.sin(i*1.26),seg=8) for i,m in enumerate(('l1','l2','l4','l1','planta2'))]
    p.fim()
    for i,x in enumerate((2.8,3.75,4.7,5.65)):
        for z,ry in ((10.15,0),(11.85,180)):
            dx,dz,dr=(0,0,0)
            if i==2 and z>11: dx,dz,dr=(.12,.42,24)
            p=Peca(sl,'cadeira_%d_%d'%(i,ry),x+dx,z+dz,ry+dr); cadeira(p,.46,1.05,.47,'mad_esc','vinho'); p.fim()
    p=Peca(sl,'cadeira_augusto',2.1,11,90); w=.58
    for sx in (-1,1):
        perna(p,.44,sx*.24,.22,'mad_esc',.035); p.torno([(.035,0),(.03,.5),(.045,.55),(.03,.62),(.03,1.2),(.05,1.24),(.03,1.3),(0,1.36)],'mad_esc',sx*.25,0,-.25,8); p.tubo([(sx*.25,.68,-.24),(sx*.27,.7,.05),(sx*.27,.67,.22),(sx*.27,.63,.25)],[.025,.028,.03,.035],'mad_esc',6); p.cil(.022,.022,.24,'mad_esc',sx*.26,.44,.2,7)
    p.cx(.56,.07,.52,'mad_esc',0,.4,0); p.almofada(.5,.1,.46,'vinho',0,.44,0,k=.4,seg=12); p.almofada(.42,.56,.09,'vinho',0,.6,-.23,k=.35,seg=12); p.ext([(-.25,1.1),(.25,1.1),(.25,1.2),(.12,1.24),(.06,1.36),(0,1.4),(-.06,1.36),(-.12,1.24),(-.25,1.2)],.05,'mad_esc',0,0,-.25); p.cx(.5,.06,.05,'mad_esc',0,.55,-.25); p.fim()
    p=Peca(sl,'mesa_cartas',2.0,14.6); p.torno([(0,.725),(.43,.725),(.45,.735),(.45,.755),(.44,.76),(0,.76)],'mad',seg=22); p.torno([(0,.761),(.37,.7615)],'couro_verde',seg=22); p.torno([(.06,.1),(.04,.2),(.07,.4),(.04,.5),(.12,.725)],'mad_esc',seg=10)
    for i in range(4):
        with p.em(ry=90*i+45): p.tubo([(0,.2,.03),(0,.15,.15),(0,.03,.3)],[.035,.028,.026],'mad_esc',6)
    p.fim()
    for i,(x,z,ry) in enumerate(((1.25,14.75,80),(2.35,15.25,205))): p=Peca(sl,'cadeira_cartas%d'%i,x,z,ry); cadeira(p,.44,.95,.45,'mad_esc','verde'); p.fim()
    p=Peca(sl,'cristaleira',7.7,14.5,-90); p.cx(1.9,.8,.48,'mad',0,.08,0); p.cx(1.96,.08,.5,'mad_esc',0,0,0); p.cx(1.96,.04,.52,'mad_esc',0,.86,0)
    p.cx(1.84,.02,.36,'preto',0,.9,-.05); p.q((-.9,.9,-.2),(.9,.9,-.2),(.9,1.84,-.2),(-.9,1.84,-.2),'lamb_jan')
    for x in (-.93,-.31,.31,.93): p.cx(.05,.94,.36,'mad',x,.9,-.05)
    for y in (.9,1.2,1.5): p.cx(1.84,.022,.33,'mad',0,y,-.05,b=.004)
    p.cx(2.0,.1,.46,'mad_esc',0,1.84,-.02); r=random.Random(4)
    for y in (.922,1.222,1.522):
        for i in range(9):
            x=-.78+i*.195
            if abs(abs(x)-.31)<.05: continue
            if r.random()<.5:
                with p.em(x,y,-.16,rx=72): p.torno([(0,0),(.05,0),(.085,.015),(.05,.008)],'louca',seg=12)
            else: p.torno([(.03,0),(.04,.01),(.05,.09),(.045,.09),(.0,.02)],r.choice(['louca','vidro','prata']),x,y,-.02,10)
    for i in range(3): p.cx(.56,.6,.02,'mad',-.61+.61*i,.16,.24,sem='t'); p.cx(.4,.44,.03,'mad',-.61+.61*i,.24,.245,b=.022,sem='t'); p.bola(.018,'latao',-.61+.61*i+.23,.5,.265,seg=6)
    p.fim()
    p=Peca(sl,'aparador',4.2,8.36,0); aparador(p,1.8,.95,.46,'mad')
    p.torno([(.1,0),(.12,.02),(.17,.12),(.16,.2),(.08,.26),(.03,.29),(.03,.32),(0,.33)],'prata',-.5,.95,0,14)
    for x in (.35,.75): p.torno([(.06,0),(.065,.015),(.02,.04),(.015,.2),(.035,.23),(.03,.24)],'latao',x,.95,0,10); p.cil(.014,.012,.2,'linho',x,1.19,0,8)
    p.fim()
    p=Peca(sl,'piano',5.2,15.57,180); p.cx(1.5,1.2,.34,'preto',0,0,-.13,b=.02); p.cx(1.56,.04,.42,'preto',0,1.2,-.1); p.cx(1.5,.1,.3,'preto',0,.62,.17,b=.02); p.cx(1.36,.02,.15,'louca',0,.72,.22,b=.004); p.cx(1.5,.2,.05,'preto',0,.72,.09); p.cx(1.5,.1,.3,'preto',0,0,.1)
    for i in range(24):
        if i%7 not in (2,6): p.cx(.018,.012,.09,'preto',-.64+i*.055,.74,.19,b=.002)
    for sx in (-1,1): p.cx(.07,.13,.3,'preto',sx*.715,.7,.17); p.torno([(.035,.1),(.025,.2),(.045,.4),(.03,.5),(.045,.62)],'preto',sx*.68,0,.27,8)
    p.cx(1.2,.36,.012,'mad_esc',0,.82,.042); p.cx(.42,.28,.02,'papel',.02,.88,.07,b=.002,rx=-12); 
    with p.em(-.5,1.24,-.1): vaso(p,.07,.22,'l3')
    with p.em(.45,1.24,-.1): p.cx(.16,.22,.02,'latao',rx=-10)
    p.fim()
    p=Peca(sl,'banqueta',5.2,14.85); p.torno([(0,.42),(.17,.42),(.18,.47),(.15,.5),(0,.505)],'couro_vinho',seg=14); p.torno([(.03,.1),(.045,.25),(.03,.42)],'mad_esc',seg=8); [p.tubo([(0,.16,0),(.16*math.cos(2.1*i),.02,.16*math.sin(2.1*i))],.018,'mad_esc',6) for i in range(3)]; p.fim()
    p=Peca(sl,'samambaia',.45,8.5); mesa(p,.36,.75,.36,'mad_esc',.02,'cabriole',.07)
    with p.em(0,.75,0): vaso(p,.15,.24,'l2'); r=random.Random(8); folhas(p,.22,20,.42,.06,'planta',r,1.0,1.3)
    p.fim()
    p=Peca(sl,'tapete',4.2,11); tapete(p,5.4,3.0,'azul','ouro_velho','marinho'); p.fim()
    p=Peca(sl,'lustre',4.2,11); lustre(p,1.95,3.22,6,.42); p.fim()
    for i,x in enumerate((2.4,6.0)): p=Peca(sl,'arandela%d'%i,x,8.06,0); arandela(p,1.9); p.fim()
    for i,(x,z,ry,w,h,t) in enumerate(((4.2,8.065,0,1.1,.75,'tela2'),(7.935,9.6,-90,.7,.9,'tela1'),(5.2,15.935,180,.9,.65,'tela2'),(.065,14.6,90,.6,.8,'tela1'))): p=Peca(sl,'quadro%d'%i,x,z,ry,1.55); quadro(p,w,h,t,'latao'); p.fim()

def escritorio():
    sl='escritorio'; limpa(sl)
    s=Sala(sl,12,20,0,8,3.4,'par_esc','lamb_esc','tabua',vaos={'W':[(3.4,4.6,0,2.2,'porta')],'E':[(1.9,3.1,1.15,2.55,'verde')]}); s.fim()
    p=Peca(sl,'mesa',16,2.6,180); p.cx(1.8,.05,.9,'mad',0,.71,0,b=.015); p.cx(1.6,.006,.7,'couro_verde',0,.757,0,b=.002)
    # pedestal da gaveta trancada (x 16.3-16.8 no jogo = lado local negativo) fica com o vao aberto
    p.cx(.46,.62,.8,'mad',.6,.05,0); p.cx(.5,.07,.84,'mad_esc',.6,0,0); p.cx(.5,.07,.84,'mad_esc',-.6,0,0); p.cx(.46,.41,.8,'mad',-.6,.05,0); p.cx(.03,.24,.8,'mad',-.835,.46,0); p.cx(.03,.24,.8,'mad',-.285,.46,0); p.cx(.55,.24,.03,'mad',-.56,.46,-.385) if False else None
    p.q((-.82,.46,.385),(-.3,.46,.385),(-.3,.7,.385),(-.82,.7,.385),'preto'); p.cx(.56,.24,.03,'mad',-.56,.46,.4)
    p.cx(1.7,.045,.8,'mad',0,.665,0)
    with p.em(.6,0,-.4,ry=180): [gavetas(p,.44,.12+j*.18,.16,.0,'mad_esc') for j in range(3)]
    with p.em(-.6,0,-.4,ry=180): [gavetas(p,.44,.12+j*.17,.15,.0,'mad_esc') for j in range(2)]
    p.cx(.72,.45,.03,'mad',0,.22,.34)
    for sx in (-1,1): p.cx(.36,.42,.02,'mad_esc',sx*.6,.15,.405,b=.015)
    with p.em(-.25,.76,-.28): p.cil(.025,.03,.04,'preto',seg=8); p.cx(.3,.015,.12,'mad_esc',.0,0,.0)
    p.fim()
    p=Peca(sl,'luminaria',15.25,2.4,180,.763); banqueiro(p,0); p.fim()
    p=Peca(sl,'cadeira',16,1.8,0); p.torno([(.03,.12),(.03,.42)],'ferro',seg=8); [p.tubo([(0,.16,0),(.28*math.cos(1.2566*i),.05,.28*math.sin(1.2566*i))],[.03,.022],'mad_esc',6) for i in range(5)]
    p.almofada(.56,.14,.54,'couro_marrom',0,.4,0,k=.35); p.almofada(.56,.62,.13,'couro_marrom',0,.5,-.26,rx=-8,k=.35)
    for sx in (-1,1): p.tubo([(sx*.29,.44,.12),(sx*.31,.64,.18),(sx*.31,.67,-.05),(sx*.28,.68,-.25)],.024,'mad_esc',6)
    p.fim()
    p=Peca(sl,'visitante',14.35,2.3,90); poltrona(p,.64,.95,.62,'couro_marrom',capitone=False); p.fim()
    p=Peca(sl,'mesa_telefone',19.4,5.2,-90); mesa(p,.6,.8,.56,'mad',.03,'torneada',.12); gavetas(p,.4,.66,.09,.44,'mad_esc'); p.fim()
    p=Peca(sl,'cofre',13.2,.5); f='ferro'
    p.cx(.7,.08,.6,f,0,.0,0); p.cx(.7,.07,.6,f,0,.78,0,b=.02); p.cx(.07,.72,.6,f,-.315,.07,0); p.cx(.07,.72,.6,f,.315,.07,0); p.q((-.29,.07,-.2),(.29,.07,-.2),(.29,.79,-.2),(-.29,.79,-.2),'preto'); p.cx(.58,.02,.42,'preto',0,.42,-.02,b=.004)
    for i in range(4): p.cx(.2,.022,.15,('papel','l4','papel','l6')[i],-.1+.02*i,.082+.022*i,0,b=.003,ry=9*i-12)
    with p.em(-.35,.07,.3,ry=-108): p.cx(.68,.72,.07,f,.34,0,.0,b=.015); p.torno([(0,0),(.055,.0),(.05,.03),(0,.035)],'latao',.36,.42,.035,14,rx=90); p.tubo([(.52,.3,.05),(.52,.42,.07),(.52,.5,.05)],.012,'latao',6); [p.cil(.016,.016,.05,'prata',.68,.16+.18*i,0,8,rz=-90) for i in range(3)]
    p.fim()
    p=Peca(sl,'estante',17.8,.32,0); estante(p,2.6,2.4,.4,'mad',31,5); p.fim()
    p=Peca(sl,'arquivos',12.37,6.6,90)
    for i in range(3):
        x=-.6+.6*i; p.cx(.58,1.32,.48,'oliva' if False else 'l2',x,.03,0,b=.012)
        for j in range(4): p.cx(.52,.29,.015,'l2',x,.06+.315*j,.245,b=.007,sem='t'); p.cx(.12,.035,.012,'latao',x,.24+.315*j,.257,b=.004); p.cx(.12,.02,.03,'latao',x,.17+.315*j,.262,b=.006)
    for i,(x,m) in enumerate(((-.6,'l4'),(-.52,'l1'),(.5,'l6'))): p.cx(.3,.07,.23,m,x,1.35+(.07*i if i<2 else 0),0,b=.005,ry=5*i-4)
    with p.em(.05,1.35,0): vaso(p,.09,.14); folhas(p,.12,9,.2,.045,'planta',random.Random(3),1.3,1.2)
    p.fim()
    p=Peca(sl,'sofa',15.6,7.43,180); [perna(p,.12,sx*.85,sz*.32,'mad_esc',.03) for sx in (-1,1) for sz in (-1,1)]
    p.almofada(1.84,.26,.8,'couro_marrom',0,.1,0,k=.2); p.almofada(1.84,.55,.24,'couro_marrom',0,.3,-.3,rx=-7,k=.28)
    for sx in (-1,1): p.almofada(.73,.17,.6,'couro_marrom',sx*.37,.31,.08,k=.3); p.almofada(.2,.42,.78,'couro_marrom',sx*.83,.2,.01,k=.3)
    p.almofada(.4,.36,.14,'mostarda',-.55,.44,-.12,rx=-20,rz=8,k=.55,seg=12); p.fim()
    p=Peca(sl,'mesa_abajur',16.95,7.5); p.torno([(0,.57),(.2,.57),(.2,.6),(0,.6)],'mad',seg=16); p.torno([(.12,0),(.13,.02),(.03,.06),(.025,.3),(.04,.45),(.1,.57)],'mad_esc',seg=10); abajur(p,.6,.42,'luz_verde'); p.fim()
    p=Peca(sl,'mapa',15.6,7.935,180,1.4); quadro(p,1.4,.9,'mapa','mad_esc'); p.fim()
    p=Peca(sl,'tapete',16,3.2); tapete(p,4.2,3.0,'verde','ouro_velho','oliva'); p.fim()
    p=Peca(sl,'globo',19.4,.6); p.torno([(.03,.1),(.03,.5)],'mad_esc',seg=8); [p.tubo([(0,.2,0),(.22*math.cos(2.1*i),.02,.22*math.sin(2.1*i))],.02,'mad_esc',6) for i in range(3)]; p.bola(.24,'l3',0,.82,0,seg=18); p.torno([(.27,.8),(.3,.8),(.3,.83),(.27,.83)],'mad',seg=20); p.tubo([(.02,.5,0),(.27,.6,0),(.28,.82,0)],.014,'latao',6); p.fim()
    p=Peca(sl,'lustre',16,4); lustre(p,2.6,3.4,5,.38); p.fim()
    for i,(x,z,ry,w,h,t) in enumerate(((19.935,6.8,-90,.6,.8,'tela1'),(14.9,.065,0,.55,.7,'tela2'),(12.065,2.2,90,.5,.4,'tela1'))): p=Peca(sl,'quadro%d'%i,x,z,ry,1.5); quadro(p,w,h,t,'mad_esc'); p.fim()

def copa():
    sl='copa'; limpa(sl)
    s=Sala(sl,12,20,8,16,3.4,'azulejo','azulejo','ladrilho_copa',vaos={'W':[(11.4,12.6,0,2.2,'porta')],'E':[(12.9,14.1,1.25,2.45,'sem')]},dado=0,par2='reboco',h2=1.5,moldura=False)
    for k,a,b in (('N',12.06,19.94),('S',12.06,19.94),('W',8.06,11.28),('W',12.72,15.94),('E',8.06,15.94)): s.barra(k,a,b,0,.12,.02,'verde')
    s.vigas('x',[14,16,18],'mad_velha',.18,.2); s.fim()
    p=Peca(sl,'mesa',16,11.4); p.cx(2.4,.07,1.1,'mad_clara',0,.83,0,b=.015); p.cx(2.2,.14,.9,'mad',0,.69,0); [p.cx(.1,.7,.1,'mad',sx*1.06,0,sz*.41,b=.012) for sx in (-1,1) for sz in (-1,1)]; p.cx(2.1,.04,.12,'mad',0,.18,-.4)
    gavetas(p,2.0,.7,.12,.9,'mad_clara',3)
    with p.em(-.85,.9,-.2): p.torno([(.08,0),(.16,.08),(.17,.12),(.155,.12),(.08,.02),(0,.02)],'louca',seg=16)
    with p.em(.9,.9,-.25): p.cx(.36,.025,.24,'mad_velha',ry=12); p.torno([(0,0),(.09,.01),(.1,.05),(.07,.09),(0,.1)],'mad_clara',0,.025,0,12); p.cx(.24,.006,.03,'prata',.1,.026,.15,b=.002,ry=20)
    with p.em(.35,.9,-.35): [p.cil(.045,.05,.13-.02*i,('louca','l3','louca')[i],-.12*i,0,0,12) for i in range(3)]
    p.fim()
    p=Peca(sl,'pia',19.6,13.5,-90); p.cx(3.0,.06,.7,'marmore',0,.84,0,b=.012); p.cx(2.94,.74,.62,'esmalte',0,.1,-.01); p.cx(2.9,.1,.54,'preto',0,0,-.02)
    for i in range(5):
        if i==2: continue
        x=-1.16+.58*i; p.cx(.52,.6,.02,'esmalte',x,.16,.31,sem='t'); p.cx(.36,.44,.02,'verde',x,.24,.318,b=.012,sem='t'); p.bola(.016,'latao',x+.2,.5,.335,seg=6)
    p.cx(.62,.24,.62,'louca',0,.66,.03,b=.03); p.cx(.52,.012,.5,'cinza',0,.895,.02,b=.003); 
    p.tubo([(0,.9,-.28),(0,1.12,-.28),(0,1.18,-.2),(0,1.14,-.1),(0,1.1,-.09)],.014,'latao',8); [p.torno([(.03,0),(.02,.04),(.03,.05)],'latao',sx*.12,.9,-.28,8) for sx in (-1,1)]
    for i in range(5): 
        with p.em(.7+.055*i,.98,-.02,rz=-8): p.torno([(0,0),(.05,0),(.09,.012),(.0,.006)],'louca',seg=14,rz=-90)
    p.cx(.42,.06,.3,'mad_clara',.8,.9,-.02,b=.006)
    with p.em(-1.0,.9,-.1): p.torno([(.07,0),(.09,.05),(.09,.12),(.05,.17),(.06,.2)],'cobre',seg=12); p.torno([(.05,0),(.05,.16),(.03,.2),(.02,.26)],'garrafa' if False else 'l2',.28,0,0,10)
    p.fim()
    p=Peca(sl,'fogao',19.6,15.4,-90); f='ferro'; p.cx(.96,.72,.6,f,0,.12,0,b=.02); p.cx(1.04,.05,.68,'preto',0,.84,0,b=.012); [perna(p,.13,sx*.42,sz*.24,f,.03) for sx in (-1,1) for sz in (-1,1)]
    p.cx(.36,.26,.02,'preto',-.24,.42,.3); p.cx(.42,.4,.02,'preto',.24,.28,.3); p.cx(.28,.02,.03,'latao',-.24,.62,.33); p.cx(.34,.02,.03,'latao',.24,.62,.33); [p.torno([(0,.0),(.12,.0),(.12,.008),(0,.01)],f,sx*.24,.89,-.02,14) for sx in (-1,1)]
    p.cil(.09,.09,.75,f,.2,.89,-.18,12); p.ext([(-.5,1.75),(.5,1.75),(.5,1.85),(.22,2.35),(-.22,2.35),(-.5,1.85)],.62,'cobre',0,0,0); p.cx(1.06,.07,.68,'latao',0,1.7,0,b=.01); p.cx(.44,1.1,.4,'reboco',0,2.3,-.05,b=0)
    with p.em(-.24,.9,-.02): p.torno([(.1,0),(.13,.03),(.12,.14),(.05,.19),(.02,.21),(0,.215)],'cobre',seg=14); p.tubo([(.1,.08,0),(.2,.14,0),(.23,.18,0)],[.02,.014,.012],'cobre',6); p.tubo([(-.08,.17,0),(-.05,.28,0),(.05,.28,0),(.08,.17,0)],.008,'ferro',5)
    p.fim()
    p=Peca(sl,'prateleira',18.95,8.25,0); p.cx(1.8,.04,.3,'mad',0,1.68,0); [p.cx(.03,.2,.22,'mad',sx*.75,1.48,-.03) for sx in (-1,1)]; p.tubo([(-.85,1.45,.05),(.85,1.45,.05)],.01,'latao',6)
    for i,r_ in enumerate((.13,.11,.095,.08)):
        x=-.6+.4*i
        with p.em(x,1.28-r_*.4,.05): p.torno([(0,0),(r_,0),(r_*1.05,.06),(r_*.98,.06),(r_*.9,.01),(0,.01)],'cobre',0,0,.0,16,rx=90); p.tubo([(0,r_,.03),(0,r_+.16,.03)],.009,'ferro',5)
    for i in range(6): p.torno([(.05,0),(.055,.01),(.055,.13-.01*i),(.045,.14-.01*i),(.05,.16-.01*i),(0,.17-.01*i)],('l3','louca','l3','l1','louca','l4')[i],-.7+.27*i,1.72,0,12)
    p.fim()
    p=Peca(sl,'geladeira',12.5,8.5,0); p.almofada(.7,1.5,.62,'esmalte',0,.08,0,k=.12,seg=20); p.cx(.62,.1,.54,'preto',0,0,0); p.cx(.6,.94,.03,'esmalte',0,.18,.3,b=.02); p.cx(.6,.34,.03,'esmalte',0,1.16,.3,b=.02); p.cx(.03,.2,.05,'prata',.24,.86,.32,b=.01); p.cx(.03,.12,.05,'prata',.24,1.2,.32,b=.01); p.fim()
    p=Peca(sl,'guarda_louca',15.2,8.36,0); aparador(p,1.8,.9,.48,'mad_clara'); p.cx(.04,1.05,.26,'mad_clara',-.86,.9,-.08); p.cx(.04,1.05,.26,'mad_clara',.86,.9,-.08); p.cx(1.88,.07,.34,'mad_clara',0,1.93,-.07); p.cx(1.7,1.03,.02,'verde',0,.9,-.2)
    for y in (1.22,1.56):
        p.cx(1.7,.025,.24,'mad_clara',0,y,-.08,b=.004)
    for y in (.9,1.245,1.585):
        for i in range(8):
            x=-.72+.205*i
            if (i+int(y*10))%3: 
                with p.em(x,y+.0,-.16,rx=76): p.torno([(0,0),(.055,0),(.095,.014),(.055,.007)],('louca','louca','l3')[i%3],0,0,-.1,14)
            else: p.torno([(.03,0),(.045,.02),(.045,.08),(.04,.08),(0,.02)],'louca',x,y,-.02,10)
    p.fim()
    p=Peca(sl,'mesa_criados',15,15.5); mesa(p,.9,.75,.7,'mad_clara',.032,'reta',.09); p.torno([(.04,0),(.045,.02),(.03,.09),(.036,.1)],'louca',.15,.75,0,10); p.cx(.24,.01,.18,'papel',-.18,.75,0,b=.002,ry=14); p.fim()
    p=Peca(sl,'banco_criados',15,14.85); p.torno([(0,.44),(.17,.44),(.175,.46),(.165,.475),(0,.48)],'mad_clara',seg=14); [p.tubo([(.1*math.cos(1.57*i+.8),.44,.1*math.sin(1.57*i+.8)),(.16*math.cos(1.57*i+.8),0,.16*math.sin(1.57*i+.8))],.017,'mad',6) for i in range(4)]; p.fim()
    p=Peca(sl,'caixa_lenha',17.9,15.6); p.cx(.8,.06,.5,'mad_velha'); [p.cx(.8,.4,.03,'mad_velha',0,.05,sz*.235) for sz in (-1,1)]; [p.cx(.03,.44,.5,'mad_velha',sx*.385,.05,0) for sx in (-1,1)]
    r=random.Random(2); [p.cil(.05+.015*r.random(),.05,.66,'tronco',-.33,.14+.09*(i//4),-.15+.1*(i%4)+.03*(i//4),7,rz=-90) for i in range(11)]; p.fim()
    p=Peca(sl,'varal',13.4,8.12,0,1.3); p.cx(.5,.05,.05,'mad'); [p.cx(.2,.42,.02,m,x,-.38,.05,b=.008) for x,m in ((-.12,'linho'),(.13,'azul'))]; p.fim()
    p=Peca(sl,'pendente',16,12); p.cil(.008,.008,1.05,'ferro',0,2.32,0,5); p.torno([(.27,2.02),(.26,2.05),(.1,2.2),(.04,2.26),(.03,2.33)],'verde',seg=18); p.torno([(.255,2.035),(.095,2.185)],'brilho',seg=18); p.bola(.05,'brilho',0,2.09,0,seg=8); p.fim()
    p=Peca(sl,'arandela',12.06,14.6,90); arandela(p,2.0); p.fim()

def corredor():
    sl='corredor'; limpa(sl); QX=(10,14,18,22,26)
    s=Sala(sl,8,28,16,19,2.7,'par_cor','lamb_cor','tabua',vaos={'N':[(9.4,10.6,0,2.2,'porta'),(23.5,24.5,1.1,2.35,'vinho')],'S':[(c-.5,c+.5,0,2.2,'porta') for c in QX],'E':[(17.0,18.0,1.1,2.4,'vinho')]}); s.fim()
    for i,c in enumerate(QX):
        p=Peca(sl,'numero%d'%(i+1),c,18.93,180,2.36); p.cx(.16,.12,.012,'latao',0,0,.03,b=.01); n=i+1
        seg={1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd'}[n]; S={'a':(0,.085,.04,.01),'g':(0,.055,.04,.01),'d':(0,.025,.04,.01),'b':(.017,.06,.01,.03),'c':(.017,.028,.01,.03),'f':(-.017,.06,.01,.03),'e':(-.017,.028,.01,.03)}
        for k in seg: a,b,w,h=S[k]; p.cx(w,h,.006,'preto',a,b,.044,b=.001)
        p.fim()
    p=Peca(sl,'console',12,16.28,0); console(p,.8,.78,.32,'mad'); p.fim()
    p=Peca(sl,'rouparia',8.4,17.9,90); armario(p,1.2,2.0,.54,'mad_esc'); p.fim()
    p=Peca(sl,'arca',24,16.34,0); p.cx(1.1,.36,.38,'mad',0,.03,0); p.ext([(.21*math.cos(pi*i/8),.13*math.sin(pi*i/8)) for i in range(9)],1.12,'mad',0,.39,0,ry=90); [p.cx(.05,.38,.41,'ferro',x,.025,0) for x in (-.4,.4)]; p.cx(.09,.1,.02,'latao',0,.32,.2); p.fim()
    p=Peca(sl,'passadeira',18,17.5); tapete(p,18.6,1.5,'azul','ouro_velho','marinho'); p.fim()
    p=Peca(sl,'plafon',18,17.5); p.torno([(0,2.42),(.12,2.44),(.2,2.52),(.23,2.62)],'luz',seg=18); p.torno([(.25,2.6),(.26,2.64),(.2,2.7)],'latao',seg=18); p.bola(.025,'latao',0,2.41,0,seg=8); p.fim()
    for i,x in enumerate((12,16,20,24)): p=Peca(sl,'arandela%d'%i,x,18.94,180); arandela(p,1.9); p.fim()
    for i,(x,w,h,t) in enumerate(((14.7,.6,.46,'tela2'),(17.0,.45,.6,'tela1'),(19.0,.45,.6,'tela1'),(21.5,.7,.5,'tela2'),(26.2,.5,.62,'tela1'))): p=Peca(sl,'quadro%d'%i,x,16.065,0,1.4); quadro(p,w,h,t,'mad_esc'); p.fim()
