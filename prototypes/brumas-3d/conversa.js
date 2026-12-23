// PROTOTYPE - NOT FOR PRODUCTION
// Conversas: a câmera chega perto, a fala aparece aos poucos e o jogador escolhe o que
// perguntar ou qual pista mostrar. Os textos ficam em cases/*.conversas.js.
'use strict';

let cv = null; // { sid, dados, quem, papel, alvo, fila, linha, letras, ops, menu, pendente, ... } enquanto conversa
const cvFeitas = new Set();   // perguntas de papo já feitas
const cvMostradas = new Set(); // 'pessoa:pista' já mostradas
const cvVisto = {};           // quantas vezes conversou com cada um
const POSES = { calmo: [0, 0, 0], recua: [-0.1, 0, -0.14], inclina: [0.13, 0, 0.1], nervoso: [0.03, 0, 0], vira: [0, 0.75, 0] }; // [inclinação, giro, avanço]
const COR_FIO = { rafael: '#8fa3bd', clarice: '#6fa588', otavio: '#c08d5c', vicente: '#b5b1a6', marina: '#b184aa', tonico: '#c29a5e' }; // o fio da caixa e o nome
const FOV = camera.fov;
let luzLado = 0; // 0 = lampião na mão, 1 = luz lateral da conversa

/** O corpo reage: inclina, recua, treme ou vira conforme a pose da fala atual. */
function poseTick(id, fig, dt) {
  const nome = cv && cv.sid === id ? cv.pose : 'calmo', p = POSES[nome] || POSES.calmo, k = Math.min(1, dt * 5);
  fig.rotation.x += (p[0] - fig.rotation.x) * k; fig.rotation.y += (p[1] - fig.rotation.y) * k; fig.position.z += (p[2] - fig.position.z) * k;
  fig.rotation.z = nome === 'nervoso' ? Math.sin(state.t * 23) * 0.006 : fig.rotation.z * (1 - k);
}
function depoimentos(sid) { return C.talks.filter(t => t.suspect === sid && !isFound(t.id) && (!t.after || isFound(t.after))); }

