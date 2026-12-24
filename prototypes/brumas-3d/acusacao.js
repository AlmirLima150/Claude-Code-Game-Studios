// PROTOTYPE - NOT FOR PRODUCTION
// A acusação: todos na biblioteca. Gaspar conta a solução, Rafael contesta e o jogador
// responde com a prova certa do caderno. Certo: ele recua até a estante. Errado: ele avança
// e a sala duvida; depois de algumas falhas, uma testemunha salva a acusação (nunca há derrota).
// Usa a caixa e a câmera de conversa.js. Os textos ficam em cases/*.acusacao.js.
'use strict';

const A = C.acusacao;
const PASSO = 1 / A.rodadas.length; // quanto Rafael recua por contestação vencida
/** Contestações para as quais o caderno ainda não tem nenhuma prova: sem elas não há confissão. */
const provasEmFalta = () => A.rodadas.filter(r => !Object.keys(r.certas).some(isFound));

function corpoDe(id) { return id === 'tonico' ? tonico : people[id]; }
function poeEm(id, [x, z]) { corpoDe(id).position.set(x, 0, z); if (id !== 'tonico') moveCollider(id, x, z); }
/** Na acusação, quem fala encara Gaspar e todos os outros encaram Rafael. */
function olhaNaAcusacao(id) {
  const p = corpoDe(id).position, alvo = !state.accuse.escolhido || id === A.acusado || (cv && cv.sid === id) ? player : people[A.acusado].position;
  return Math.atan2(alvo.x - p.x, alvo.z - p.z);
}

function startAccusation() {
  guarda1(); scene = 'accuse'; unlockMouse(); down.clear(); closeBox();
  ['bottom', 'cross', 'prompt', 'lockTip', 'hint', 'banner', 'partner', 'salvo'].forEach(e => show(e, false));
  state.accuse = { rodada: -1, erros: 0, limpa: true, usadas: new Set(), fora: new Set(), primeiras: 0, ajudas: [], falhas: 0, apontados: new Set(), escolhido: false, sujas: new Set(), nada: 0, lado: 0, alvoLado: 0, escuro: 0, depois: null, fuga: false };
  const g = state.acu, a = state.accuse; // tentativa interrompida: o que já custou continua valendo
  if (g) { a.falhas = g.falhas; a.ajudas = [...g.ajudas]; a.apontados = new Set(g.apontados); a.sujas = new Set(g.sujas); }
  $('objective').textContent = 'A acusação'; $('fade').style.opacity = 1; SFX.door(); events.push({ type: 'accuse' });
  setTimeout(() => {
    fadeT = 0; fadeTo = null; // se a acusação veio no meio de uma troca de lugar
    for (const id in A.lugares) poeEm(id, A.lugares[id]);
    Object.assign(player, A.detetive, { pitch: -0.05 });
    state.mode = 'conversa'; state.tonicoMoved = true;
    cv = { sid: A.acusado, dados: C.conversas[A.acusado], fila: [], ops: [], pose: 'calmo', texto: '', letras: 0 }; trocaQuem(A.acusado);
    $('fade').style.opacity = 0; show('conversa');
    fala(A.abertura, escolheSuspeito);
  }, 600);
}

/** Antes do discurso, Gaspar aponta alguém. Apontar errado não derrota, mas pesa no final. */
function escolheSuspeito() {
  const a = state.accuse; trocaQuem('tonico'); cv.ponto = pontoDe('O corpo de Augusto');
  cv.tipo = 'detetive'; cv.texto = '"Quem matou o Sr. Augusto?"'; cv.letras = cv.texto.length;
  $('cvQuem').className = 'detetive'; $('cvQuem').textContent = 'Gaspar Nogueira'; $('cvFala').className = ''; $('cvFala').textContent = cv.texto;
  $('cvNota').textContent = 'Aponte o culpado. Errar pesa no final.'; $('cvMais').textContent = '';
  opcoes(C.suspects.filter(s => !a.apontados.has(s.id)).map(s => ({ rotulo: s.name, id: s.id, faz: () => aponta(s.id) })));
}
function aponta(id) {
  const a = state.accuse; events.push({ type: 'aponta', id });
  if (id !== C.culprit) { a.apontados.add(id); SFX.wrong(); // o culpado nunca entra na lista: ela é salva e tira nomes da escolha
    const linhas = errou(A.engano[id]); anota(); fala(linhas, escolheSuspeito); return; }
  a.escolhido = true; const falas = [];
  for (const b of C.blocks) { const e = A.blocos[b.id]; falas.push({ som: 'eureka' }, { olha: e.olha }, ...e.falas); }
  fala([...falas, ...A.virada], proximaRodada);
}
/** Conta o erro; no primeiro, Tonico avisa o que ele custa. */
function errou(linhas) {
  const f = ++state.accuse.falhas; return f === 1 ? [...linhas, A.avisoErro] : f === tune.endContestedErr ? [...linhas, A.avisoContestado] : linhas;
}

