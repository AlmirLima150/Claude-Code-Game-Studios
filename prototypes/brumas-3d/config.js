// PROTOTYPE - NOT FOR PRODUCTION
// Question: andar pela casa e investigar em primeira pessoa deixa o mistério mais imersivo?
// Date: 2026-12-20
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html).
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // ---- andar ----
  walkSpeed: { value: 2.6, min: 1, max: 6, step: 0.1 },            // metros por segundo
  runSpeed: { value: 4.6, min: 2, max: 9, step: 0.1 },             // com Shift
  mouseSens: { value: 0.0022, min: 0.0005, max: 0.006, step: 0.0001 }, // radianos por pixel
  turnSpeed: { value: 2.2, min: 0.5, max: 5, step: 0.1 },          // setas, radianos por segundo
  cornerSlip: { value: 0.32, min: 0, max: 0.5, step: 0.08 },        // quanto o corpo escorrega para passar numa quina (m)
  reach: { value: 2.7, min: 1.5, max: 5, step: 0.1 },              // distância para examinar/falar (m)
  headBob: { value: 0.035, min: 0, max: 0.1, step: 0.005 },        // balanço da cabeça ao andar (m)
  // ---- exame de perto ----
  examTurn: { value: 0.0085, min: 0.002, max: 0.02, step: 0.0005 }, // radianos por pixel ao arrastar a pista
  examRadius: { value: 48, min: 16, max: 100, step: 2 },            // quão perto do detalhe o clique precisa cair (px)
  examBehind: { value: 3, min: 1, max: 10, step: 1 },                // segundos sem ponto à vista até pedir para girar
  examTurn: { value: 7, min: 3, max: 20, step: 1 },                 // segundos sem ponto à vista até o objeto girar sozinho
  examMark: { value: 0.9, min: 0, max: 1, step: 0.05 },             // força dos pontos âmbar (0 = achar sem ajuda)
  // ---- ligar pistas ----
  carrySize: { value: 0.27, min: 0.1, max: 0.5, step: 0.01 },       // tamanho da pista na mão (m)
  joinMiss: { value: 3, min: 2, max: 6, step: 1 },                  // tentativas erradas até Gaspar guardar a pista
  // ---- conversa ----
  talkSpeed: { value: 46, min: 10, max: 200, step: 2 },             // letras por segundo
  talkFov: { value: 44, min: 30, max: 70, step: 1 },                // aproximação da câmera ao conversar
  talkLight: { value: 0.16, min: 0.03, max: 1, step: 0.01 },        // quanto da luz sobra na conversa (rosto na meia-luz)
  // ---- luz ----
  lanternIntensity: { value: 14, min: 0, max: 80, step: 1 },       // o lampião na mão, ato 1
  lanternAngle: { value: 0.75, min: 0.2, max: 1.2, step: 0.02 },   // abertura do facho (rad)
  diningLight: { value: 5, min: 0, max: 15, step: 0.5 },             // luz extra da sala de jantar no apagão
  candleReach: { value: 1.6, min: 0.8, max: 3, step: 0.1 },          // a partir desta distância da parede a vela começa a abafar
  candleNear: { value: 0.35, min: 0.1, max: 1, step: 0.05 },         // força da vela com a cara na parede
  candleIntensity: { value: 7, min: 0, max: 25, step: 0.5 },       // a vela na mão, ato 2
  bakeGain: { value: 2.8, min: 0.2, max: 5, step: 0.1 },           // força da luz assada no Blender (cenário e pessoas)
  fire: { value: 3, min: 0, max: 12, step: 0.5 },                  // tremor da lareira por cima da luz assada
  ambient: { value: 0.0, min: 0, max: 2, step: 0.02 },             // luz geral extra, ato 1
  moon: { value: 0.25, min: 0, max: 3, step: 0.05 },               // luar extra no jardim (o principal está assado)
  ambientBlackout: { value: 0.0, min: 0, max: 1, step: 0.02 },     // luz geral extra, ato 2
  glint: { value: 1, min: 0, max: 1, step: 0.1 },                  // brilho âmbar nas pistas ainda não vistas (0 = desliga)
  // ---- acabamento da imagem ----
  exposure: { value: 1.15, min: 0.4, max: 3, step: 0.05 },         // claridade geral
  bloom: { value: 0.22, min: 0, max: 1, step: 0.05 },               // halo das luzes (0 = desliga)
  grain: { value: 0.02, min: 0, max: 0.15, step: 0.005 },         // grão de filme
  vignette: { value: 0.45, min: 0, max: 1, step: 0.05 },           // cantos escuros
  fog: { value: 1, min: 0, max: 3, step: 0.1 },                    // névoa
  shafts: { value: 1, min: 0, max: 3, step: 0.1 },                 // fachos de luz nas janelas
  dust: { value: 1, min: 0, max: 3, step: 0.1 },                   // poeira no ar
  resolution: { value: 1, min: 0.4, max: 1, step: 0.05 },          // baixe se o jogo engasgar
  // ---- tempestade ----
  lightningMin: { value: 14, min: 4, max: 60, step: 1 },           // segundos entre relâmpagos (mín.)
  lightningMax: { value: 40, min: 8, max: 120, step: 1 },          // segundos entre relâmpagos (máx.)
  rainDrops: { value: 1400, min: 0, max: 4000, step: 100 },        // gotas no jardim
  rainVolume: { value: 0.35, min: 0, max: 1, step: 0.05 },
  // ---- ritmo do caso ----
  hintPulseAfter: { value: 150, min: 30, max: 600, step: 10 },     // segundos sem descoberta até o botão Dica pulsar
  partnerChance: { value: 1, min: 0, max: 1, step: 0.1 },          // chance de o parceiro comentar uma pista
  // ---- celular e tablet ----
  touchLook: { value: 0.0058, min: 0.002, max: 0.015, step: 0.0002 }, // radianos por pixel ao arrastar para olhar
  touchStick: { value: 52, min: 30, max: 90, step: 2 },            // raio da alavanca de andar (px)
  touchAim: { value: 26, min: 0, max: 60, step: 2 },               // folga da mira e do toque nas pistas (px)
  touchLines: { value: 760, min: 360, max: 1080, step: 20 },       // linhas de imagem no celular
  minFps: { value: 27, min: 15, max: 50, step: 1 },                // abaixo disto a imagem perde pontos sozinha
  // ---- salvamento ----
  saveEvery: { value: 8, min: 2, max: 60, step: 1 },               // segundos entre um salvamento e outro
  // ---- acusação ----
  accuseOptions: { value: 5, min: 3, max: 8, step: 1 },            // provas oferecidas em cada contestação de Rafael
  cluePage: { value: 6, min: 3, max: 7, step: 1 },                  // pistas por página em "Mostrar uma pista"
  cluePageTouch: { value: 4, min: 2, max: 7, step: 1 },             // o mesmo, no celular
  accuseLight: { value: 0.34, min: 0.03, max: 1, step: 0.01 },      // quanto da vela ilumina o rosto de quem fala na acusação
  endContested: { value: 4, min: 2, max: 5, step: 1 },              // socorros a partir dos quais o caso termina contestado
  endSilentErr: { value: 1, min: 1, max: 5, step: 1 },               // erros (suspeito ou prova) que já custam a confissão
  endContestedErr: { value: 2, min: 2, max: 12, step: 1 },           // erros que deixam o caso contestado
  accuseMiss: { value: 2, min: 1, max: 4, step: 1 },               // provas erradas até uma testemunha salvar a acusação
  // ---- opções do jogador ----
  textScale: { value: 1, min: 0.8, max: 1.6, step: 0.1 },          // tamanho do texto
  brightness: { value: 1, min: 0.7, max: 2.2, step: 0.15 },        // multiplica a claridade geral
};
