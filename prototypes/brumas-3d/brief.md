<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Game Brief: Brumas com Máscara 3D

## In your words
"a primeira ideia de jogo já esta na conversa: jogo de misterio policial. Agora eu gostaria de fazer algo mais imersivo, tipo conseguir andar e realmente investigar e tals"

Base: `prototypes/brumas-com-mascara/` (a versão point-and-click com cenas do Blender). O caso, as pistas, os depoimentos e a solução são os mesmos: este protótipo lê o mesmo arquivo de caso (`cases/pousada-das-brumas.js`).

**Pitch:** Você anda de verdade pela Pousada das Brumas em primeira pessoa, com um lampião na mão, examina cada objeto, conversa com os suspeitos onde eles estão e monta a verdade até desmascarar o "fantasma".

**Genre:** detective, primeira pessoa (walking investigation + dedução em lacunas)

**Controls:** WASD ou setas para andar, mouse para olhar, Shift para correr, E ou clique para examinar e falar; C caderno, Tab solução, P planta, H dica, M som, Esc solta o mouse.

**Question:** andar pela casa e investigar em primeira pessoa deixa o mistério mais imersivo do que clicar em cenas paradas?

## Look
"Noir da Serra" em 3D: lampião quente contra sombra azul-chuva, papel de parede diferente em cada cômodo, relâmpagos pelas janelas, chuva caindo no jardim. Âmbar só no que se pode examinar (um brilho que some quando a pista já foi anotada). Suspeitos como figuras de silhueta própria (ombros quadrados de Rafael, vestido em sino de Clarice, Otávio oval de óculos, Vicente curvado de casaca, Marina de coque e cachecol). Tudo feito com formas simples no código; os modelos do Blender podem entrar depois como .glb.

## A casa
Biblioteca (início, com o corpo) · Vestíbulo · Sala de jantar · Escritório · Copa · Ala dos quartos (5 quartos) · Jardim na chuva · Adega embaixo da casa · Passagem secreta atrás da estante.

## Core loop
- Andar e examinar objetos com o brilho âmbar; a pista vai para o caderno
- Falar com cada suspeito no cômodo dele; falas novas aparecem conforme as pistas
- A casa abre por partes: Tonico segura a porta da biblioteca até 3 pistas; Vicente destranca a ala dos quartos com 9
- Com 13 pistas a luz cai: velas nos cômodos, vela na mão, a estante "respira" e Vicente esconde garrafas
- A passagem leva à adega e ao jardim: o caminho do assassino se percorre a pé
- Montar a solução em lacunas (mesmo quadro da versão 2D), a máscara cai e a noite é recontada

## Goal & fail state
- Vitória: os 4 blocos da solução confirmados
- Sem derrota; dicas em 3 níveis

## Features
- [x] Casa 3D andável com colisão, portas e cômodos trancados por progresso
- [x] Lampião (ato 1) e vela (ato 2) na mão, luz real com sombras
- [x] 33 pistas como objetos no mundo, 5 suspeitos em 3D que olham para você
- [x] Passagem secreta que gira, adega e jardim com chuva
- [x] Caderno, linha do tempo, suspeitos, quadro da solução, reconto final (reaproveitados da versão 2D)
- [x] Planta da casa (P) com onde você está e onde ainda há pistas
- [x] Som sintetizado: chuva (mais alta lá fora), trovão, passos, portas, "plim"
- [ ] Modelos do Blender (.glb) no lugar das formas simples
- [ ] Suspeitos que andam pela casa

## Out of scope
- Confrontar mentiras mostrando a pista na fala certa
- Suspeitos que respondem livremente (IA)
- Vários casos ligados

**Kill condition:** se andar pela casa ficar cansativo e esconder a dedução em vez de alimentá-la.
