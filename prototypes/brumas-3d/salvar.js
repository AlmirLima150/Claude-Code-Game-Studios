// PROTOTYPE - NOT FOR PRODUCTION
// Salvar: o caso fica guardado no próprio navegador, sozinho, a cada descoberta e a cada
// poucos segundos. A abertura oferece "Continuar" quando existe um caso guardado.
'use strict';

const SALVO = `brumas3d:${C.id}`, AJUSTES = 'brumas3d:ajustes', SALVO_VERSAO = 1;
const PONTO = `${SALVO}:acusacao`;
const podeSalvar = params.get('scene') !== 'play'; // o atalho de teste não mexe no caso de ninguém
let salvoEm = 0, salvoMarca = '', salvoMiudezas = 0, salvaFalhou = false;
const marcaDoCaso = () => `${state.found.length}/${state.act}/${state.ligadas.length}`; // mudou: salva e avisa
const miudezas = () => cvFeitas.size + cvMostradas.size + state.visited.size;         // mudou: salva calado

function guarda(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch (e) { return false; } }
/** Lê uma chave; navegador sem armazenamento ou dado estragado contam como "nada salvo". */
function leGuardado(chave) { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } }
function apagaSalvo() { try { localStorage.removeItem(SALVO); } catch (e) { /* sem armazenamento, nada a apagar */ } }
function leSalvo() { const s = podeSalvar && leGuardado(SALVO); return s && s.v === SALVO_VERSAO && Array.isArray(s.found) && s.found.length ? s : null; }

/** Um retrato do caso só com dados simples. */
function retratoDoCaso() {
  const { t, found, act, status, pins, lastFind, hintLevel, hintKey, tab, ligadas, juntaErros, levando, avisadas, prontas, licao, acusou, acu, tonicoBrave, ghost1, ghost2 } = state;
  return {
    v: SALVO_VERSAO, quando: Date.now(), seed, t, found, act, status, pins, lastFind, hintLevel, hintKey, tab, ligadas, juntaErros, levando, avisadas, prontas, licao, acusou, acu, tonicoBrave, ghost1, ghost2,
    solved: [...state.solved], seenRooms: [...state.seenRooms], visited: [...state.visited],
    exVistos: Object.fromEntries(Object.entries(exVistos).map(([id, s]) => [id, [...s]])),
    cvFeitas: [...cvFeitas], cvMostradas: [...cvMostradas], cvVisto: { ...cvVisto },
    lugar: { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch },
  };
}
/** Durante a acusação só muda o que pesa no final; o resto do caso fica como estava ao reunir todos. */
function guardaAcusacao() { const s = leSalvo(); if (s) guarda(SALVO, { ...s, acu: state.acu }); }
/** Depois de um final: guarda o momento antes da acusação, para uma tentativa nova. */
// com prova faltando, a tentativa nova volta à investigação, para dar para achar
function guardaPonto() { const s = leSalvo(); if (s) guarda(PONTO, { ...s, acu: null, acusou: !provasEmFalta().length }); }
function lePonto() { const s = podeSalvar && leGuardado(PONTO); return s && s.v === SALVO_VERSAO && Array.isArray(s.found) ? s : null; }
/** Guarda agora. Só durante a investigação: a acusação recomeça do início se a página fechar. */
function salva() {
  if (!podeSalvar || scene !== 'play' || !state.found.length) return false;
  const ok = guarda(SALVO, retratoDoCaso());
  if (!ok && !salvaFalhou) { salvaFalhou = true; avisoSalvo('Este navegador não deixa salvar o caso'); }
  salvoEm = state.t; salvoMiudezas = miudezas(); return ok;
}
let avisoFim = 0;
function avisoSalvo(texto) { $('salvo').textContent = texto; $('salvo').classList.add('vivo'); avisoFim = state.t + 2.4; }
function salvaTick() {
  if (avisoFim && state.t > avisoFim) { avisoFim = 0; $('salvo').classList.remove('vivo'); }
  if (state.mode) return; // no meio de um exame ou conversa, espera terminar
  if (marcaDoCaso() !== salvoMarca) { salvoMarca = marcaDoCaso(); if (salva()) avisoSalvo('Caso salvo'); }
  else if (state.t - salvoEm > tune.saveEvery || miudezas() !== salvoMiudezas) salva();
}

