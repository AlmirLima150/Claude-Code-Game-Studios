// PROTOTYPE - NOT FOR PRODUCTION
// Opções e acessibilidade: som, tamanho do texto, brilho, menos movimento, relâmpagos e avisos que
// ficam na tela. Também a navegação por teclado (setas e Enter) em qualquer tela com botões.
'use strict';

const TEXTO_BASE = TOQUE ? 17 : 20; // tamanho do texto a 100%, em px lógicos
const calmoDeInicio = matchMedia('(prefers-reduced-motion: reduce)').matches;
const opc = { texto: 1, brilho: 1, menosMov: calmoDeInicio, avisosFicam: true };
const emPassos = (v, d, c) => Math.max(c.min, Math.min(c.max, Math.round((v + d * c.step) * 100) / 100));
const mudaTexto = d => { opc.texto = emPassos(opc.texto, d, CONFIG.textScale); };
const mudaBrilho = d => { opc.brilho = emPassos(opc.brilho, d, CONFIG.brightness); };
const pct = v => Math.round(v * 100) + '%';

// cada linha: nome, para que serve, o valor de agora e o que muda; "passo" ganha menos e mais
const LINHAS = [
  { nome: 'Som', diz: 'Chuva, passos, trovões e vozes.', valor: () => muted ? 'Desligado' : 'Ligado', troca: () => setMuted(!muted) },
  { nome: 'Tamanho do texto', diz: 'Vale para falas, pistas, caderno e avisos.', valor: () => pct(opc.texto), passo: mudaTexto },
  { nome: 'Brilho', diz: 'Aumente se a casa estiver escura demais.', valor: () => pct(opc.brilho), passo: mudaBrilho },
  { nome: 'Movimento', diz: 'Menos: a câmera não balança nem desliza.', valor: () => opc.menosMov ? 'Menos' : 'Normal', troca: () => { opc.menosMov = !opc.menosMov; } },
  { nome: 'Relâmpagos', diz: 'O clarão que pisca na tela.', valor: () => flashOn ? 'Sim' : 'Não', troca: () => { flashOn = !flashOn; } },
  { nome: 'Avisos', diz: 'As falas de Tonico, as dicas e os avisos.', valor: () => opc.avisosFicam ? 'Ficam até eu fechar' : 'Somem sozinhos', troca: () => { opc.avisosFicam = !opc.avisosFicam; if (!opc.avisosFicam) avisosSomem(); } },
  { nome: 'Ensinar os controles', diz: 'As instruções curtas durante o jogo.', valor: () => licaoAcabou() ? 'Mostrar de novo' : 'Não mostrar', troca: () => { state.licao = licaoAcabou() ? 0 : LICOES.length; } },
];
function aplicaOpcoes() {
  const r = document.documentElement.style; r.setProperty('--txt', TEXTO_BASE * opc.texto + 'px'); r.setProperty('--esc', opc.texto);
  document.body.classList.toggle('menosMov', opc.menosMov);
}
function renderOpcoes() {
  $('opLista').innerHTML = LINHAS.map((l, i) => `<div class="opl"><div><b>${l.nome}</b><span>${l.diz}</span></div>` + (l.passo
    ? `<div class="opv"><button class="btn" data-op="${i}" data-d="-1" aria-label="Menos ${l.nome.toLowerCase()}">Menos</button><i>${l.valor()}</i><button class="btn" data-op="${i}" data-d="1" aria-label="Mais ${l.nome.toLowerCase()}">Mais</button></div>`
    : `<div class="opv"><button class="btn" data-op="${i}">${l.valor()}</button></div>`) + '</div>').join('');
  $('opLista').querySelectorAll('[data-op]').forEach(b => b.onclick = () => {
    const l = LINHAS[b.dataset.op]; if (l.passo) l.passo(+b.dataset.d); else l.troca();
    aplicaOpcoes(); guardaAjustes(); SFX.toque(); renderOpcoes();
  });
}

