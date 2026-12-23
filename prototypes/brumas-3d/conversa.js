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
function depoimentos(sid) { return C.talks.filter(t => t.suspect === sid && !isFound(t.id) && (!t.after || sabe(t.after))); }

function abreConversa(sid, comPista) {
  const dados = C.conversas[sid];
  cv = { sid, dados, fila: [], ops: [], pose: 'calmo', texto: '', letras: 0, nota: '', depois: null, pendente: false };
  state.mode = 'conversa'; closeBox(); unlockMouse(); down.clear();
  trocaQuem(sid); show('conversa'); show('bottom', false); show('cross', false); show('partner', false); show('hint', false); refreshLockTip();
  const oi = cvVisto[sid] ? dados.volta : dados.oi; cvVisto[sid] = (cvVisto[sid] || 0) + 1;
  events.push({ type: 'conversa', id: sid });
  if (comPista) { guarda1(); mostraPista(comPista); return; }
  fala(oi, menuPrincipal);
}
/** Quem está falando: nome, voz, cor do fio e para onde a câmera olha. */
function trocaQuem(sid) {
  const s = susById[sid]; Object.assign(cv, { sid, dados: C.conversas[sid], quem: s ? s.name : 'Tonico', papel: s ? s.role : 'parceiro', alvo: sid === 'tonico' ? tonico : people[sid], ponto: null, pose: 'calmo' });
  $('conversa').style.setProperty('--cor', COR_FIO[sid]);
}
/** Põe linhas na fila; quando acabam, chama `depois`. */
function fala(linhas, depois, nota = '') { cv.fila = linhas.slice(); cv.depois = depois; cv.notaFinal = nota; cv.ops = []; $('cvOpcoes').innerHTML = ''; $('cvNota').textContent = ''; proxLinha(); }
function proxLinha() {
  let l = cv.fila.shift(); if (l == null) { const d = cv.depois; cv.depois = null; if (d) d(); return; }
  if (typeof l === 'object') { // só na acusação: olhar um objeto, tocar um som ou apagar a luz
    if (l.som) SFX[l.som]();
    if (l.olha) { if (people[l.olha]) trocaQuem(l.olha); else cv.ponto = pontoDe(l.olha); }
    if (l.apaga) { cv.texto = ''; $('cvFala').textContent = ''; apagaTudo(proxLinha); return; }
    proxLinha(); return;
  }
  const troca = /^@(\w+) (.*)$/.exec(l); if (troca) { trocaQuem(troca[1]); l = troca[2]; }
  let texto = l, tipo = 'fala'; const g = /^\*(\w+)\*(:?)\s*(.*)$/.exec(l); // "*pose* gesto narrado" ou "*pose*: fala dita com a pose"
  if (g) { cv.pose = g[1]; texto = g[3]; if (!g[2]) tipo = 'gesto'; } else if (l.startsWith('> ')) { tipo = 'detetive'; texto = l.slice(2); }
  cv.tipo = tipo; cv.texto = tipo === 'gesto' ? texto : `"${texto.replace(/"([^"]*)"/g, '‘$1’')}"`; cv.letras = 0;
  $('cvQuem').className = tipo === 'detetive' ? 'detetive' : '';
  $('cvQuem').innerHTML = tipo === 'detetive' ? 'Gaspar Nogueira' : `${esc(cv.quem)} <span>· ${esc(cv.papel)}</span>`;
  $('cvFala').className = tipo === 'gesto' ? 'gesto' : ''; $('cvFala').textContent = '';
  if (!cv.fila.length && cv.notaFinal) { $('cvNota').textContent = cv.notaFinal; cv.notaFinal = ''; }
  $('cvMais').textContent = TOQUE ? 'Toque para continuar' : 'E, Enter ou clique para continuar';
}
function avancaFala() {
  if (!cv || cv.ops.length || (state.accuse && state.accuse.escuro > 0)) return;
  if (cv.letras < cv.texto.length) { cv.letras = cv.texto.length; $('cvFala').textContent = cv.texto; return; }
  proxLinha();
}
function opcoes(ops) {
  cv.ops = ops; $('cvMais').textContent = '';
  const el = $('cvOpcoes'); el.innerHTML = '';
  ops.forEach((o, i) => { const b = document.createElement('button'); b.className = 'op ' + (o.cls || ''); b.innerHTML = `<i>${i < 9 ? i + 1 : '·'}</i>${esc(o.rotulo)}`; b.onclick = () => { b.blur(); o.faz(); }; el.appendChild(b); });
  el.scrollTop = 0;
}
function pontoDe(nome) { const o = interactables.find(i => i.userData.label === nome); return o ? new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()) : null; }
function menuPrincipal() {
  const { sid, dados } = cv, ops = [];
  for (const t of depoimentos(sid)) ops.push({ rotulo: dados.falas[t.id].p, cls: 'nova', faz: () => depoe(t) });
  const papo = dados.papo.filter(p => !p.depois || isFound(p.depois));
  for (const p of papo.filter(p => !cvFeitas.has(p.id))) ops.push({ rotulo: p.p, faz: () => { cvFeitas.add(p.id); SFX.toque(); fala(['> ' + p.p, ...p.l], menuPrincipal); } });
  if (state.found.some(id => clueById[id])) ops.push({ rotulo: 'Mostrar uma pista...', faz: () => menuPistas() });
  const ouvidas = C.talks.filter(t => t.suspect === sid && isFound(t.id)).map(t => ({ p: dados.falas[t.id].p, l: dados.falas[t.id].l })).concat(papo.filter(p => cvFeitas.has(p.id)));
  if (ouvidas.length) ops.push({ rotulo: 'Voltar a um assunto...', cls: 'feita', faz: () => menuRepete(ouvidas) });
  ops.push({ rotulo: semTeclas('Encerrar a conversa (Esc)'), cls: 'feita fim', faz: despede });
  opcoes(ops);
}
function menuRepete(lista) { opcoes(lista.map(q => ({ rotulo: q.p, faz: () => fala(['> ' + q.p, ...q.l], menuPrincipal) })).concat({ rotulo: 'Voltar', cls: 'feita', faz: menuPrincipal })); }
/** As pistas em páginas, da mais nova para a mais antiga: todas cabem na caixa e nas teclas 1 a 9. */
function menuPistas(pagina = 0) {
  const ids = state.found.filter(id => clueById[id]).reverse(), por = tune[TOQUE ? 'cluePageTouch' : 'cluePage'], paginas = Math.ceil(ids.length / por);
  const ops = ids.slice(pagina * por, (pagina + 1) * por).map(id => ({ rotulo: clueById[id].name, cls: cvMostradas.has(cv.sid + ':' + id) ? 'feita' : '', faz: () => mostraPista(id) }));
  if (paginas > 1) ops.push({ rotulo: `Mais pistas (${pagina + 1} de ${paginas})`, cls: 'nova', faz: () => menuPistas((pagina + 1) % paginas) });
  opcoes([{ rotulo: 'Voltar', cls: 'feita', faz: menuPrincipal }].concat(ops));
}
/** O depoimento vira ficha no caderno assim que a conversa chega nele. */
function depoe(t) {
  SFX.toque(); addFound(t.id); cv.pendente = true;
  const f = cv.dados.falas[t.id]; fala(['> ' + f.p, ...f.l], () => { SFX.write(); menuPrincipal(); }, 'Anotado no caderno: ' + t.name);
}
/** Mostrar a pista certa abre o depoimento ligado a ela; senão, a pessoa só reage. */
function mostraPista(id) {
  const { sid, dados } = cv; cvMostradas.add(sid + ':' + id); events.push({ type: 'mostra', sid, id });
  const lig = ligacaoCom(sid, id); if (lig) { fala(dados.liga[lig.id], () => { fechaConversa(); liga(lig, id, lig.pessoa.sabe); }); return; }
  const t = depoimentos(sid).find(t => t.after === id); if (t) { depoe(t); return; }
  SFX.toque(); const abre = '*calmo* Você mostra: ' + clueById[id].name + '.';
  const r = dados.mostra[id] || (sid === 'tonico' && C.partner[id] && [C.partner[id]]);
  if (r) { fala([abre, ...r], menuPrincipal); return; }
  cv.nada = ((cvVisto[sid + ':nada'] || 0) + 1); cvVisto[sid + ':nada'] = cv.nada;
  fala([abre, ...dados.nada[(cv.nada - 1) % dados.nada.length]], menuPrincipal);
}
/** Um depoimento do caderno, ouvido outra vez sem ir até a pessoa. */
function reouve(id) {
  const t = talkById[id], s = susById[t.suspect];
  openBox(s.name, t.lines.map(l => `<p>${esc(l)}</p>`).join(''), []); state.box = { volta: true };
  $('boxMore').textContent = TOQUE ? 'Toque para voltar ao caderno' : 'E, Enter ou clique para voltar ao caderno';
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
  const fov = cv ? tune.talkFov : scene === 'historia' ? tune.storyFov : FOV;
  const suave = opc.menosMov ? 1 : Math.min(1, dt * 5); // com menos movimento, a câmera corta em vez de deslizar
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov += (fov - camera.fov) * suave; camera.updateProjectionMatrix(); }
  hand.visible = !cv && scene !== 'historia';
  // meia-luz: o lampião vai para o lado e metade do rosto fica na sombra (rostos só em silhueta)
  luzLado += ((cv ? 1 : 0) - luzLado) * Math.min(1, dt * 5);
  lantern.position.set(lerp(0.25, -1.0, luzLado), lerp(-0.25, 0.35, luzLado), lerp(-0.1, -1.25, luzLado));
  lanternTarget.position.set(lerp(0.05, 0.15, luzLado), lerp(-0.15, -0.35, luzLado), lerp(-3, -2.2, luzLado));
  handLight.position.set(lerp(0.2, -0.95, luzLado), lerp(-0.2, 0.25, luzLado), lerp(-0.3, -1.2, luzLado));
  if (!cv) return;
  // olhar para o rosto; o rosto fica acima da caixa de texto
  const a = cv.ponto || cv.alvo.position, dx = a.x - player.x, dz = a.z - player.z, dist = Math.hypot(dx, dz) || 1, alt = cv.ponto ? cv.ponto.y : cv.sid === 'tonico' ? 0.95 : 1.33;
  let d = Math.atan2(-dx, -dz) - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  player.yaw += d * suave; player.pitch += (Math.atan2(alt - EYE, dist) - (TOQUE ? 0.07 : 0) - player.pitch) * suave; // no celular a caixa ocupa mais: o rosto sobe
  if (!cv.ops.length && cv.letras < cv.texto.length) {
    const antes = Math.floor(cv.letras); cv.letras = Math.min(cv.texto.length, cv.letras + dt * tune.talkSpeed); const agora = Math.floor(cv.letras);
    if (agora > antes) { $('cvFala').textContent = cv.texto.slice(0, agora); if (cv.tipo !== 'gesto' && Math.floor(agora / 3) > Math.floor(antes / 3)) SFX.voz(cv.tipo === 'detetive' ? 108 : cv.dados.voz); }
  }
}
