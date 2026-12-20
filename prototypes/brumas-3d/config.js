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
  reach: { value: 2.7, min: 1.5, max: 5, step: 0.1 },              // distância para examinar/falar (m)
  headBob: { value: 0.035, min: 0, max: 0.1, step: 0.005 },        // balanço da cabeça ao andar (m)
  // ---- luz ----
  lanternIntensity: { value: 26, min: 0, max: 80, step: 1 },       // o lampião na mão, ato 1
  lanternAngle: { value: 0.62, min: 0.2, max: 1.2, step: 0.02 },   // abertura do facho (rad)
  candleIntensity: { value: 12, min: 0, max: 25, step: 0.5 },     // a vela na mão, ato 2
  roomLight: { value: 7, min: 0, max: 30, step: 0.5 },             // lustre de cada cômodo, ato 1
  roomCandle: { value: 9, min: 0, max: 20, step: 0.1 },           // velas espalhadas, ato 2
  ambient: { value: 0.32, min: 0, max: 2, step: 0.02 },            // luz azul-chuva geral, ato 1
  moon: { value: 1.8, min: 0, max: 3, step: 0.05 },                // luar azulado no jardim
  ambientBlackout: { value: 0.3, min: 0, max: 1, step: 0.02 },     // depois que a luz cai
  glint: { value: 1, min: 0, max: 1, step: 0.1 },                  // brilho âmbar nas pistas ainda não vistas (0 = desliga)
  // ---- tempestade ----
  lightningMin: { value: 14, min: 4, max: 60, step: 1 },           // segundos entre relâmpagos (mín.)
  lightningMax: { value: 40, min: 8, max: 120, step: 1 },          // segundos entre relâmpagos (máx.)
  rainDrops: { value: 1400, min: 0, max: 4000, step: 100 },        // gotas no jardim
  rainVolume: { value: 0.35, min: 0, max: 1, step: 0.05 },
  // ---- ritmo do caso ----
  hintPulseAfter: { value: 150, min: 30, max: 600, step: 10 },     // segundos sem descoberta até o botão Dica pulsar
  partnerChance: { value: 1, min: 0, max: 1, step: 0.1 },          // chance de o parceiro comentar uma pista
  textSize: { value: 20, min: 16, max: 30, step: 1 },              // px lógicos do texto das caixas
};
