// PROTOTYPE - NOT FOR PRODUCTION
// Resolver o caso: quatro partes com duas perguntas simples cada. As respostas já vêm prontas e
// nascem das pistas do caderno; a certa vira uma frase da solução e arranca um pedaço do cartaz.
// Uma pergunta só abre quando dá para respondê-la. Textos em C.blocks (cases/*.js).
'use strict';

const MIN_RESPOSTAS = 3; // com menos opções que isso, a pergunta entregaria a resposta
const PARTES = [...C.blocks].sort((a, b) => a.por - b.por);
const TOTAL_PERGUNTAS = C.blocks.reduce((n, b) => n + b.perguntas.length, 0);

const respondida = q => state.slots[q.slot] === true;
const perguntaDaVez = b => b.perguntas.find(q => !respondida(q));
const errou = (q, o) => (state.erradas[q.slot] || []).includes(o.t);
/** Ordem fixa e sem padrão, para a certa não ficar sempre no mesmo lugar. */
const lugarDe = t => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
/** As respostas que as pistas do caderno já sustentam. */
function respostasDe(q) {
  const l = q.ops.filter(o => o.quem || o.de.some(isFound));
  return l[0] && l[0].quem ? l : l.sort((a, b) => lugarDe(a.t) - lugarDe(b.t));
}
/** 'ok', 'aberta', 'falta' (pistas) ou 'depois' (só com as outras partes prontas). */
function situacao(b) {
  if (state.solved.has(b.id)) return 'ok';
  if (b.depoisDosOutros && C.blocks.some(o => o !== b && !state.solved.has(o.id))) return 'depois';
  if (b.precisa && !isFound(b.precisa)) return 'falta';
  const l = respostasDe(perguntaDaVez(b));
  return l.length >= MIN_RESPOSTAS && l.some(o => o.certa) ? 'aberta' : 'falta';
}
const perguntasAbertas = () => C.blocks.filter(b => situacao(b) === 'aberta');
/** A parte sobre a qual a dica fala: a primeira que já dá para responder, ou a primeira que falta. */
function blocoDaVez() { return PARTES.find(b => situacao(b) === 'aberta') || PARTES.find(b => !state.solved.has(b.id)); }

/** Casos salvos antes das perguntas: as partes resolvidas continuam valendo, o resto recomeça. */
function arrumaRespostas() {
  for (const k in state.slots) if (state.slots[k] !== true) delete state.slots[k];
  for (const b of C.blocks) if (state.solved.has(b.id)) b.perguntas.forEach(q => { state.slots[q.slot] = true; });
}

// ---- avisos: o jogador descobre que já pode responder ------------------------------------------
function contaPerguntas() {
  const pronto = state.solved.size === C.blocks.length, n = perguntasAbertas().length;
  $('nPerguntas').textContent = pronto ? '!' : n; $('nPerguntas').classList.toggle('hidden', !n && !pronto);
  $('bSolve').classList.toggle('pulse', pronto || (n > 0 && !state.viuPerguntas));
}
function avisaPerguntas() {
  if (state.avisadas || state.mode || state.panel || state.box || state.banner || !perguntasAbertas().length) return;
  state.avisadas = 1; SFX.eureka(); contaPerguntas();
  banner(TOQUE ? 'Você já pode explicar uma parte do caso. Toque em Resolver.' : 'Você já pode explicar uma parte do caso. Aperte Tab.', 9);
  say('Gaspar, já dá pra explicar uma parte disso! Eu acho. Você explica, eu concordo.');
}

