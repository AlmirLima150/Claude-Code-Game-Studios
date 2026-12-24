// PROTOTYPE - NOT FOR PRODUCTION
// Ligar pistas: o jogador tira uma pista do caderno, anda com ela na mão e a encosta em outro
// objeto (ou mostra a uma pessoa). Quando uma explica a outra, Gaspar entende um pedaço da noite
// e algo na casa muda. As ligações ficam em C.ligacoes; as partes do caso, em C.blocks (cases/*.js).
'use strict';

const ligPorId = Object.fromEntries(C.ligacoes.map(l => [l.id, l]));
const daParte = b => C.ligacoes.filter(l => l.parte === b.id);
const tem = l => ids => ids.some(id => l.includes(id));
/** A pista `id` e o conjunto `ids` são os dois lados desta ligação? */
const casa = (l, id, ids) => (l.a.includes(id) && tem(l.b)(ids)) || (l.b.includes(id) && tem(l.a)(ids));
/** O jogador já tem os dois lados no caderno? */
const pronta = l => !ligou(l.id) && l.a.some(isFound) && (l.b.some(isFound) || (l.pessoa && isFound(l.pessoa.sabe))) && (l.pede || []).every(isFound);
/** A pergunta aparece quando a primeira pista dela aparece. */
const levantada = l => ligou(l.id) || [...l.a, ...l.b, ...(l.pessoa ? [l.pessoa.sabe] : [])].some(isFound);
const ligacaoDaVez = () => C.ligacoes.find(pronta);
const podeAcusar = () => state.solved.size === C.blocks.length && isFound('passagem');

// ---- a pista na mão --------------------------------------------------------------------------------
const mao = new THREE.Group(); camera.add(mao);
let naMao = null; // { id, mod } enquanto há uma pista na mão
/** Tira a pista do caderno e põe na mão esquerda, do tamanho de um objeto que se carrega. */
function pega(id) {
  largaModelo();
  const mod = MODELOS[C.exames[id].m](), caixa = new THREE.Box3().setFromObject(mod.g), t = caixa.getSize(new THREE.Vector3()), c = caixa.getCenter(new THREE.Vector3());
  const eixo = new THREE.Group(); mod.g.position.sub(c); eixo.add(mod.g); eixo.scale.setScalar(tune.carrySize / Math.max(t.x, t.y, t.z)); eixo.rotation.set(mod.inc[0], mod.inc[1] + 0.25, 0);
  eixo.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; } });
  mao.add(eixo); naMao = { id, mod }; state.levando = id;
  $('naMaoNome').textContent = clueById[id].name; show('naMao'); $('banner').classList.add('menor'); SFX.page(); events.push({ type: 'pega', id });
}
function largaModelo() { if (!naMao) return; mao.clear(); descartaModelo(naMao.mod.g); naMao = null; }
function guarda1() { if (!state.levando) return; largaModelo(); state.levando = null; show('naMao', false); SFX.page(); }
/** Do caderno ou do exame direto para a mão, já de volta à casa. */
function levar(id) {
  if (exame) { exame.volta = false; fechaExame(); } if (state.panel) closeAll();
  state.juntaErros[id] = 0; pega(id); refreshHud();
}
function maoTick() {
  if (!naMao) return;
  mao.visible = !cv && scene === 'play';
  mao.position.set(-0.36 - Math.cos(player.bob * 0.5) * 0.005, (TOQUE ? -0.09 : -0.2) + Math.sin(player.bob * 0.5 + 1) * 0.006, -0.72);
}

