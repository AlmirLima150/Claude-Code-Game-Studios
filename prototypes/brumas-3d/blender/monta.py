# PROTOTYPE - NOT FOR PRODUCTION
# Monta o cenario inteiro na cena "Brumas_Cenario". No Blender: exec(open(r"...\\scripts\\monta.py").read())
import bpy
P=__import__("os").path.expanduser(r"~\Documents\Brumas\scripts")
ns={}
for a in ("cenario_lib","cenario_1","cenario_2","cenario_3","cenario_luz"): exec(compile(open(P+"\\"+a+".py",encoding="utf-8").read(),a,"exec"),ns)
ns["tudo"]()
# so para fazer sombra no assado, nao vao para o jogo: a poltrona do corpo e um galho diante da janela do corredor
ns["limpa"]("sombras"); p=ns["Peca"]("sombras","poltrona_corpo",3.9,4.4,153); ns["poltrona"](p,.85,1.0,.8,"linho"); p.fim()
p=ns["Peca"]("sombras","galho",29.3,17.2); p.tubo([(0,1.6,1.4),(0,2.3,.4),(.1,2.6,-.5),(0,3.3,-1.3)],[.06,.045,.035,.015],"tronco"); p.tubo([(0,2.3,.4),(.1,3.1,.5),(0,3.7,.2)],[.035,.025,.01],"tronco"); p.tubo([(.1,2.6,-.5),(0,2.2,-1.1),(0,2.3,-1.6)],[.03,.02,.01],"tronco"); p.fim()
ns["luzes"](); ns["mundo"](ns["cena"]())
