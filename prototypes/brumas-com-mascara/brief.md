# Game Brief: Brumas com Máscara

## In your words
"e se eu quiser criar um jogo tipo de misterio como os livros de agata christe, quero me divertir num suspense "policial" e desvendar misterios como a turma do scoby doo"
"instale o claude code game studio, e vamos melhorar isso"
1. Direção: C, Brumas com Máscara
2. Protagonista: Detetive + parceiro
3. Final: Lacunas + máscara + reconto
4. Spoiler: Caso inédito para jogar
5. Engine: Web + cenas do Blender

**Pitch:** Numa casa isolada pela tempestade, você monta a verdade com provas do seu caderno, e cada parte certa arranca um pedaço da máscara do "fantasma".

**Genre:** detective (point-and-click de dedução)

**Controls:** mouse ou toque: clicar para examinar, mudar de cômodo pela planta, abrir o caderno (tecla C), arrastar ou clicar fichas para as lacunas; H para dica

**Question:** montar a solução com provas do caderno dá aquela sensação de "eu desvendei"?

**Hooks:** a máscara do "Coronel de Capa" que se desfaz a cada bloco de dedução confirmado · o parceiro medroso que jura que é fantasma

**Intent:** soft or no failure *(provisional)*

## Look and references
- Look: "Noir da Serra": cada cômodo modelado e renderizado no Blender, luz de lampião quente contra sombra azul-chuva; carvão-azulado (sombra), sépia-papel (luz e texto), âmbar só no que é clicável, vinho só na acusação; suspeitos em retratos de silhueta distintos; o fantasma como gravura de jornal antigo. Assinatura: o cursor-lampião que ilumina a cena no escuro, e relâmpagos que clareiam tudo por um instante. Toda figura é desenhada: sem emoji, sem círculos simples. *(inferred (strong))*
- References: Return of the Obra Dinn e The Case of the Golden Idol (dedução em lacunas, só os valores); Agatha Christie (casa isolada, quarto trancado); turmas de detetive de desenho animado (desmascarar o fantasma, só a vibe) *(inferred (strong))*
- View: 2D (cenas pré-renderizadas 3D) · Camera: uma cena estática por cômodo + planta da casa *(provisional)*

## First minute
Relâmpago: a biblioteca aparece no escuro. O parceiro sussurra que foi o Coronel de Capa. Você passa o lampião pela sala, clica no relógio caído: "plim", e a pista voa para o caderno. Mais pistas na biblioteca, o caderno abre a primeira pergunta em aberto, e a planta da casa se acende para o primeiro depoimento.

## Challenge
Sem relógio e sem penalidade. Pelos 10 minutos chegam as contradições entre depoimentos e pistas. Errar a solução só diz "algo não fecha", sem dizer onde. Dicas em 3 níveis. À 1h a luz cai: um evento novo muda cômodos e expõe segredos. *(provisional)*

## Core loop
- Examinar cômodos e achar pistas, que vão para o caderno
- Ouvir depoimentos e cruzá-los com a linha do tempo
- Descobertas abrem novos cômodos, novos depoimentos e novas perguntas
- Preencher os blocos da solução; cada bloco certo arranca um pedaço da máscara

## Goal & fail state
- Vitória: os 4 blocos (quem e por quê, como, o quarto trancado, o fantasma) certos; a máscara cai e a noite é recontada com a prova de cada passo
- Sem derrota: tente quantas vezes quiser *(provisional)*

## Features
- [x] Motor que carrega um caso de um arquivo de dados (cômodos, pistas, suspeitos, falas, solução)
- [x] Cenas por cômodo com pontos examináveis, cursor-lampião e planta para navegar (6 cômodos) *(provisional)*
- [x] Caderno com Pistas, Linha do tempo (22h–00h) e Suspeitos
- [x] Depoimentos fixos por suspeito; o parceiro comenta as descobertas
- [x] Solução em lacunas com fichas do caderno, confirmação em blocos, máscara que se desfaz e reconto final
- [x] Dicas em 3 níveis
- [ ] Som sintetizado: chuva, trovão, relógio, "plim" e eureka, com botão de mudo

## Keep
-

## Avoid
- personagens, nomes, arte ou visual de desenhos existentes
- IA nos suspeitos na v1
- mostrar ao usuário a solução do caso secreto

## Out of scope
- confrontar mentiras mostrando a pista na fala certa: add it as a feature
- a Armadilha para o fantasma: add it as a feature
- vários casos com uma história ligando todos: grow it
- suspeitos que respondem livremente (IA): add it as a feature

## Build order
1. A fatia: o caso de teste Pousada das Brumas jogável do começo ao fim, da biblioteca ao desmascaramento
2. O caso secreto como arquivo de dados separado

---
**Kill condition:** se montar as lacunas parecer chute e não dedução, mesmo depois de ajustar as pistas.

**Who it's for / what they feel:** o próprio dev, fã de mistério, numa sessão de 30–45 min; sentir "eu desvendei". *(guessed)*

**Games you love / don't:** Agatha Christie (livros), turmas de detetive de desenho animado.