/** Grava na hora o que pesa no final: recarregar a página não apaga. */
function anota() {
  const a = state.accuse; state.acu = { falhas: a.falhas, ajudas: a.ajudas, apontados: [...a.apontados], sujas: [...a.sujas] }; guardaAcusacao();
}
/** A rodada deixou de ser "de primeira" (erro, prova pela metade, dica ou socorro). */
function sujaRodada() { const a = state.accuse; a.limpa = false; a.sujas.add(A.rodadas[a.rodada].id); anota(); }

function proximaRodada() {
  const a = state.accuse; a.rodada++; a.erros = 0; a.limpa = !a.sujas.has(A.rodadas[a.rodada]?.id); a.fora.clear();
  if (a.rodada >= A.rodadas.length) { a.alvoLado = 1; fala(finalDaAcusacao().queda || A.queda, encerraAcusacao); return; }
  const r = A.rodadas[a.rodada]; events.push({ type: 'contesta', id: r.id });
  nextFlash = Math.max(nextFlash, 6); SFX.thunder(false);
  fala(r.fala, Object.keys(r.certas).some(podeUsar) ? menuProvas : () => { a.semProva = true; fala(A.semProva, socorro); });
}
const podeUsar = id => isFound(id) && !state.accuse.usadas.has(id) && !state.accuse.fora.has(id);