function abreConversa(sid) {
  const dados = C.conversas[sid], s = susById[sid];
  cv = { sid, dados, quem: s ? s.name : 'Tonico', papel: s ? s.role : 'parceiro', alvo: sid === 'tonico' ? tonico : people[sid], fila: [], ops: [], pose: 'calmo', texto: '', letras: 0, nota: '', depois: null, pendente: false };
  state.mode = 'conversa'; closeBox(); unlockMouse(); down.clear();
  $('conversa').style.setProperty('--cor', COR_FIO[sid]); show('conversa'); show('bottom', false); show('cross', false); show('partner', false); show('hint', false); refreshLockTip();
  const oi = cvVisto[sid] ? dados.volta : dados.oi; cvVisto[sid] = (cvVisto[sid] || 0) + 1;
  events.push({ type: 'conversa', id: sid });
  fala(oi, menuPrincipal);
}
/** Põe linhas na fila; quando acabam, chama `depois`. */
function fala(linhas, depois, nota = '') { cv.fila = linhas.slice(); cv.depois = depois; cv.notaFinal = nota; cv.ops = []; $('cvOpcoes').innerHTML = ''; $('cvNota').textContent = ''; proxLinha(); }
function proxLinha() {
  const l = cv.fila.shift(); if (l == null) { const d = cv.depois; cv.depois = null; if (d) d(); return; }
  let texto = l, tipo = 'fala'; const g = /^\*(\w+)\*\s*(.*)$/.exec(l);
  if (g) { tipo = 'gesto'; cv.pose = g[1]; texto = g[2]; } else if (l.startsWith('> ')) { tipo = 'raul'; texto = l.slice(2); }
  cv.tipo = tipo; cv.texto = tipo === 'gesto' ? texto : `"${texto}"`; cv.letras = 0;
  $('cvQuem').className = tipo === 'raul' ? 'raul' : '';
  $('cvQuem').innerHTML = tipo === 'raul' ? 'Raul Viana' : `${esc(cv.quem)} <span>· ${esc(cv.papel)}</span>`;
  $('cvFala').className = tipo === 'gesto' ? 'gesto' : ''; $('cvFala').textContent = '';
  if (!cv.fila.length && cv.notaFinal) { $('cvNota').textContent = cv.notaFinal; cv.notaFinal = ''; }
  $('cvMais').textContent = 'E, Enter ou clique para continuar';
}
function avancaFala() {
  if (!cv || cv.ops.length) return;
  if (cv.letras < cv.texto.length) { cv.letras = cv.texto.length; $('cvFala').textContent = cv.texto; return; }
  proxLinha();
}
function opcoes(ops) {
  cv.ops = ops; $('cvMais').textContent = '';
  const el = $('cvOpcoes'); el.innerHTML = '';
  ops.forEach((o, i) => { const b = document.createElement('button'); b.className = 'op ' + (o.cls || ''); b.innerHTML = `<i>${i < 9 ? i + 1 : '·'}</i>${esc(o.rotulo)}`; b.onclick = () => { b.blur(); o.faz(); }; el.appendChild(b); });
  el.scrollTop = 0;
}
function menuPrincipal() {
  const { sid, dados } = cv, ops = [];
  for (const t of depoimentos(sid)) ops.push({ rotulo: dados.falas[t.id].p, cls: 'nova', faz: () => depoe(t) });
  const papo = dados.papo.filter(p => !p.depois || isFound(p.depois));
  for (const p of papo.filter(p => !cvFeitas.has(p.id))) ops.push({ rotulo: p.p, faz: () => { cvFeitas.add(p.id); SFX.toque(); fala(['> ' + p.p, ...p.l], menuPrincipal); } });
  if (state.found.some(id => clueById[id])) ops.push({ rotulo: 'Mostrar uma pista...', faz: menuPistas });
  const ouvidas = C.talks.filter(t => t.suspect === sid && isFound(t.id)).map(t => ({ p: dados.falas[t.id].p, l: dados.falas[t.id].l })).concat(papo.filter(p => cvFeitas.has(p.id)));
  if (ouvidas.length) ops.push({ rotulo: 'Voltar a um assunto...', cls: 'feita', faz: () => menuRepete(ouvidas) });
  ops.push({ rotulo: 'Encerrar a conversa (Esc)', cls: 'feita', faz: despede });
  opcoes(ops);
}
function menuRepete(lista) { opcoes(lista.map(q => ({ rotulo: q.p, faz: () => fala(['> ' + q.p, ...q.l], menuPrincipal) })).concat({ rotulo: 'Voltar', cls: 'feita', faz: menuPrincipal })); }
function menuPistas() {
  const ids = state.found.filter(id => clueById[id]).reverse();
  opcoes([{ rotulo: 'Voltar', cls: 'feita', faz: menuPrincipal }].concat(ids.map(id => ({ rotulo: clueById[id].name, cls: cvMostradas.has(cv.sid + ':' + id) ? 'feita' : '', faz: () => mostraPista(id) }))));
}
/** O depoimento vira ficha no caderno assim que a conversa chega nele. */
function depoe(t) {
  SFX.toque(); addFound(t.id); cv.pendente = true;
  const f = cv.dados.falas[t.id]; fala(['> ' + f.p, ...f.l], () => { SFX.write(); menuPrincipal(); }, 'Anotado no caderno: ' + t.name);
}
/** Mostrar a pista certa abre o depoimento ligado a ela; senão, a pessoa só reage. */
function mostraPista(id) {
  const { sid, dados } = cv; cvMostradas.add(sid + ':' + id); events.push({ type: 'mostra', sid, id });
  const t = depoimentos(sid).find(t => t.after === id); if (t) { depoe(t); return; }
  SFX.toque(); const abre = '*calmo* Você mostra: ' + clueById[id].name + '.';
  const r = dados.mostra[id] || (sid === 'tonico' && C.partner[id] && [C.partner[id]]);
  if (r) { fala([abre, ...r], menuPrincipal); return; }
  cv.nada = ((cvVisto[sid + ':nada'] || 0) + 1); cvVisto[sid + ':nada'] = cv.nada;
  fala([abre, ...dados.nada[(cv.nada - 1) % dados.nada.length]], menuPrincipal);
}
function despede() { fala([cv.dados.tchau], fechaConversa); }
function fechaConversa() {
  if (!cv) return; const pend = cv.pendente; cv = null; state.mode = null;
  show('conversa', false); show('bottom'); show('cross'); if (state.partnerT > 0) show('partner');
  if (pend) afterFind(); else refreshHud();
  if (scene === 'play') lockMouse(); refreshLockTip();
}
function teclaConversa(code) {
  if (code === 'Escape') { fechaConversa(); return; }
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  if (n && cv.ops[n[1] - 1]) { cv.ops[n[1] - 1].faz(); return; }
  if (code === 'KeyE' || code === 'Enter' || code === 'Space') avancaFala();
}
function conversaTick(dt) {
  const fov = cv ? tune.talkFov : FOV;
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix(); }
  hand.visible = !cv;
  // meia-luz: o lampião vai para o lado e metade do rosto fica na sombra (rostos só em silhueta)
  luzLado += ((cv ? 1 : 0) - luzLado) * Math.min(1, dt * 5);
  lantern.position.set(lerp(0.25, -1.0, luzLado), lerp(-0.25, 0.35, luzLado), lerp(-0.1, -1.25, luzLado));
  lanternTarget.position.set(lerp(0.05, 0.15, luzLado), lerp(-0.15, -0.35, luzLado), lerp(-3, -2.2, luzLado));
  handLight.position.set(lerp(0.2, -0.95, luzLado), lerp(-0.2, 0.25, luzLado), lerp(-0.3, -1.2, luzLado));
  if (!cv) return;
  // olhar para o rosto; o rosto fica acima da caixa de texto
  const a = cv.alvo.position, dx = a.x - player.x, dz = a.z - player.z, dist = Math.hypot(dx, dz) || 1, alt = cv.sid === 'tonico' ? 0.95 : 1.33;
  let d = Math.atan2(-dx, -dz) - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  player.yaw += d * Math.min(1, dt * 5); player.pitch += (Math.atan2(alt - EYE, dist) - player.pitch) * Math.min(1, dt * 5);
  if (!cv.ops.length && cv.letras < cv.texto.length) {
    const antes = Math.floor(cv.letras); cv.letras = Math.min(cv.texto.length, cv.letras + dt * tune.talkSpeed); const agora = Math.floor(cv.letras);
    if (agora > antes) { $('cvFala').textContent = cv.texto.slice(0, agora); if (cv.tipo !== 'gesto' && Math.floor(agora / 3) > Math.floor(antes / 3)) SFX.voz(cv.tipo === 'raul' ? 108 : cv.dados.voz); }
  }
}
