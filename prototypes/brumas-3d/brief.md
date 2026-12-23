<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Game Brief: Brumas com Máscara 3D

## In your words
"a primeira ideia de jogo já esta na conversa: jogo de misterio policial. Agora eu gostaria de fazer algo mais imersivo, tipo conseguir andar e realmente investigar e tals"

Base: `prototypes/brumas-com-mascara/` (a versão point-and-click com cenas do Blender). O caso, as pistas, os depoimentos e a solução são os mesmos: este protótipo lê o mesmo arquivo de caso (`cases/pousada-das-brumas.js`).

**Pitch:** Você anda de verdade pela Pousada das Brumas em primeira pessoa, com um lampião na mão, examina cada objeto, conversa com os suspeitos onde eles estão e monta a verdade até desmascarar o "fantasma".

**Genre:** detective, primeira pessoa (walking investigation + dedução em lacunas)

**Controls:** WASD para andar, mouse ou setas para olhar, Shift para correr, E ou clique para examinar, falar e juntar pistas; C caderno, Tab o caso, P planta, H dica, O opções, X fecha avisos, G guarda a pista da mão, M som, Esc solta o mouse. Setas e Enter escolhem botões: dá para jogar só com o teclado.

**Question:** andar pela casa e investigar em primeira pessoa deixa o mistério mais imersivo do que clicar em cenas paradas?

## Look
"Noir da Serra" em 3D: lampião quente contra sombra azul-chuva, papel de parede diferente em cada cômodo, relâmpagos pelas janelas, chuva caindo no jardim. Âmbar só no que se pode examinar (um brilho que some quando a pista já foi anotada). Suspeitos como figuras de silhueta própria (ombros quadrados de Rafael, vestido em sino de Clarice, Otávio oval de óculos, Vicente curvado de casaca, Marina de coque e cachecol). Tudo o que se vê foi modelado no Blender: a casa inteira com jardim e adega (314 peças, `blender/cenario_*.py`), as pessoas sem feições no rosto (`blender/gente.py`) e o corpo na poltrona (`assets/models.js`). A luz de cada cômodo é calculada no Blender duas vezes, com as lâmpadas acesas e com as velas (`blender/assa.py`), e o que se mexe recebe essa mesma luz por uma grade de sondas (`casa.js`). A imagem final tem halo, cor puxada para azul nas sombras e âmbar nas luzes, vinheta e grão (`tela.js`).

Telas (`telas.css`): escuro com um fio colorido por personagem nas falas; papel antigo no caderno, na planta e na solução, com retratos dos suspeitos; a abertura é a fachada na chuva com a estátua do Coronel na frente. Letras: Abril Fatface nos títulos, Spectral no texto.

## A casa
Biblioteca (início, com o corpo) · Vestíbulo · Sala de jantar · Escritório · Copa · Ala dos quartos (5 quartos) · Jardim na chuva · Adega embaixo da casa · Passagem secreta atrás da estante.

## Decisões do Almir (2026-12-20, depois da conversa com roteiro e arte)
- Tom: tensão, com sustos de relance (1b)
- Final: cena de acusação com todos reunidos, usando o quadro por baixo (2b)
- Suspeitos se movem só em momentos roteirizados (3a)
- Visual: low-poly estilizado com luz assada no Blender, a "maquete noir" (4a)
- Rostos: só silhueta, rosto na sombra (5b)
- Ordem: corrigir roteiro e luz no código enquanto os modelos são feitos no Blender (6)

