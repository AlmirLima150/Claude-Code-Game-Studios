# PROTOTYPE - NOT FOR PRODUCTION
# Biblioteca e vestibulo. Precisa de cenario_lib no mesmo namespace.
def biblioteca():
    sl='biblioteca'; limpa(sl)
    s=Sala(sl,0,8,0,8,3.4,'par_bib','lamb_bib','taco',vaos={'W':[(2.3,3.7,0,2.2,'nu')],'N':[(3.35,4.65,1.1,2.6,'vinho')],'E':[(3.4,4.6,0,2.2,'porta')]}); s.vigas('z',[1.3,2.65,5.35,6.7]); s.vigas('x',[4],w=.2,h=.22); s.fim()
    # estante giratoria: fica numa colecao propria, com origem na dobradica
    limpa('estante_movel'); p=Peca('estante_movel','estante',.34,3.0,90); estante(p,2.9,2.6,.44,'mad_esc',7,5); p.fim()
    p=Peca(sl,'estante_oeste',.33,6.3,90); estante(p,2.4,2.6,.45,'mad_esc',11,5); p.fim()
    p=Peca(sl,'estante_norte',5.85,.3,0); estante(p,1.4,2.4,.36,'mad_esc',23,5); p.fim()
    p=Peca(sl,'armario_baixo',1.6,.32,0); aparador(p,1.4,.9,.4,'mad')
    # navio em miniatura
    p.cx(.5,.04,.14,'mad_esc',0,.9,0); casco=[(-.2,.05),(-.15,0),(.13,0),(.22,.07),(-.2,.06)]; p.ext([(-.15,0),(.13,0),(.23,.08),(-.2,.07)],.07,'mad_clara',0,.95,0)
    for x,h in ((-.09,.24),(.03,.3),(.13,.22)):
        p.cil(.005,.003,h,'mad_esc',x,1.0,0,5)
        for j in range(2): p.ext([(-.045+.008*j,0),(.045-.008*j,0),(.036-.008*j,h*.36),(-.036+.008*j,h*.36)],.006,'linho',x,1.04+j*h*.42,.012,ry=50)
    with p.em(-.5,.9,.02): p.cil(.09,.1,.02,'mad_esc',seg=12); p.bola(.1,'l2',0,.17,0,seg=14); p.tubo([(.13*math.cos(a),.17+.13*math.sin(a),0) for a in [pi*(i/8)-pi/2 for i in range(9)]],.006,'latao',5); p.cil(.012,.012,.06,'latao',0,.02,0,6)
    p.fim()
    p=Peca(sl,'mesinha',4.8,3.6); p.torno([(.0,.605),(.31,.605),(.32,.615),(.32,.632),(.31,.64),(0,.64)],'mad',seg=20); p.torno([(.045,.12),(.03,.18),(.055,.32),(.03,.42),(.04,.55),(.1,.605)],'mad_esc',seg=10)
    for i in range(3):
        with p.em(ry=120*i+30): p.tubo([(0,.2,.02),(0,.17,.1),(0,.06,.2),(0,.02,.26)],[.03,.026,.02,.024],'mad_esc',6)
    p.fim()
    p=Peca(sl,'escrivaninha',6.6,6.7,180); p.cx(1.5,.045,.75,'mad',0,.705,0); p.cx(1.36,.006,.6,'couro_verde',0,.747,0,b=.002)
    for sx in (-1,1):
        p.cx(.4,.66,.66,'mad',sx*.5,.05,0); p.cx(.43,.07,.69,'mad_esc',sx*.5,0,0)
        with p.em(sx*.5,0,-.33,ry=180):
            for j in range(3): gavetas(p,.38,.13+j*.19,.17,.0,'mad_esc')
    p.cx(.6,.12,.62,'mad',0,.585,0); p.cx(.62,.4,.02,'mad',0,.3,.26)
    p.fim()
    p=Peca(sl,'cadeira_escrivaninha',6.75,7.4,180); poltrona(p,.76,1.0,.72,'couro_verde'); p.fim()
    p=Peca(sl,'poltrona_leitura',7.2,.95,-45); poltrona(p,.8,1.02,.8,'couro_vinho'); p.fim()
    p=Peca(sl,'lareira',5.4,7.75,180); f='pedra'
    p.cx(.42,1.02,.5,f,-.69,0,0,b=.02); p.cx(.42,1.02,.5,f,.69,0,0,b=.02); p.cx(1.8,.24,.5,f,0,.96,0,b=.02)
    p.cx(1.5,2.12,.36,f,0,1.2,-.07,b=.03)
    p.q((-.48,0,.2),(.48,0,.2),(.48,.02,-.2),(-.48,.02,-.2),'fuligem'); p.q((-.48,0,-.12),(.48,0,-.12),(.48,.97,-.12),(-.48,.97,-.12),'fuligem')
    p.q((-.48,0,.25),(-.48,0,-.2),(-.48,.97,-.2),(-.48,.97,.25),'fuligem'); p.q((.48,0,-.2),(.48,0,.25),(.48,.97,.25),(.48,.97,-.2),'fuligem')
    p.cx(2.1,.1,.62,'mad_esc',0,1.22,.03,b=.02); p.cx(1.96,.07,.56,'mad_esc',0,1.155,.02,b=.02)
    for sx in (-.78,.78): p.cx(.14,.3,.1,'mad_esc',sx,.87,.27,b=.02)
    p.cx(1.9,.05,.45,f,0,0,.45,b=.015)
    for i in range(4): p.cil(.045,.04,.5-.06*i,'tronco',-.25+.03*i,.1+(i//2)*.07,.05+.07*(i%2),8,rz=-90,ry=8*(i-1.5))
    for sx in (-.3,.3): p.tubo([(sx,.03,-.05),(sx,.06,.16),(sx,.3,.19)],.012,'ferro',6); p.bola(.03,'latao',sx,.32,.19,seg=8)
    with p.em(-.7,1.32,.05): vaso(p,.07,.2,'l3')
    with p.em(.3,1.32,.06): p.cx(.22,.05,.12,'mad_esc'); p.cx(.16,.2,.1,'mad_esc',0,.05,0); p.torno([(.06,0),(.06,.01)],'papel',0,.16,.052,14,rx=90)
    p.fim()
    p=Peca(sl,'ferros',6.55,7.6); p.cil(.1,.1,.02,'ferro'); p.cil(.01,.01,.7,'ferro',seg=6)
    for i in range(3): p.cil(.007,.007,.62,'ferro',.07*math.cos(2.1*i),.04,.07*math.sin(2.1*i),5); p.bola(.018,'latao',.07*math.cos(2.1*i),.68,.07*math.sin(2.1*i),seg=6)
    p.fim()
    p=Peca(sl,'retrato',5.4,7.52,180,1.55); quadro(p,.8,.98,'retrato',d=.05); p.fim()
    p=Peca(sl,'marca_relogio',2.5,7.935,180,1.45); p.q((-.25,0,.006),(.25,0,.006),(.25,1.1,.006),(-.25,1.1,.006),'par_ves'); p.cil(.008,.008,.05,'ferro',0,1.0,0,6,rx=90); p.fim()
    p=Peca(sl,'tapete',4.4,4.6); tapete(p,4.6,3.4,'vinho','ouro_velho','l5'); p.fim()
    p=Peca(sl,'tapete_estante',1.25,3.0); tapete(p,1.3,1.8,'verde','ouro_velho','oliva',.01); p.fim()
    p=Peca(sl,'lustre',4,4); lustre(p,2.45,3.18,6,.45); p.fim()
    p=Peca(sl,'luminaria',6.05,6.85,180,.753); banqueiro(p,0); p.fim()
    p=Peca(sl,'objetos_mesa',6.6,6.7,180,.753); p.cil(.025,.03,.045,'preto',.45,0,-.2,8)
    for i,(m,a) in enumerate((('l1',4),('l3',-8),('l4',12))): p.cx(.17,.035,.23,m,.55,.036*i,.12,b=.004,ry=a)
    p.fim()
    p=Peca(sl,'quadros',7.935,2.0,-90,1.5); quadro(p,.6,.5,'tela2'); p.fim()
    p=Peca(sl,'quadro2',7.935,7.1,-90,1.5); quadro(p,.5,.66,'tela1'); p.fim()
    p=Peca(sl,'arandela',7.93,1.0,-90); arandela(p,1.9); p.fim()

def vestibulo():
    sl='vestibulo'; limpa(sl)
    s=Sala(sl,8,12,0,16,3.4,'par_ves','lamb_ves','ladrilho',vaos={'N':[(9.4,10.6,0,2.2,'porta')],'S':[(9.4,10.6,0,2.2,'porta')],'W':[(3.4,4.6,0,2.2,'porta'),(11.4,12.6,0,2.2,'porta')],'E':[(3.4,4.6,0,2.2,'porta'),(11.4,12.6,0,2.2,'porta')]})
    p=s.p
    for z in (5.0,10.9):  # arcos: pilastras + verga em arco abatido
        for x in (8.135,11.865): p.cx(.15,2.55,.24,'lamb_ves',x,0,z,b=.015); p.cx(.2,.1,.3,'lamb_ves',x,2.5,z,b=.02); p.cx(.19,.2,.28,'lamb_ves',x,0,z,b=.015)
        n=12; pol=[(-1.94,3.4),(-1.94,2.6)]+[(-1.8*math.cos(pi*i/n),2.6+.45*math.sin(pi*i/n)) for i in range(n+1)]+[(1.94,2.6),(1.94,3.4)]
        for i in range(n): a,b=pol[2+i],pol[3+i]; p.ext([(a[0],a[1]),(b[0],b[1]),(b[0],3.4),(a[0],3.4)],.2,'par_ves',10,0,z)
        p.tubo([(10+a[0],a[1],z+.1) for a in pol[2:-2]],.03,'lamb_ves',6); p.tubo([(10+a[0],a[1],z-.1) for a in pol[2:-2]],.03,'lamb_ves',6)
        for sx in (-1,1): p.cx(.14,.8,.2,'par_ves',10+sx*1.87,2.6,z,b=0)
    s.fim()
    # porta de entrada (sul->corredor e norte->jardim ja sao vaos); bandeira de vidro sobre a porta do jardim
    p=Peca(sl,'bandeira',10,.07,0,2.42); p.cx(1.3,.5,.04,'mad_esc',0,0,0); p.q((-.58,.06,.022),(.58,.06,.022),(.58,.44,.022),(-.58,.44,.022),'chuva')
    for i in range(1,5): p.cx(.03,.4,.02,'mad_esc',-.58+1.16*i/5,.05,.025,b=.004)
    p.fim()
    p=Peca(sl,'cabideiro',11.45,1.6); p.torno([(.2,0),(.22,.03),(.06,.08),(.03,.14),(.045,.3),(.025,.5),(.03,1.3),(.045,1.4),(.028,1.5),(.03,1.78),(.05,1.82),(0,1.9)],'mad_esc',seg=10)
    for i in range(4):
        with p.em(0,1.68,0,ry=90*i): p.tubo([(0,0,.02),(0,.02,.09),(0,.05,.15),(0,.1,.16)],.012,'latao',6)
        with p.em(0,0,0,ry=90*i+45): p.tubo([(0,.12,.04),(0,.06,.15),(0,.015,.24)],[.025,.02,.024],'mad_esc',6)
    p.fim()
    p=Peca(sl,'banco',8.35,14.0,90); mesa(p,1.4,.4,.4,'mad_esc',.03,'cabriole',.07); p.almofada(1.32,.09,.36,'vinho',0,.37,0,k=.25); p.fim()
    p=Peca(sl,'console_carta',11.7,6.2,-90); console(p,1.0,.8,.4,'mad'); p.fim()
    p=Peca(sl,'console_sul',11.7,9.8,-90); console(p,.9,.8,.36,'mad')
    with p.em(-.22,.8,0): vaso(p,.09,.26,'l3'); r=random.Random(3); folhas(p,.24,9,.26,.05,'planta',r,1.4,.5); [p.bola(.03,'flor',.09*math.cos(i*1.3),.46+.03*(i%3),.09*math.sin(i*1.3),seg=6) for i in range(7)]
    p.fim()
    p=Peca(sl,'espelho',11.935,8.0,-90,1.15); quadro(p,.7,1.05,'espelho',d=.05); p.torno([(0,0),(.12,.01),(.09,.04),(0,.05)],'latao',0,1.05,.02,10,rx=90); p.fim()
    p=Peca(sl,'balcao',8.37,6.0,90); p.cx(1.6,.95,.42,'lamb_ves',0,0,0); p.cx(1.72,.06,.54,'mad',0,.99,.0,b=.015); p.cx(1.66,.05,.47,'mad',0,.945,0); p.cx(1.64,.12,.45,'mad_esc',0,0,0)
    for i in range(3): p.cx(.42,.6,.025,'mad',-.51+.51*i,.22,.215,b=.02,sem='t')
    p.torno([(.05,0),(.055,.012),(.045,.02),(.04,.035),(.02,.05),(0,.055)],'latao',.35,1.05,.08,12); p.cil(.006,.006,.02,'latao',.35,1.1,.08,6)
    with p.em(-.15,1.05,.06,ry=6): p.cx(.4,.025,.28,'l1',b=.004); p.cx(.37,.012,.26,'linho',0,.025,0,b=.004); p.tubo([(.05,.05,-.06),(.12,.06,.06)],.004,'latao',5)
    p.fim()
    p=Peca(sl,'escaninho',8.075,6.0,90,1.5); p.cx(1.3,.86,.02,'mad_esc',0,0,.01)
    for j in range(5): p.cx(1.3,.025,.16,'mad',0,j*.21,.08,b=.004)
    for i in range(6): p.cx(.022,.86,.16,'mad',-.64+1.28*i/5,0,.08,b=.004)
    r=random.Random(5)
    for j in range(4):
        for i in range(5):
            p.cx(.05,.022,.004,'latao',-.512+.256*i,-.003+j*.21+.0,.162,b=.001)
    p.fim()
    for n,(x,z) in enumerate(((8.42,.42),(8.4,15.6),(11.6,15.6))):
        p=Peca(sl,'palmeira%d'%n,x,z); vaso(p,.19,.38,'l3' if n else 'barro'); r=random.Random(n+2); p.cil(.03,.02,.35,'tronco',0,.34,0,7); folhas(p,.62,13,.5,.085,'planta',r,1.5,1.1); p.fim()
    p=Peca(sl,'guarda_chuvas',11.7,.55); p.torno([(.1,0),(.11,.03),(.1,.06),(.12,.5),(.125,.52),(.11,.52),(.09,.08),(0,.08)],'latao',seg=12)
    for i,m in enumerate(('preto','l2','l5')):
        with p.em(.04*math.cos(2*i),.08,.04*math.sin(2*i),rx=8-6*i,rz=6*i-7): p.torno([(.008,0),(.03,.15),(.035,.5),(.012,.58)],m,seg=8); p.tubo([(0,.58,0),(0,.74,0),(.02,.78,0),(.05,.78,0),(.06,.74,0)],.01,'mad_clara',6)
    p.fim()
    p=Peca(sl,'passadeira',10,8); tapete(p,1.4,14,'vinho','ouro_velho','l5',.012); p.fim()
    p=Peca(sl,'lustre',10,8); lustre(p,2.4,3.4,8,.55); p.fim()
    for i,z in enumerate((2.2,13.8)):
        p=Peca(sl,'lanterna%d'%i,10,z); p.cil(.01,.01,.5,'ferro',0,2.9,0,6); p.torno([(.02,.42),(.13,.34),(.12,.32)],'ferro',0,2.48,0,6,False); p.torno([(.1,0),(.13,.32)],'luz',0,2.48,0,6,False); p.torno([(.03,-.05),(.11,0)],'ferro',0,2.48,0,6,False)
        for k in range(6): a=2*pi*k/6; p.tubo([(.102*math.sin(a),2.48,.102*math.cos(a)),(.133*math.sin(a),2.8,.133*math.cos(a))],.008,'ferro',4)
        p.fim()
    # retrato do Coronel e luz de quadro (a pista fica no jogo; aqui, so a moldura vizinha)
    for i,(x,z,ry,w,h,t) in enumerate(((8.065,2.2,90,.5,.66,'tela1'),(8.065,9.7,90,.7,.5,'tela2'),(11.935,2.3,-90,.6,.5,'tela2'),(11.935,14.0,-90,.55,.72,'tela1'),(8.065,13.9,90,.8,.55,'tela2'))):
        p=Peca(sl,'quadro%d'%i,x,z,ry,1.45); quadro(p,w,h,t,'latao' if i%2 else 'mad_esc'); p.fim()
    p=Peca(sl,'luz_quadro',8.065,8,90,2.3); p.tubo([(0,0,0),(0,.05,.12),(0,.02,.2)],.01,'latao',6); p.cil(.03,.03,.4,'latao',.2,.0,.2,10,rz=90); p.cx(.34,.01,.03,'brilho',0,-.028,.2,b=.002); p.fim()
    for i,(x,z,ry) in enumerate(((8.06,10.0,90),(11.94,5.4,-90),(11.94,10.5,-90),(8.06,1.2,90))): p=Peca(sl,'arandela%d'%i,x,z,ry); arandela(p,1.85); p.fim()