// ---- encostar uma na outra ------------------------------------------------------------------------
/** O que a mira oferece com uma pista na mão; null = o gesto normal (examinar, falar, abrir). */
function juntarCom(o) {
  const d = o.userData; if (!state.levando || d.tonico) return null;
  if (d.suspect) return { pessoa: d.suspect, rotulo: `Mostrar a ${susById[d.suspect].name}` };
  if (d.action && !d.clues.length) return null;
  if (d.clues.some(id => available(clueById[id]) && !isFound(id))) return null; // primeiro se examina
  const ids = d.clues.filter(isFound); if (!ids.length) return null;
  return ids.includes(state.levando) ? { devolve: true, rotulo: 'Devolver ao lugar' } : { ids, rotulo: `Juntar com: ${ids.length === 1 ? entry(ids[0]).name : d.label}` };
}
const jaTentou = new Set(); // 'pista na mão|pistas do objeto' que já não combinaram
function encosta(j) {
  const id = state.levando;
  if (j.devolve) { guarda1(); return; }
  if (j.pessoa) { abreConversa(j.pessoa, id); return; }
  const l = C.ligacoes.find(l => casa(l, id, j.ids) && !ligou(l.id));
  if (l) { const falta = (l.pede || []).find(p => !isFound(p)); if (falta) { SFX.toque(); say(l.falta); return; } liga(l, id, j.ids.find(x => l.a.includes(x) || l.b.includes(x))); return; }
  jaTentou.add(id + '|' + j.ids.join()); promptAtual = ''; erra(id, j.ids);
}
/** Não combina: Tonico comenta; perto do certo, ele sente; insistindo, Gaspar guarda a pista. */
function erra(id, ids) {
  const T = C.juntar, n = state.juntaErros[id] = (state.juntaErros[id] || 0) + 1; events.push({ type: 'junta', id, ids, certo: false }); SFX.wrong();
  const lados = l => [...l.a, ...l.b];
  if (C.ligacoes.some(l => ligou(l.id) && casa(l, id, ids))) { say(T.jaFoi); return; }
  if (n >= tune.joinMiss) { guarda1(); say(T.forcando); return; }
  let certa = null; // a pista do par que entra numa resposta aberta, venha ela na mão ou do outro lado
  for (const b of C.blocks) {
    const t = daParte(b).filter(l => !ligou(l.id)).flatMap(lados), serve = x => t.includes(x) || (T.perto[x] || []).includes(b.id);
    const outro = ids.find(serve); if (serve(id) && outro) { certa = t.includes(id) ? id : t.includes(outro) ? outro : null; if (certa) break; }
  }
  say(certa ? T.quase[n % T.quase.length].replace('{pista}', entry(certa).name) : T.nada[state.nadas++ % T.nada.length]);
}
/** Ligação que esta pista faz com o que a pessoa contou. */
function ligacaoCom(sid, id) { return C.ligacoes.find(l => !ligou(l.id) && l.pessoa && l.pessoa.quem === sid && l.a.includes(id) && isFound(l.pessoa.sabe)); }

/** Gaspar entende: as duas fotos se juntam, a cena da noite passa e a casa muda. */
function liga(l, id, outra) {
  guarda1(); state.ligadas.push(l.id); state.lastFind = state.t; events.push({ type: 'liga', id: l.id });
  const b = C.blocks.find(b => b.id === l.parte);
  if (daParte(b).every(x => ligou(x.id))) { state.solved.add(b.id); state.maskFall.push({ piece: state.solved.size - 1, t: 0 }); }
  state.mode = 'liga'; unlockMouse(); down.clear(); flash = 0.8; SFX.eureka(); setTimeout(() => SFX.thunder(false), 500);
  $('ligaFotos').innerHTML = [id, outra].map(x => `<figure class="${clueById[x] ? '' : 'gente'}"><img src="${fotoDe(x)}" alt=""><figcaption>${esc(clueById[x] ? entry(x).name : susById[talkById[x].suspect].name)}</figcaption></figure>`).join('');
  $('ligaVisao').textContent = l.visao; $('ligaFrase').textContent = l.frase; $('ligaAbre').textContent = l.abre;
  $('ligaMais').textContent = semTeclas('Continuar (E)');
  ['bottom', 'cross', 'partner', 'hint', 'prompt'].forEach(e => show(e, false)); show('liga'); refreshLockTip();
}
function fechaLiga() {
  state.mode = null; show('liga', false); show('bottom'); show('cross'); refreshHud(); applyAct();
  if (state.solved.size === C.blocks.length) say('Acabou, né? Você já sabe tudo. Chama todo mundo, Gaspar. Eu fico perto da porta.');
  if (scene === 'play') lockMouse(); refreshLockTip();
}