/** As opções da rodada: provas certas que o jogador tem, quase certas e iscas, embaralhadas uma vez. */
function sorteiaProvas(r) {
  const mistura = l => { l = l.filter(podeUsar); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const lista = [...mistura(Object.keys(r.certas)).slice(0, 2), ...mistura(Object.keys(r.quase)).slice(0, 1), ...mistura(r.iscas)].slice(0, tune.accuseOptions);
  const resto = mistura(state.found.filter(id => clueById[id] && !lista.includes(id) && !r.certas[id] && !r.quase[id]));
  while (lista.length < tune.accuseOptions && resto.length) lista.push(resto.pop());
  return mistura(lista);
}
function menuProvas() {
  const a = state.accuse, r = A.rodadas[a.rodada];
  if (a.sorteio !== a.rodada) { a.sorteio = a.rodada; a.provas = sorteiaProvas(r); }
  $('cvNota').textContent = `Contestação ${a.rodada + 1} de ${A.rodadas.length} · ${r.titulo}. Qual prova responde a isso?`;
  const ops = a.provas.filter(podeUsar).map(id => ({ rotulo: entry(id).name, id, faz: () => apresenta(id) }));
  if (!a.pediu) ops.push({ rotulo: 'Olhar para Tonico', cls: 'feita', faz: () => { a.pediu = true; sujaRodada(); fala(['@tonico *inclina* Tonico cochicha, alto demais.', r.dica, '@' + A.acusado + ' *calmo* Quando quiserem.'], menuProvas); } });
  repoeContestacao(r); opcoes(ops);
}
/** Depois de um erro ou de uma dica, o que Rafael contestou continua na tela. */
function repoeContestacao(r) {
  trocaQuem(A.acusado);
  cv.tipo = 'fala'; cv.texto = `"${r.fala[r.fala.length - 1].replace(/^(@\w+ )?(\*\w+\*:? )?/, '')}"`; cv.letras = cv.texto.length;
  $('cvQuem').className = ''; $('cvQuem').innerHTML = `${esc(cv.quem)} <span>· ${esc(cv.papel)}</span>`;
  $('cvFala').className = ''; $('cvFala').textContent = cv.texto;
}
function apresenta(id) {
  const a = state.accuse, r = A.rodadas[a.rodada]; a.fora.add(id);
  if (r.certas[id]) {
    a.usadas.add(id); if (a.limpa) a.primeiras++;
    events.push({ type: 'prova', id, certa: true }); vence(r.certas[id]); return;
  }
  sujaRodada();
  if (r.quase[id]) { events.push({ type: 'prova', id, quase: true }); SFX.toque(); fala(r.quase[id], menuProvas); return; }
  a.erros++; a.alvoLado = Math.max(-1, a.alvoLado - 0.35); state.candleOutT = 0.55; SFX.wrong(); events.push({ type: 'prova', id, certa: false });
  const l = r.erradas[id] || [`> ${entry(id).name}...`, ...A.nada[a.nada++ % A.nada.length]];
  const linhas = errou(l); anota(); fala(linhas, a.erros >= tune.accuseMiss ? socorro : menuProvas);
}
function vence(linhas) {
  const a = state.accuse; a.pediu = false; a.alvoLado = Math.max(PASSO * (a.rodada + 1), Math.min(1, a.alvoLado + PASSO));
  SFX.eureka(); flash = 1; nextFlash = Math.max(nextFlash, 8); setTimeout(() => SFX.thunder(true), 350);
  fala(linhas, proximaRodada);
}
function socorro() {
  const a = state.accuse, { id, socorro: s } = A.rodadas[a.rodada]; events.push({ type: 'socorro' });
  if (!a.ajudas.some(x => x.r === id)) a.ajudas.push({ r: id, quem: s[0].match(/^@(\w+)/)[1] }); // quem falou pelo detetive: o final cobra isso
  sujaRodada();
  const n = a.ajudas.length; vence(n === 1 ? [...s, A.avisoAjuda] : n === tune.endContested ? [...s, A.avisoContestado] : s);
}
/** 'confessa' se Gaspar não errou nem foi socorrido; 'contestado' com ajuda em quase tudo ou erro demais; 'calado' no resto. */
function finalDaAcusacao() {
  const n = state.accuse ? state.accuse.ajudas.length : 0, f = state.accuse ? state.accuse.falhas : 0;
  const id = n >= tune.endContested || f >= tune.endContestedErr ? 'contestado' : n || f >= tune.endSilentErr ? 'calado' : 'confessa';
  return { id, ...A.finais[id], falta: state.accuse && state.accuse.semProva ? 'Faltou uma prova no seu caderno.' : '', custo: (id === 'contestado' && n ? A.custo[state.accuse.ajudas[n - 1].quem] : '') || '', erros: !f ? '' : f === 1 ? 'Você errou uma vez diante da sala.' : `Você errou ${f} vezes diante da sala.` };
}

/** Tudo escuro por um instante; quando a luz volta, Rafael está na escada e Tonico na frente dele. */
function apagaTudo(depois) {
  const a = state.accuse; a.escuro = 1.7; a.depois = depois; $('fade').style.opacity = 1; SFX.thunder(true); SFX.creak();
}
function encerraAcusacao() { cv = null; state.mode = null; show('conversa', false); showEnd(); }
function resumoDaAcusacao() {
  const n = state.accuse ? state.accuse.primeiras : 0, r = A.resumo;
  return n === A.rodadas.length ? r.todas : n ? r.varias.replace('{n}', n) : r.nenhuma;
}
function accuseTick(dt) {
  const a = state.accuse; if (!a) return;
  if (a.escuro > 0) {
    const antes = a.escuro; a.escuro -= dt;
    if (antes > 0.8 && a.escuro <= 0.8) { a.fuga = true; poeEm(A.acusado, A.fuga[A.acusado]); poeEm('tonico', A.fuga.tonico); $('fade').style.opacity = 0; }
    if (a.escuro <= 0) { const d = a.depois; a.depois = null; if (d) d(); }
    return;
  }
  if (a.fuga || a.rodada < 0) return;
  // a posição de Rafael é o placar: 1 = encurralado na estante, -1 = cara a cara com Gaspar
  a.lado += (a.alvoLado - a.lado) * Math.min(1, dt * 1.6);
  const [x0, z0] = A.lugares[A.acusado], [x1, z1] = a.lado >= 0 ? A.recuo : A.avanco, k = Math.abs(a.lado);
  people[A.acusado].position.set(lerp(x0, x1, k), 0, lerp(z0, z1, k));
  const perto = Math.max(0, a.lado); player.x = lerp(A.detetive.x, A.detetivePerto.x, perto); player.z = lerp(A.detetive.z, A.detetivePerto.z, perto);
}