// ---- avisos: ficam até o jogador fechar -----------------------------------------------------------
const duracao = sec => opc.avisosFicam ? Infinity : sec;
function avisosSomem() { state.partnerT = Math.min(state.partnerT, 6); state.hintT = Math.min(state.hintT || 0, 6); if (state.banner) state.banner.sec = Math.min(state.banner.sec, 6); }
const temAviso = () => state.partnerT > 0 || state.hintT > 0 || !!state.banner;
function fechaPartner() { state.partnerT = 0; show('partner', false); }
function fechaDica() { state.hintT = 0; show('hint', false); }
function fechaBanner() { state.banner = null; show('banner', false); }
function fechaAvisos() { fechaPartner(); fechaDica(); fechaBanner(); }

// ---- setas andam pelos botões, Enter ou E aperta ---------------------------------------------------
/** A tela com botões que está na frente agora. */
function telaDeBotoes() {
  if (state.panel) return $(state.panel); if (cv && cv.ops.length) return $('cvOpcoes');
  if (scene === 'historia') return $('historia');
  return scene === 'title' ? $('title') : scene === 'intro' ? $('intro') : scene === 'results' ? $('end') : null;
}
const botoesDe = el => [...el.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent);
/** Vai para o botão mais perto na direção da seta; sem nenhum ali, rola a página. */
function navega(code) {
  const el = telaDeBotoes(), dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[code]; if (!el || !dir) return false;
  const bs = botoesDe(el), de = document.activeElement;
  if (!bs.includes(de)) { const corpo = el.querySelector('.pbody'), b = bs.find(b => corpo && corpo.contains(b)) || bs[0]; if (b) b.focus(); return true; }
  const r = de.getBoundingClientRect(); let melhor = null, menor = 1e9;
  for (const b of bs) {
    if (b === de) continue; const q = b.getBoundingClientRect();
    const frente = dir[0] ? (dir[0] > 0 ? q.left - r.right : r.left - q.right) : (dir[1] > 0 ? q.top - r.bottom : r.top - q.bottom); if (frente < -3) continue;
    const lado = dir[0] ? Math.max(0, q.top - r.bottom, r.top - q.bottom) * 4 + Math.abs(q.top + q.bottom - r.top - r.bottom) / 2 : Math.max(0, q.left - r.right, r.left - q.right) * 2 + Math.abs(q.left - r.left) / 2;
    const custo = frente + lado; if (custo < menor) { menor = custo; melhor = b; }
  }
  if (melhor) { melhor.focus({ preventScroll: true }); melhor.scrollIntoView({ block: 'nearest' }); }
  else { const c = el.querySelector('.pbody'); if (c) c.scrollBy(0, dir[1] * 90); }
  return true;
}
/** Aperta o botão em foco e, se a tela se redesenhar, devolve o foco ao mesmo lugar. */
function apertaFoco() {
  const el = telaDeBotoes(), b = document.activeElement; if (!el || !el.contains(b) || b.tagName !== 'BUTTON') return false;
  const i = botoesDe(el).indexOf(b); b.click();
  if (telaDeBotoes() === el && !el.contains(document.activeElement)) { const n = (scene === 'historia' && el.querySelector('.segue:not([disabled])')) || botoesDe(el)[i]; if (n) n.focus(); }
  return true;
}

$('bOpcoes').onclick = () => openPanel('opcoes');
{ // na abertura também: quem precisa de letra grande precisa dela antes de começar
  const b = document.createElement('button'); b.className = 'btn big'; b.id = 'bOpcoes2'; b.textContent = 'Opções'; b.onclick = () => openPanel('opcoes'); $('bCtl').after(b);
  $('ctl').innerHTML = [['W, A, S, D', 'andar (Shift corre)'], ['Mouse ou setas', 'olhar em volta'], ['E ou clique', 'examinar, falar e juntar pistas'], ['Arrastar ou setas', 'girar a pista na mão'], ['C, P e Tab', 'caderno, planta e o caso'], ['H, X e O', 'dica, fechar avisos e opções'], ['Setas e Enter', 'escolher botões sem o mouse']].map(([a, d]) => `<b>${a}</b><span>${d}</span>`).join('');
}
$('tools').addEventListener('click', ev => { if (ev.target.blur) ev.target.blur(); }); // senão o Enter apertaria o botão de novo
for (const [id, f] of [['partner', fechaPartner], ['hint', fechaDica], ['banner', fechaBanner]]) $(id).addEventListener('click', f);