// ---- o jogador descobre que pode ligar -----------------------------------------------------------
function contaLigacoes() {
  $('bSolve').classList.toggle('pulse', podeAcusar()); $('bNotes').classList.toggle('pulse', !state.ligadas.length && !!ligacaoDaVez() && !state.levando);
}
function avisaLigacao() {
  if (state.mode || state.panel || state.box) return;
  const novas = C.ligacoes.filter(l => pronta(l) && !state.prontas.includes(l.id)); if (!novas.length) return;
  state.prontas.push(...novas.map(l => l.id)); refreshHud(); // um comentário por vez, uma só vez por pergunta
  say(state.avisadas ? C.juntar.pronta.replace('{q}', novas[0].q) : C.juntar.primeira); state.avisadas = 1; // o passo a passo fica em aprender.js
}
/** Dica em três níveis para uma ligação que já dá para fazer. */
function dicaDeLigacao(l, nivel) {
  const id = l.a.find(isFound), outra = l.b.find(isFound), gente = l.pessoa && isFound(l.pessoa.sabe) && susById[l.pessoa.quem];
  const onde = gente ? `${gente.name}, em ${roomById[gente.room].name}` : `${clueById[outra].name}, em ${clueById[outra].door || roomById[clueById[outra].room].name}`;
  if (nivel === 1) return `Duas pistas do seu caderno já se explicam. Pense nisto: ${l.q}`;
  if (nivel === 2) return `Pegue esta no Caderno: ${clueById[id].name}. O que mais na casa fala da mesma coisa?`;
  return `Leve ${clueById[id].name} até ${onde}.`;
}

// ---- o quadro do caso -----------------------------------------------------------------------------
function renderSolve() {
  const n = state.ligadas.length, total = C.ligacoes.length, el = $('blocks');
  $('solveNota').textContent = `Para responder, pegue uma pista no Caderno, leve até a outra que explica ela e encoste. Respondidas: ${n} de ${total}.`;
  // com o caso fechado, o botão vem antes dos cartões: à vista no celular e sem tampar texto
  let h = '<div class="casos">';
  const fecho = state.solved.size !== C.blocks.length ? '' : podeAcusar() ? (provasEmFalta().length
    ? `<p class="acusar">Ainda falta uma prova para a acusação. Sem ela, o culpado não vai confessar. Feche para continuar investigando (a Dica ajuda) ou acuse assim mesmo.</p><button class="btn big acusar" id="bAcusar">Acusar mesmo assim</button>`
    : `<button class="btn big forte acusar" id="bAcusar">${semTeclas('Reunir todos e acusar (Enter)')}</button>`) : '<p class="acusar">Falta achar como a estante da biblioteca abre. Volte lá com a vela.</p>';
  if (fecho) h += `<div class="fecho">${fecho}</div>`;
  for (const b of [...C.blocks].sort((x, y) => x.por - y.por)) {
    h += `<div class="caso ${state.solved.has(b.id) ? 'ok' : ''}"><b>${esc(b.title)}</b>`;
    for (const l of daParte(b)) h += ligou(l.id) ? `<p class="sabe">✓ ${esc(l.frase)}</p>` : levantada(l) ? `<p class="duvida">${esc(l.q)}</p>` : '<p class="nada">Procure mais pistas.</p>';
    h += '</div>';
  }
  h += '</div>';
  el.innerHTML = h; if ($('bAcusar')) $('bAcusar').onclick = () => finish();
  el.parentNode.scrollTop = 0; drawMask($('maskCanvas'), state.solved.size, false);
}
/** Com prova faltando, acusar só por clique: Enter não passa por cima do aviso. */
function teclaSolucao(code) { if (code === 'Enter' && $('bAcusar') && !provasEmFalta().length) { $('bAcusar').click(); return true; } return false; }

/** Casos salvos antes da versão 0.7: as partes resolvidas viram ligações feitas. */
function arrumaLigacoes() {
  state.ligadas = state.ligadas.filter(id => ligPorId[id]);
  for (const b of C.blocks) if (state.solved.has(b.id)) for (const l of daParte(b)) if (!ligou(l.id)) state.ligadas.push(l.id);
}
$('naMaoAjuda').textContent = 'Leve até o que explica ela. ' + (TOQUE ? 'Toque aqui para guardar.' : 'G guarda.');
$('liga').onclick = () => fechaLiga(); $('naMao').onclick = () => guarda1(); $('exLevar').onclick = () => levar(exame.id);
