// PROTOTYPE - NOT FOR PRODUCTION
// Question: montar a solução com provas do caderno dá aquela sensação de eu desvendei?
// Date: 2026-12-15
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // ---- o lampião (luz do cursor) ----
  lampRadius: { value: 260, min: 120, max: 500, step: 10 },        // px lógicos, ato 1
  lampRadiusBlackout: { value: 170, min: 80, max: 400, step: 10 }, // px lógicos, depois que a luz cai
  darkness: { value: 0.55, min: 0, max: 0.95, step: 0.05 },        // escuridão fora do lampião, ato 1
  darknessBlackout: { value: 0.86, min: 0, max: 0.98, step: 0.02 },// escuridão fora do lampião, ato 2
  hoverReveal: { value: 0.35, min: 0, max: 1, step: 0.05 },        // quanto o contorno âmbar aparece longe do lampião
  // ---- tempestade ----
  lightningMin: { value: 14, min: 4, max: 60, step: 1 },           // segundos entre relâmpagos (mín.)
  lightningMax: { value: 40, min: 8, max: 120, step: 1 },          // segundos entre relâmpagos (máx.)
  rainDrops: { value: 140, min: 0, max: 400, step: 10 },           // gotas desenhadas na tela
  rainVolume: { value: 0.35, min: 0, max: 1, step: 0.05 },
  // ---- ritmo do caso ----
  hintPulseAfter: { value: 120, min: 30, max: 600, step: 10 },     // segundos sem descoberta até o botão Dica pulsar
  partnerChance: { value: 1, min: 0, max: 1, step: 0.1 },          // chance de o parceiro comentar uma pista com fala
  textSize: { value: 20, min: 16, max: 30, step: 1 },              // px lógicos do texto das caixas
};