/** Põe de volta um caso guardado, sem repetir sustos, avisos ou animações já vistos. */
function restaura(s) {
  reset(); zeraExames(); cvFeitas.clear(); cvMostradas.clear(); for (const k in cvVisto) delete cvVisto[k];
  const conhece = id => !!(clueById[id] || talkById[id]);
  for (const k of ['t', 'act', 'status', 'lastFind', 'hintLevel', 'hintKey', 'tab', 'ligadas', 'juntaErros', 'avisadas', 'prontas', 'licao', 'acusou', 'acu', 'tonicoBrave', 'ghost1', 'ghost2']) if (s[k] !== undefined) state[k] = s[k];
  state.found = s.found.filter(conhece); state.pins = (s.pins || []).filter(conhece);
  state.solved = new Set(s.solved); state.seenRooms = new Set(s.seenRooms); state.visited = new Set(s.visited);
  arrumaLigacoes(); if (s.licao === undefined) state.licao = state.ligadas.length ? LICOES.length : LICOES.length - 2; // casos de antes da versão 0.7
  if (s.seed) seed = s.seed;
  for (const id in s.exVistos) if (clueById[id]) exVistos[id] = new Set(s.exVistos[id]);
  s.cvFeitas.forEach(id => cvFeitas.add(id)); s.cvMostradas.forEach(id => cvMostradas.add(id)); Object.assign(cvVisto, s.cvVisto);
  Object.assign(player, s.lugar);
  if (s.levando && isFound(s.levando)) pega(s.levando);
  if (isFound('passagem')) { state.passageOpen = 1; estanteAberta(); }
  applyAct(); $('nCount').textContent = state.found.length;
  salvoEm = state.t; salvoMarca = marcaDoCaso(); salvoMiudezas = miudezas();
}
function continuaCaso() {
  const s = leSalvo(); if (!s) { mostraIntro(); return; }
  restaura(s); startGame(C.partnerVolta); events.push({ type: 'continue' });
  if (state.acusou) { finish(); return; } // fechou a página durante a acusação
  if (state.act === 1 && state.found.length >= C.blackoutAt) blackout(); // fechou entre a pista e o apagão
}

/** Botões da abertura: com caso guardado, "Continuar" vem primeiro e recomeçar pede confirmação. */
function abertura() {
  const s = leSalvo(), p = !s && lePonto();
  if (p) {
    const b = document.createElement('button'); b.id = 'bRefazer'; b.className = 'btn big'; b.textContent = 'Refazer a acusação';
    b.onclick = () => { guarda(SALVO, p); continuaCaso(); }; $('bStart').after(b);
  }
  if (!s) return;
  const novo = $('bStart'), info = document.createElement('div'), continua = document.createElement('button');
  info.id = 'salvoInfo'; continua.id = 'bContinua'; continua.className = 'btn big'; continua.textContent = semTeclas('Continuar (Enter)');
  novo.parentNode.before(info); novo.before(continua); continua.onclick = () => continuaCaso();
  const n = s.found.length, sala = roomAt(s.lugar.x, s.lugar.z), min = Math.max(1, Math.round(s.t / 60));
  info.textContent = `Caso em andamento: ${n} ${n === 1 ? 'anotação' : 'anotações'}, ${min} min de investigação${sala ? `, ${sala.name}` : ''}`;
  novo.textContent = 'Começar do zero'; let certeza = false;
  novo.onclick = () => {
    if (!certeza) { certeza = true; novo.textContent = 'Apagar o caso salvo?'; return; }
    apagaSalvo(); info.remove(); continua.remove(); mostraIntro();
  };
}

// ajustes de som, texto e relâmpagos valem para qualquer caso
function guardaAjustes() { if (podeSalvar) guarda(AJUSTES, { muted, flashOn, ...opc }); }
function aplicaAjustes() {
  const a = podeSalvar && leGuardado(AJUSTES); if (!a) return;
  if (a.muted) setMuted(true); if (a.flashOn === false) flashOn = false;
  if (a.textSize) opc.texto = emPassos(a.textSize / 20, 0, CONFIG.textScale); // ajuste salvo antes da versão 0.7
  for (const k of ['menosMov', 'avisosFicam']) if (typeof a[k] === 'boolean') opc[k] = a[k];
  for (const [k, c] of [['texto', CONFIG.textScale], ['brilho', CONFIG.brightness]]) if (a[k] >= c.min && a[k] <= c.max) opc[k] = a[k];
}
addEventListener('pagehide', () => salva());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salva(); });
document.addEventListener('DOMContentLoaded', () => {
  aplicaAjustes(); aplicaOpcoes(); abertura(); if (TOQUE) rotulosDeToque();
});