// ---- a tela --------------------------------------------------------------------------------------
function abreSolucao() { state.bloco = null; state.feita = null; if (perguntasAbertas().length) state.viuPerguntas = true; refreshHud(); renderSolve(); }
function renderSolve() {
  const feitas = Object.values(state.slots).filter(v => v === true).length;
  $('solveNota').textContent = state.solved.size === C.blocks.length ? 'Você respondeu a tudo. Agora é só acusar.' :
    `Responda às ${TOTAL_PERGUNTAS} perguntas com o que você descobriu. Depois, reúna todos e acuse. Respondidas: ${feitas} de ${TOTAL_PERGUNTAS}.`;
  const b = C.blocks.find(x => x.id === state.bloco); if (b) pintaPergunta(b); else pintaPartes();
  $('blocks').parentNode.scrollTop = 0; drawMask($('maskCanvas'), state.solved.size, false);
}
function pintaPartes() {
  const el = $('blocks'); let h = '<div class="casos">';
  for (const b of PARTES) {
    const s = situacao(b), i = b.perguntas.indexOf(perguntaDaVez(b)) + 1;
    const texto = { ok: '✓ ' + b.verdade, aberta: i > 1 ? 'Responder à segunda pergunta' : 'Responder', falta: i > 1 ? 'Falta uma resposta. Procure mais pistas.' : 'Ainda faltam pistas. Continue investigando.', depois: 'Fica para o fim. Resolva as outras três antes.' }[s];
    h += `<button class="caso ${{ ok: 'ok', aberta: 'aberto', falta: 'falta', depois: 'falta' }[s]}" data-parte="${b.id}" ${s === 'aberta' ? '' : 'disabled'}><b>${esc(b.title)}</b><span>${esc(texto)}</span></button>`;
  }
  h += '</div>' + (state.solved.size === C.blocks.length ? `<button class="btn big forte acusar" id="bAcusar">${semTeclas('Reunir todos e acusar (Enter)')}</button>` : '');
  el.innerHTML = h;
  el.querySelectorAll('[data-parte]').forEach(c => c.onclick = () => { state.bloco = c.dataset.parte; state.feita = null; SFX.page(); renderSolve(); });
  if ($('bAcusar')) $('bAcusar').onclick = () => finish();
}
function pintaPergunta(b) {
  const el = $('blocks'), f = state.feita, q = f && f.certa ? f.q : perguntaDaVez(b), n = b.perguntas.indexOf(q) + 1;
  let h = `<div class="pergTopo"><button class="btn" id="bVoltaPartes">Voltar</button><span>${esc(b.title)} · pergunta ${n} de ${b.perguntas.length}</span></div><div class="perg">${esc(q.p)}</div><div class="respostas">`;
  respostasDe(q).forEach((o, i) => {
    if (f && f.certa && !o.certa) return;
    const e = errou(q, o), pista = o.quem ? null : o.de.find(isFound);
    h += `<button class="resp ${o.quem || talkById[pista] ? 'gente' : ''} ${e ? 'errada' : ''} ${f && f.certa ? 'certa' : ''}" data-op="${i}" ${e || (f && f.certa) ? 'disabled' : ''}><img src="${o.quem ? RETRATOS[o.quem] : fotoDe(pista)}" alt=""><div><span>${esc(o.t)}</span><small>${esc(e ? 'Não combina com as pistas' : o.quem ? susById[o.quem].role : entry(pista).name)}</small></div></button>`;
  });
  h += '</div>';
  if (f && f.certa) {
    const fim = state.solved.has(b.id);
    h += `<div class="retorno sim"><b>É isso, as pistas confirmam.</b> ${fim ? esc(b.verdade) : ''}</div><button class="btn big forte" id="bSegue">${semTeclas(fim ? 'Voltar ao caso (Enter)' : situacao(b) === 'aberta' ? 'Próxima pergunta (Enter)' : 'Continuar investigando (Enter)')}</button>`;
  } else if (f) h += `<div class="retorno"><b>Tonico:</b> ${esc(f.o.n)}</div>`;
  el.innerHTML = h;
  $('bVoltaPartes').onclick = () => { state.bloco = null; state.feita = null; SFX.page(); renderSolve(); };
  el.querySelectorAll('[data-op]').forEach(r => r.onclick = () => responde(b, q, respostasDe(q)[r.dataset.op]));
  if ($('bSegue')) $('bSegue').onclick = () => { if (state.solved.has(b.id) || situacao(b) !== 'aberta') state.bloco = null; state.feita = null; SFX.page(); renderSolve(); };
}
function responde(b, q, o) {
  events.push({ type: 'responde', slot: q.slot, ok: !!o.certa });
  state.feita = { q, o, certa: !!o.certa };
  if (!o.certa) { (state.erradas[q.slot] = state.erradas[q.slot] || []).push(o.t); SFX.wrong(); }
  else {
    state.slots[q.slot] = true; SFX.write();
    if (!perguntaDaVez(b)) { state.solved.add(b.id); SFX.eureka(); state.maskFall.push({ piece: state.solved.size - 1, t: 0 }); }
  }
  refreshHud(); renderSolve();
}
/** Teclas: números escolhem, Enter segue, Esc volta. Devolve true se usou a tecla. */
function teclaSolucao(code) {
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  if (n) { const l = [...$('blocks').querySelectorAll('[data-parte], [data-op]')], b = l[n[1] - 1]; if (b && !b.disabled) b.click(); return true; }
  if (code === 'Enter' || code === 'Space') { const b = $('bSegue') || $('bAcusar'); if (b) b.click(); return true; }
  if (code === 'Escape' && state.bloco) { $('bVoltaPartes').click(); return true; }
  return false;
}
