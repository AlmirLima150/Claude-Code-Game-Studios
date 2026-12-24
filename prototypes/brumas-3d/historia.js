// PROTOTYPE - NOT FOR PRODUCTION
// Cena de teste: "Peraí, Tonico!". Uma regra só: alguém conta uma coisa, e o jogador mostra a pista
// que prova ou desmente. Primeiro Tonico conta a noite, que acontece na biblioteca e se refaz do
// jeito certo; depois cada suspeito diz onde estava. Dá para ir pela história, começar pelo suspeito
// ("Já desconfio de alguém"), ir por eliminação ou pedir ajuda: os caminhos chegam ao mesmo lugar.
// Não há tempo para responder nem derrota. Os textos ficam em cases/*.historia.js.
'use strict';

const HT = C.historia;
let H = null; // o estado da cena enquanto ela roda (ver comecaHistoria)

// ---- o palco: a figura, o relógio na parede, as pegadas -------------------------------------------
const palco = new THREE.Group(); let vultoH = null, relogioH = null, pegadasH = [];
const OLHO = { sala: [5.5, 1.75], relogio: [4.35, 5.35] }; // de onde Gaspar assiste
const ENTRADA = [[0.95, 3.0], [2.2, 3.1], [2.95, 4.3], [2.95, 5.2]], AO_RELOGIO = [[2.95, 5.2], [2.5, 6.5]], SAIDA = [[2.5, 6.5], [2.95, 5.2], [2.9, 4.0], [2.2, 3.1], [0.95, 3.0]];
function montaPalco() {
  if (vultoH) return;
  vultoH = pessoa('coronel'); palco.add(vultoH); const malha = vultoH.children[0]; malha.renderOrder = 3; ajeitaChapeu(malha.geometry); // por cima das pegadas
  malha.userData.gente = malha.material; // de carne e osso
  malha.userData.fantasma = malha.material.map(m => { const n = m.clone(); n.transparent = true; n.opacity = 0.5; n.emissive = new THREE.Color(0x4a78c0); n.emissiveIntensity = 0.55; n.depthWrite = false; return n; });
  const mod = MODELOS.relogio(), g = new THREE.Group(); mod.g.scale.setScalar(0.62); g.add(mod.g); g.rotation.y = Math.PI; palco.add(g);
  const ponteiros = mod.g.children.filter(c => c.isGroup && Math.abs(c.position.y - 0.28) < 0.01); relogioH = { g, min: ponteiros[0], hora: ponteiros[1] };
  const marca = (lista, mat, w, h, x, z, ry) => { const m = chao(palco, mat, w, h, x, 0.02 + lista.length * 0.0004, z, ry); m.visible = false; lista.push(m); };
  const trilha = [...ENTRADA, AO_RELOGIO[1]]; let n = 0;
  percorre(trilha, 26, (x, z, a) => { const l = n++ % 2 ? 0.12 : -0.12; marca(pegadasH, P.pegada, 0.13, 0.29, x + Math.cos(a) * l, z - Math.sin(a) * l, a + Math.PI); });
  world.add(palco);
}
/** No modelo, o chapéu saiu um palmo para a frente da cabeça: acha a peça mais alta e recua. */
function ajeitaChapeu(geo) {
  const p = geo.attributes.position, ix = geo.index, pai = new Map(), k = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  const raiz = a => { while (pai.get(a) !== a) a = pai.get(a); return a; }, liga = (a, b) => { a = raiz(a); b = raiz(b); if (a !== b) pai.set(a, b); };
  for (let i = 0; i < p.count; i++) if (!pai.has(k(i))) pai.set(k(i), k(i));
  for (let i = 0; i < ix.count; i += 3) { const a = k(ix.getX(i)); liga(a, k(ix.getX(i + 1))); liga(a, k(ix.getX(i + 2))); }
  const pecas = new Map(); for (let i = 0; i < p.count; i++) { const q = raiz(k(i)); if (!pecas.has(q)) pecas.set(q, []); pecas.get(q).push(i); }
  for (const l of pecas.values()) if (l.some(i => p.getY(i) > 1.86)) for (const i of l) { p.setZ(i, p.getZ(i) - 0.2); p.setY(i, p.getY(i) - 0.03); }
  p.needsUpdate = true;
}
function percorre(pts, n, f) { for (let i = 0; i < n; i++) { const p = noCaminho(pts, (i + 0.5) / n); f(p.x, p.z, p.a); } }
/** Ponto e direção a uma fração k do caminho, com velocidade constante. */
function noCaminho(pts, k) {
  const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let r = Math.max(0, Math.min(1, k)) * d.reduce((a, b) => a + b, 0), i = 0;
  while (i < d.length - 1 && r > d[i]) r -= d[i++];
  const [a, b] = [pts[i], pts[i + 1]], q = d[i] ? r / d[i] : 0; return { x: lerp(a[0], b[0], q), z: lerp(a[1], b[1], q), a: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
function figura(modo, x, z, a, y = 0, op = 1) {
  const m = vultoH.children[0]; vultoH.visible = op > 0.01; vultoH.position.set(x, y, z); vultoH.rotation.y = a;
  m.material = modo === 'gente' && op >= 1 ? m.userData.gente : m.userData.fantasma; m.castShadow = modo === 'gente';
  for (const f of m.userData.fantasma) { f.opacity = op * (modo === 'gente' ? 1 : 0.5); f.emissiveIntensity = modo === 'gente' ? 0 : 0.55; }
}
const HORA_REAL = 32; // minutos depois das 23h quando a pessoa chega ao relógio: ela volta o ponteiro até 23h20
const passo = k => Math.abs(Math.sin(k * 40)) * 0.03; // gente sobe e desce ao andar; fantasma desliza
const suave = k => k * k * (3 - 2 * k), trecho = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
function ponteiros(min) { relogioH.min.rotation.z = -min / 60 * Math.PI * 2; relogioH.hora.rotation.z = -(11 + min / 60) / 12 * Math.PI * 2; } // sempre 23h e tantos
function naParede(queda = 0) { const q = queda * queda; relogioH.g.visible = queda < 1; relogio.visible = queda >= 1; relogioH.g.position.set(2.5, lerp(2.0, 0.5, q), 7.86 - 0.35 * q); relogioH.g.rotation.x = -q * 1.1; }
const ate = (lista, k) => lista.forEach((m, i) => { m.visible = i < k * lista.length; });
function limpaPalco() { figura('gente', 0, 0, 0, 0, 0); ponteiros(18); naParede(0); ate(pegadasH, 0); leaf.rotation.y = -Math.PI / 2; }

/** Cada parte tem duas versões da mesma cena: a do Tonico e a que aconteceu. k vai de 0 a 1. */
const CENAS = {
  poltrona: { dur: 2, olho: 'sala', olha: () => [3.9, 1.0, 4.4], conto() {} },
  entra: { dur: 4.5, olho: 'sala', olha: () => [vultoH.position.x, 1.2, vultoH.position.z],
    conto(k) { const q = suave(trecho(k, 0.1, 1)); figura('fantasma', lerp(8.7, 5.4, q), lerp(4, 4.75, q), -Math.PI / 2, 0.12 + Math.sin(k * 14) * 0.04, Math.min(1, k * 5)); },
    fato(k) { ponteiros(HORA_REAL); const p = noCaminho(ENTRADA, k); figura('gente', p.x, p.z, p.a, k < 1 ? passo(k) : 0); ate(pegadasH, k * 0.66); } },
  relogio: { dur: 5, olho: 'relogio', olha: () => [2.3, relogio.visible ? 1.1 : 1.55, 7.6],
    conto(k) { figura('fantasma', 1.35, 6.3, 0.75, 0.12 + Math.sin(k * 14) * 0.04); ponteiros(lerp(18, 20, trecho(k, 0, 0.4))); naParede(trecho(k, 0.62, 0.8)); relogioH.g.position.x += k > 0.4 && k < 0.62 ? Math.sin(k * 260) * 0.012 : 0; },
    fato(k) { const q = trecho(k, 0, 0.35), p = noCaminho(AO_RELOGIO, q); figura('gente', p.x, p.z - 0.05, q < 1 ? p.a : 0, q < 1 ? passo(q / 2) : 0); ate(pegadasH, 0.66 + q * 0.34); ponteiros(lerp(HORA_REAL, 20, suave(trecho(k, 0.4, 0.78)))); naParede(trecho(k, 0.86, 1)); } },
  some: { dur: 4.5, olho: 'sala', olha: () => [vultoH.position.x, 1.1, vultoH.position.z],
    conto(k) { naParede(1); figura('fantasma', 2.9, 3.6, 0.7, 0.12 + k * 0.25, 1 - suave(trecho(k, 0.35, 1))); },
    fato(k) { naParede(1); ate(pegadasH, 1); const p = noCaminho(SAIDA, k); figura('gente', p.x, p.z, p.a, passo(k * 1.4), 1 - trecho(k, 0.93, 1)); } },
};
function roda(id, versao, depois) { const c = CENAS[id]; if (id === 'poltrona' || id === 'entra') limpaPalco(); H.cena = c; H.versao = c[versao] || c.conto; H.t = 0; H.dur = c.dur; H.aoFim = depois || null; H.som = false; H.olho = OLHO[c.olho]; H.olha = c.olha; H.versao(0); }

// ---- a conversa por cima da cena -------------------------------------------------------------------
const pessoaH = id => C.suspects.find(s => s.id === id);
function quemFala(nome, cls = '') { $('hQuem').textContent = nome; $('hQuem').className = cls; }
function falaH(linha, botoes, nota = '') {
  const g = linha.startsWith('> '), s = /^@(\w+) /.exec(linha), texto = g ? linha.slice(2) : s ? linha.slice(s[0].length) : linha;
  quemFala(g ? 'Gaspar Nogueira' : s ? pessoaH(s[1]).name : 'Tonico', g ? 'detetive' : ''); $('hFala').textContent = texto;
  $('hNota').textContent = nota; $('hCartas').innerHTML = ''; botoesH(botoes); pintaMeta(); SFX.voz(g ? 108 : s ? C.conversas[s[1]].voz : 230);
}
function pintaMeta() { const t = HT.partes.filter(p => p.certas).length; $('hMeta').textContent = H.fase ? HT.meta[H.fase] : HT.meta[0].replace('{n}', H.certas.size).replace('{t}', t); }
function botoesH(lista) {
  const el = $('hBotoes'); el.innerHTML = '';
  for (const [rotulo, faz, cls] of lista) { const b = document.createElement('button'); b.className = 'btn big ' + (cls || ''); b.textContent = semTeclas(rotulo); b.onclick = () => { b.blur(); faz(); }; el.appendChild(b); }
}
/** Quem vinha tocando em "Continuar" não passa sem querer pela frase que importa. */
function seguraDedo() { const b = $('hBotoes').querySelector('.segue'); if (b) { b.disabled = true; setTimeout(() => { b.disabled = false; }, tune.storyHold * 1000); } }
/** Várias falas seguidas, cada uma no tempo do jogador. */
function dizH(linhas, depois, i = 0) { if (i >= linhas.length) { depois(); return; } falaH(linhas[i], [['Continuar (E)', () => dizH(linhas, depois, i + 1), 'segue']]); }
const cartaH = (id, img, nome, cls = '', papel = '') => `<button class="carta ${cls}" data-id="${id}"><img src="${img}" alt=""><span>${esc(nome)}${papel ? `<i>${esc(papel)}</i>` : ''}</span></button>`;
function cartasH(html, faz) { $('hCartas').innerHTML = html; $('hCartas').querySelectorAll('[data-id]').forEach(b => b.onclick = () => faz(b.dataset.id)); }

function comecaHistoria() {
  startAudio(); reset(); zeraExames(); scene = 'historia'; state.tonicoMoved = true; state.seenRooms = new Set(C.rooms.map(r => r.id));
  state.found = [...HT.pistas]; montaPalco(); applyAct(); limpaPalco();
  tonico.position.set(6.55, 0, 2.75); Object.assign(player, { x: OLHO.sala[0], z: OLHO.sala[1], yaw: -2.2, pitch: -0.1, bob: 0 });
  // certas: partes já corrigidas · fatos: o que se sabe · tentou: pistas já recusadas em cada fala · limpos: quem não podia ser
  H = { fase: 0, i: 0, certas: new Set(), fatos: [], tentou: {}, ajuda: {}, nada: 0, volta: 0, limpos: new Set(), contra: new Set(), ouvidos: new Set(), suspeito: null, naSala: null, t: 0, dur: 0, versao: null, olho: OLHO.sala, olha: () => [6.55, 1.0, 2.75] };
  show('title', false); show('historia'); events.push({ type: 'historia' });
  dizH(HT.abertura, () => { falaH(HT.regra, [['Pode contar (E)', () => conta(0), 'segue']], HT.regraNota); seguraDedo(); });
}

// ---- primeiro, a história do Tonico ----------------------------------------------------------------
const faltaH = p => p.certas && !H.certas.has(p.id), faltaContar = () => HT.partes.some(faltaH);
function conta(i) {
  H.fase = 0; while (i < HT.partes.length && H.certas.has(HT.partes[i].id)) i++; // o que já foi corrigido não se repete
  if (i >= HT.partes.length) { if (faltaContar()) { H.volta++; dizH(HT.deNovo, () => conta(HT.partes.findIndex(faltaH))); } else contaCerto(); return; }
  const p = HT.partes[i], cisma = H.volta && p.certas; H.i = i; roda(p.id, 'conto'); // na segunda vez, Gaspar franze a testa na parte errada
  falaH(cisma && p.deNovo || p.diz, [...(i && !H.suspeito ? [['Já desconfio de alguém', desconfia, 'quieto']] : []), ['Continua, Tonico (E)', () => conta(i + 1), 'segue'], ['Peraí! (Espaço)', () => perai(p), 'perai' + (cisma && H.volta > 1 ? ' pulse' : '')]], cisma ? 'Gaspar franze a testa.' : '');
  seguraDedo();
}
function perai(p) {
  H.dur = 0; flash = 0.6; SFX.toque(); events.push({ type: 'perai', id: p.id });
  if (!p.certas) { dizH(['> Peraí, Tonico!', ...p.verdade], () => conta(H.i + 1)); return; }
  escolheProva({ ...p, pistas: HT.pistas, erradas: HT.erradas, sair: ['Deixa, continua (Esc)', () => conta(H.i + 1)],
    acerta: c => { H.certas.add(p.id); H.fatos.push(c.fato); roda(p.id, 'fato'); dizH(c.l, () => falaH(!faltaContar() ? HT.acabou : H.volta || p.id === 'some' ? HT.resto : p.volta, [['Continuar (E)', () => conta(H.i + 1), 'segue']], 'Gaspar anota: ' + c.fato + '.')); } }, '> Peraí, Tonico! Isso não pode ter sido assim.');
}

/** Mostrar a pista que prova ou desmente uma fala; serve para Tonico e para os suspeitos. */
function escolheProva(f, resposta) {
  const tentou = H.tentou[f.id] || (H.tentou[f.id] = new Set()), ajuda = H.ajuda[f.id] || 0; // 1: Tonico deu a dica · 2: as certas brilham
  const pede = () => { H.ajuda[f.id] = ajuda + 1; escolheProva(f, f.dica); };
  const botoes = [...(ajuda < 2 ? [[ajuda ? 'Mais ajuda' : 'Me ajuda, Tonico', pede, 'quieto']] : []), [f.sair[0], f.sair[1], 'segue']];
  falaH(resposta, botoes, f.pergunta);
  cartasH(f.pistas.map(id => cartaH(id, fotoDe(id), clueById[id].name, (tentou.has(id) || (f.usadas && f.usadas.has(id)) ? 'fora ' : '') + (ajuda > 1 && f.certas[id] ? 'brilha' : ''))).join(''), id => {
    // o primeiro toque lembra o que a pista diz; o segundo, ou o botão, mostra
    if ($('hCartas').querySelector('.escolhida[data-id="' + id + '"]')) { mostraProva(f, id); return; }
    lePista(id); botoesH([...botoes, ['Mostrar esta pista (E)', () => mostraProva(f, id), 'perai mostra']]);
  });
}
function mostraProva(f, id) {
  const c = f.certas[id], tentou = H.tentou[f.id]; events.push({ type: 'prova-historia', parte: f.id, id, certa: !!c });
  if (c) { SFX.eureka(); flash = 1; setTimeout(() => SFX.thunder(false), 400); f.acerta(c); return; }
  tentou.add(id); SFX.toque(); let r = (f.usadas && f.usadas.has(id) ? [HT.jaMostrou] : (f.quase || {})[id] || f.erradas[id] || [HT.nada[H.nada++ % HT.nada.length]])[0];
  if (tentou.size >= 2 && !H.ajuda[f.id]) { H.ajuda[f.id] = 1; r += ' ' + f.dica; } // errou duas vezes: Tonico ajuda sem ninguém pedir
  escolheProva(f, r);
}
/** Com tudo corrigido, a noite passa inteira, do jeito que foi. */
function contaCerto() {
  const ids = ['entra', 'relogio', 'some'], vai = n => { if (n >= ids.length) { revela(); return; } roda(ids[n], 'fato', () => vai(n + 1)); falaH(HT.tudo[n], []); };
  limpaPalco(); vai(0);
}

// ---- depois, quem mentiu ---------------------------------------------------------------------------
const LUGAR = [3.35, 3.05], deFrente = Math.atan2(OLHO.sala[0] - LUGAR[0], OLHO.sala[1] - LUGAR[1]);
function semRosto() { saiDaSala(); H.versao = null; H.dur = 0; H.olho = OLHO.sala; H.olha = () => [LUGAR[0], 1.25, LUGAR[1]]; figura(H.certas.size ? 'gente' : 'fantasma', ...LUGAR, deFrente); }
const casaDe = Object.fromEntries(Object.entries(SPOTS).map(([id, s]) => [id, [s.x, s.z]]));
// vistaDe = null: a casa refaz a conta de quem aparece, porque a pessoa mudou de cômodo
function saiDaSala() { if (H.naSala) { const [x, z] = casaDe[H.naSala]; people[H.naSala].position.set(x, 0, z); H.naSala = null; vistaDe = null; } }
function chama(sid) { saiDaSala(); H.naSala = sid; people[sid].position.set(LUGAR[0], 0, LUGAR[1]); people[sid].rotation.y = deFrente; vistaDe = null; figura('gente', 0, 0, 0, 0, 0); }
/** A silhueta do Coronel por cima de quem mentiu. */
function vesteCapa(sid) { chama(sid); figura('fantasma', ...LUGAR, deFrente); }

function revela() {
  semRosto(); flash = 1; SFX.thunder(true); if (!H.suspeito) { H.fase = 1; dizH(HT.gente, outrasPistas); return; }
  vesteCapa(H.suspeito); H.fase = 2; dizH(HT.eraAssim, fimDaCena);
}
/** Quem prefere começar pela pessoa pode. */
function desconfia() { events.push({ type: 'desconfia' }); semRosto(); H.fase = 1; dizH(HT.palpite, outrasPistas); }
function voltaConto() { saiDaSala(); H.volta = Math.max(H.volta, 1); conta(HT.partes.findIndex(faltaH)); }
/** Antes de ouvir alguém, o jogador vê o que foi achado pela casa: a prova vem antes da suspeita. */
function outrasPistas() {
  if (H.viuPistas) { escolheQuem(); return; } H.viuPistas = true;
  const botoes = [['Ouvir os suspeitos (E)', () => escolheQuem(), 'segue mostra']]; falaH(HT.achados, botoes, HT.achadosNota);
  cartasH(HT.pistasNovas.map(id => cartaH(id, fotoDe(id), clueById[id].name)).join(''), id => lePista(id));
}
function lePista(id) { const c = clueById[id]; $('hCartas').querySelectorAll('.carta').forEach(b => b.classList.toggle('escolhida', b.dataset.id === id)); quemFala(c.name, 'pista'); $('hFala').textContent = c.text; SFX.page(); }
function escolheQuem(aviso = '') {
  semRosto(); H.fase = 1; const sobrou = H.limpos.size === C.suspects.length - 1;
  falaH(typeof aviso === 'string' && aviso ? aviso : sobrou ? HT.sobrou : HT.quem, faltaContar() ? [['Voltar para a história (Esc)', voltaConto, 'segue']] : [], HT.quemNota);
  cartasH(C.suspects.map(s => { const l = H.limpos.has(s.id); return cartaH(s.id, RETRATOS[s.id], s.name, 'gente ' + (l ? 'fora' : ''), l ? 'não era' : H.ouvidos.has(s.id) ? 'já falou' : HT.pessoas[s.id].papel); }).join(''), ouve);
}
function ouve(sid) {
  const p = HT.pessoas[sid]; chama(sid); events.push({ type: 'ouve', sid }); H.ouvidos.add(sid);
  const outra = () => escolheQuem(H.limpos.has(sid) ? '' : HT.acredito);
  falaH(p.diz, [[H.limpos.has(sid) ? 'Ouvir outra pessoa (E)' : 'Acredito. Ouvir outra pessoa (E)', outra, 'segue'], ...(H.limpos.has(sid) ? [] : [['Peraí! (Espaço)', () => duvida(sid, p), 'perai']])], p.nota); seguraDedo();
}
function duvida(sid, p, resposta = '> Peraí. Vamos conferir isso.') {
  flash = 0.6; SFX.toque(); const falta = p.precisa ? p.precisa.filter(id => !H.contra.has(id)) : [];
  escolheProva({ ...p, id: sid, ...(H.contra.size && p.precisa ? { pergunta: p.pergunta2, dica: p.certas[falta[0]].dica, certas: { [falta[0]]: p.certas[falta[0]] } } : {}), usadas: p.precisa ? H.contra : null, pistas: HT.pistasQuem, erradas: { ...HT.erradas, ...HT.erradasQuem }, sair: ['Ouvir outra pessoa (Esc)', () => escolheQuem()],
    acerta: c => { if (p.precisa) { // quem mentiu só cai com duas provas; a primeira ele ainda explica
      H.contra.add(falta.find(id => p.certas[id] === c)); H.ajuda[sid] = 0; H.tentou[sid] = new Set(); if (H.contra.size < p.precisa.length) dizH(c.l, () => duvida(sid, p, HT.falta)); else { vesteCapa(sid); dizH(c.fim, () => pegou(sid)); } } else { c.limpa.forEach(x => H.limpos.add(x)); dizH(c.l, () => escolheQuem()); } } }, resposta);
}
/** A pessoa que mentiu; se ainda sobrou fantasma na história, falta mostrar como ela fez. */
function pegou(sid) { H.suspeito = sid; events.push({ type: 'suspeito', sid }); if (faltaContar()) dizH(HT.faltaComo, voltaConto); else { H.fase = 2; dizH(HT.eraEsse, fimDaCena); } }
function fimDaCena() {
  events.push({ type: 'fim-historia' }); SFX.eureka();
  falaH(HT.fim, [['Jogar a cena de novo', () => { saiDaSala(); comecaHistoria(); }, 'quieto'], ['Voltar ao menu (E)', () => location.reload(), 'segue']], HT.fimNota);
}
function teclaHistoria(code) {
  const b = c => $('hBotoes').querySelector('.' + c), escolhendo = $('hCartas').querySelector('button'), vai = code === 'KeyE' || code === 'Enter';
  if (code === 'Space' && document.activeElement) document.activeElement.blur(); // Espaço é sempre "Peraí!", nunca o botão em foco
  // enquanto há cartas para escolher, E só vale depois de escolher uma, e Esc volta
  const alvo = code === 'Space' ? b('perai') : vai ? b('mostra') || (!escolhendo && b('segue')) : code === 'Escape' && escolhendo ? b('segue') : null; if (alvo) alvo.click();
}

function historiaTick(dt) {
  if (!H) return;
  if (H.versao && H.t < H.dur) {
    H.t = Math.min(H.dur, H.t + dt); H.versao(H.t / H.dur);
    if (relogio.visible && !H.som && H.cena === CENAS.relogio) { H.som = true; SFX.bump(); noiseHit(0.5, 2600, 'highpass', 0.12); }
    if (H.t >= H.dur && H.aoFim) { const f = H.aoFim; H.aoFim = null; f(); }
  }
  // a cabeça de Gaspar acompanha a cena; com menos movimento, corta de uma vez
  const k = opc.menosMov ? 1 : Math.min(1, dt * 3), [ox, oz] = H.olho, [x, y, z] = H.olha();
  player.x += (ox - player.x) * k; player.z += (oz - player.z) * k;
  const dx = x - player.x, dz = z - player.z; let d = Math.atan2(-dx, -dz) - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  player.yaw += d * k; player.pitch += (Math.atan2(y - EYE, Math.hypot(dx, dz)) - 0.16 - player.pitch) * k; // o assunto fica acima da caixa
}
// a cena de teste não aparece para o público: só com ?teste no endereço
if (/[?&]teste\b/.test(location.search)) { const l = document.createElement('div'); l.className = 'btns teste'; l.innerHTML = '<button class="btn big" id="bHistoria">Testar a cena nova: "Peraí, Tonico!"</button>'; $('bStart').parentNode.after(l); $('bHistoria').onclick = () => comecaHistoria(); }