## Core loop
- Andar e examinar objetos com o brilho âmbar; a pista abre na mão: girar, aproximar, clicar nos detalhes (alguns abrem, giram ou saem do lugar). Só vai para o caderno depois de entendida (`exame.js`, textos em `cases/*.exames.js`)
- Conversar com cada suspeito: escolher a pergunta ou mostrar uma pista; a certa abre um depoimento novo, e o corpo e os gestos entregam quem está nervoso (`conversa.js`, textos em `cases/*.conversas.js`)
- A casa abre por partes: Tonico segura a porta da biblioteca até 3 pistas; Vicente destranca a ala dos quartos quando você acha o chapéu com colônia
- Com 13 pistas a luz cai: velas nos cômodos, vela na mão, a estante "respira", Vicente esconde garrafas, Rafael some do vestíbulo e reaparece no corredor, a capa pinga de novo e há uma carta meio queimada na lareira dele
- O "fantasma" aparece de relance: na janela da sala de jantar num relâmpago, e como uma capa que farfalha na adega enquanto a vela apaga
- A adega abre pelo jardim (Vicente a deixa só no trinco) e a passagem liga a biblioteca à adega: o caminho do assassino se percorre a pé, nos dois sentidos
- Resolver o caso (`ligar.js`): tirar uma pista do caderno, levar na mão pela casa e encostar no objeto ou na pessoa que a explica. São oito ligações (`C.ligacoes` em `cases/pousada-das-brumas.js`), duas por parte do caso, e cada uma abre algo novo na casa. Errar não perde o jogo: Tonico comenta, e na terceira vez Gaspar guarda a pista. Escolha do Almir entre três mecânicas
- Em teste, para entrar no lugar do `ligar.js` (`historia.js`, botão "Testar a cena nova" no menu; textos em `cases/*.historia.js`): uma regra só, alguém conta uma coisa e o jogador diz "Peraí!" e mostra a pista. Primeiro Tonico conta a noite como história de fantasma, e ela acontece na biblioteca; depois cada suspeito diz onde estava às 23h15. Dois mentem, e o Coronel só cai com duas provas. Pedido do Almir (2026-12-23): descobrir o suspeito "de forma mais natural" e servir a "todos os tipos de jogadores", por isso dá para ir pela história, pelo palpite, por eliminação ou pedindo ajuda. Avaliada às cegas em três rodadas com dois perfis de avaliador (IA)
- Aprender jogando (`aprender.js`): uma instrução curta por vez, que some quando o jogador faz o que ela pede
- Opções (`opcoes.js`): som, tamanho do texto, brilho, menos movimento, relâmpagos e avisos que ficam até fechar

## Goal & fail state
- Vitória: as 4 partes do caso resolvidas e a acusação feita
- Sem derrota; dicas em 3 níveis; na acusação, Tonico dá uma dica por contestação

## Features
- [x] Casa 3D andável com colisão, portas e cômodos trancados por progresso
- [x] Lampião (ato 1) e vela (ato 2) na mão, luz real com sombras
- [x] 36 pistas como objetos no mundo, 5 suspeitos em 3D que olham para você
- [x] Passagem secreta que gira, adega e jardim com chuva
- [x] Caderno, linha do tempo, suspeitos, quadro da solução, reconto final (reaproveitados da versão 2D)
- [x] Planta da casa (P) com onde você está e onde ainda há pistas
- [x] Som sintetizado: chuva (mais alta lá fora), trovão, passos, portas, "plim"
- [x] Modelos do Blender (.glb) para o corpo e os personagens
- [x] Exame de perto das 36 pistas, com mouse ou só teclado
- [x] Conversas com escolha, reação a pistas mostradas e meia-luz no rosto (Almir, 2026-12-22)
- [x] Casa, jardim, adega e pessoas refeitos no Blender com luz assada nos dois atos (Almir, 2026-12-22: "chama o time de design e melhore o visual todo do jogo")
- [x] Abertura com a fachada em 3D, diálogo, caderno, planta, solução e cartaz final redesenhados
- [x] Caso salvo sozinho no navegador, com "Continuar" na abertura (Almir, 2026-12-23: "então quero o save, vamos trabalhar na acusação e depois fazer rodar no celular")
- [x] Acusação com cinco contestações de Rafael, textos em cases/pousada-das-brumas.acusacao.js
- [x] Celular e tablet: andar com o polegar esquerdo, olhar com o direito, toque curto examina, dois dedos aproximam a pista; em pé, o jogo se desenha deitado
- [x] A imagem perde pontos sozinha quando o aparelho engasga (minFps em config.js)
- [x] Caderno com foto de cada pista; clicar abre a pista de novo na mão ou repete o depoimento (Almir, 2026-12-23). Fotos em `assets/fotos.js`, geradas por `blender/fotos_das_pistas.js`
- [x] Mecânica nova para montar a solução: levar a pista até onde ela encaixa (0.7.0)
- [x] Acessibilidade (0.7.0): aviso ao largar pista incompleta, controles ensinados no jogo, texto maior em tudo, avisos que ficam, só teclado, brilho e menos movimento
- [ ] Suspeitos que andam pela casa

## Out of scope
- Suspeitos que respondem livremente (IA)
- Vários casos ligados

**Kill condition:** se andar pela casa ficar cansativo e esconder a dedução em vez de alimentá-la.
