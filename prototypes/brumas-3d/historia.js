// PROTOTYPE - NOT FOR PRODUCTION
// Cena de teste: "Peraí, Tonico!". Tonico conta a noite e ela acontece na biblioteca. O jogador para
// na parte que não pode ter sido assim, mostra a pista que prova, e a cena se refaz do jeito certo.
// No fim sobra uma pessoa sem rosto, e o jogador experimenta a capa em cada suspeito.
// Dá para ir pela história, começar pelo suspeito ("Já desconfio de alguém") ou pedir ajuda ao
// Tonico: os caminhos chegam ao mesmo lugar. Não há tempo para responder nem derrota. Os textos ficam em cases/*.historia.js.
'use strict';

const HT = C.historia;
let H = null; // { i, certas, erros, fora, faz, t, dur, ... } enquanto a cena roda

// ---- o palco: a figura, o relógio na parede, as pegadas -------------------------------------------
const palco = new THREE.Group(); let vultoH = null, relogioH = null, pegadasH = [], pocasH = [];
const OLHO = { sala: [5.5, 1.75], relogio: [4.35, 5.35] }; // de onde Gaspar assiste
const ENTRADA = [[0.95, 3.0], [2.2, 3.1], [2.95, 4.3], [2.95, 5.2]], AO_RELOGIO = [[2.95, 5.2], [2.5, 7.2]], SAIDA = [[2.5, 7.2], [2.95, 5.2], [2.9, 4.0], [2.2, 3.1], [0.95, 3.0]];
function montaPalco() {
  if (vultoH) return;
  vultoH = pessoa('coronel'); palco.add(vultoH); const malha = vultoH.children[0];
  malha.userData.gente = malha.material; // de carne e osso
  malha.userData.fantasma = malha.material.map(m => { const n = m.clone(); n.transparent = true; n.opacity = 0.5; n.emissive = new THREE.Color(0x4a78c0); n.emissiveIntensity = 0.55; n.depthWrite = false; return n; });
  const mod = MODELOS.relogio(), g = new THREE.Group(); mod.g.scale.setScalar(0.62); g.add(mod.g); g.rotation.y = Math.PI; palco.add(g);
  const ponteiros = mod.g.children.filter(c => c.isGroup && Math.abs(c.position.y - 0.28) < 0.01); relogioH = { g, min: ponteiros[0], hora: ponteiros[1] };
  const marca = (lista, mat, w, h, x, z, ry) => { const m = chao(palco, mat, w, h, x, 0.02 + lista.length * 0.0004, z, ry); m.visible = false; lista.push(m); };
  const trilha = [...ENTRADA, AO_RELOGIO[1]]; let n = 0;
  percorre(trilha, 26, (x, z, a) => { const l = n++ % 2 ? 0.12 : -0.12; marca(pegadasH, P.pegada, 0.13, 0.29, x + Math.cos(a) * l, z - Math.sin(a) * l, a + Math.PI); });
  percorre(SAIDA, 9, (x, z, a) => marca(pocasH, P.poca, 0.3, 0.22, x, z, a));
  world.add(palco);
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
const passo = k => Math.abs(Math.sin(k * 40)) * 0.03; // gente sobe e desce ao andar; fantasma desliza
const suave = k => k * k * (3 - 2 * k), trecho = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
function ponteiros(min) { relogioH.min.rotation.z = -min / 60 * Math.PI * 2; relogioH.hora.rotation.z = -(11 + min / 60) / 12 * Math.PI * 2; } // sempre 23h e tantos
function naParede(queda = 0) { const q = queda * queda; relogioH.g.visible = queda < 1; relogio.visible = queda >= 1; relogioH.g.position.set(2.5, lerp(2.0, 0.5, q), 7.86 - 0.35 * q); relogioH.g.rotation.x = -q * 1.1; }
const ate = (lista, k) => lista.forEach((m, i) => { m.visible = i < k * lista.length; });
function limpaPalco() { figura('gente', 0, 0, 0, 0, 0); ponteiros(6); naParede(0); ate(pegadasH, 0); ate(pocasH, 0); leaf.rotation.y = -Math.PI / 2; }

/** Cada parte tem duas versões da mesma cena: a do Tonico e a que aconteceu. k vai de 0 a 1. */
const CENAS = {
  poltrona: { dur: 2, olho: 'sala', olha: () => [3.9, 1.0, 4.4], conto() {} },
  entra: { dur: 4.5, olho: 'sala', olha: () => [vultoH.position.x, 1.2, vultoH.position.z],
    conto(k) { const q = suave(trecho(k, 0.1, 1)); figura('fantasma', lerp(8.7, 5.4, q), lerp(4, 4.75, q), -Math.PI / 2, 0.12 + Math.sin(k * 14) * 0.04, Math.min(1, k * 5)); },
    fato(k) { const p = noCaminho(ENTRADA, k); figura('gente', p.x, p.z, p.a, k < 1 ? passo(k) : 0); ate(pegadasH, k * 0.66); } },
  relogio: { dur: 5, olho: 'relogio', olha: () => [2.3, relogio.visible ? 1.1 : 1.55, 7.6],
    conto(k) { figura('fantasma', 1.35, 6.3, 0.75, 0.12 + Math.sin(k * 14) * 0.04); ponteiros(lerp(18, 20, trecho(k, 0, 0.4))); naParede(trecho(k, 0.62, 0.8)); relogioH.g.position.x += k > 0.4 && k < 0.62 ? Math.sin(k * 260) * 0.012 : 0; },
    fato(k) { const q = trecho(k, 0, 0.35), p = noCaminho(AO_RELOGIO, q); figura('gente', p.x, p.z - 0.05, q < 1 ? p.a : 0, q < 1 ? passo(q / 2) : 0); ate(pegadasH, 0.66 + q * 0.34); ponteiros(lerp(6, 20, suave(trecho(k, 0.45, 0.72)))); naParede(trecho(k, 0.8, 1)); } },
  some: { dur: 4.5, olho: 'sala', olha: () => [vultoH.position.x, 1.1, vultoH.position.z],
    conto(k) { naParede(1); figura('fantasma', 2.9, 3.6, 0.7, 0.12 + k * 0.25, 1 - suave(trecho(k, 0.35, 1))); },
    fato(k) { naParede(1); ate(pegadasH, 1); const p = noCaminho(SAIDA, k); figura('gente', p.x, p.z, p.a, passo(k * 1.4), 1 - trecho(k, 0.93, 1)); ate(pocasH, k); } },
};
function roda(id, versao, depois) { const c = CENAS[id]; if (id === 'poltrona' || id === 'entra') limpaPalco(); H.cena = c; H.versao = c[versao] || c.conto; H.t = 0; H.dur = c.dur; H.aoFim = depois || null; H.som = false; H.olho = OLHO[c.olho]; H.olha = c.olha; H.versao(0); }

// ---- a conversa por cima da cena -------------------------------------------------------------------
function falaH(linha, botoes, nota = '') {
  const g = linha.startsWith('> '); $('hQuem').textContent = g ? 'Gaspar Nogueira' : 'Tonico'; $('hQuem').className = g ? 'detetive' : '';
  $('hFala').textContent = g ? linha.slice(2) : linha; $('hNota').textContent = nota; $('hCartas').innerHTML = ''; botoesH(botoes); SFX.voz(g ? 108 : 230);
}
function botoesH(lista) {
  const el = $('hBotoes'); el.innerHTML = '';
  for (const [rotulo, faz, cls] of lista) { const b = document.createElement('button'); b.className = 'btn big ' + (cls || ''); b.textContent = semTeclas(rotulo); b.onclick = () => { b.blur(); faz(); }; el.appendChild(b); }
}
/** Várias falas seguidas, cada uma no tempo do jogador. */
function dizH(linhas, depois, i = 0) { if (i >= linhas.length) { depois(); return; } falaH(linhas[i], [['Continuar (E)', () => dizH(linhas, depois, i + 1), 'segue']]); }
const cartaH = (id, img, nome, cls = '') => `<button class="carta ${cls}" data-id="${id}"><img src="${img}" alt=""><span>${esc(nome)}</span></button>`;
function cartasH(html, faz) { $('hCartas').innerHTML = html; $('hCartas').querySelectorAll('[data-id]').forEach(b => b.onclick = () => faz(b.dataset.id)); }

function comecaHistoria() {
  startAudio(); reset(); zeraExames(); scene = 'historia'; state.tonicoMoved = true; state.seenRooms = new Set(C.rooms.map(r => r.id));
  state.found = [...HT.pistas]; montaPalco(); applyAct(); limpaPalco();
  tonico.position.set(6.55, 0, 2.75); Object.assign(player, { x: OLHO.sala[0], z: OLHO.sala[1], yaw: -2.2, pitch: -0.1, bob: 0 });
  H = { i: 0, certas: new Set(), erros: 0, fora: new Set(), nada: 0, volta: 0, suspeito: null, t: 0, dur: 0, versao: null, olho: OLHO.sala, olha: () => [6.55, 1.0, 2.75], naoServe: new Set() };
  show('title', false); show('historia'); events.push({ type: 'historia' });
  dizH(HT.abertura, () => falaH('Presta atenção, hein.', [['Pode contar (E)', () => conta(0), 'segue']], 'Se Tonico contar alguma coisa que não pode ter sido assim, aperte "Peraí!" e mostre a pista que prova. Não tem tempo para acabar.'));
}
const faltaH = p => p.certas && !H.certas.has(p.id);
function conta(i) {
  while (i < HT.partes.length && H.certas.has(HT.partes[i].id)) i++; // o que já foi corrigido não se repete
  if (i >= HT.partes.length) { if (HT.partes.some(faltaH)) { H.volta++; dizH(HT.deNovo, () => conta(HT.partes.findIndex(faltaH))); } else contaCerto(); return; }
  const p = HT.partes[i]; H.i = i; H.erros = 0; H.fora.clear(); roda(p.id, 'conto');
  // na segunda vez, Gaspar franze a testa na parte errada
  falaH(p.diz, [...(i && !H.suspeito ? [['Já desconfio de alguém', () => desconfia(), 'quieto']] : []), ['Peraí! (Espaço)', () => perai(p), 'perai' + (H.volta && p.certas ? ' pulse' : '')], ['Continua, Tonico (E)', () => conta(i + 1), 'segue']], H.volta && p.certas ? 'Gaspar franze a testa.' : '');
}
function perai(p) {
  H.dur = 0; flash = 0.6; SFX.toque(); events.push({ type: 'perai', id: p.id });
  if (!p.certas) { dizH(['> Peraí, Tonico!', ...p.verdade], () => conta(H.i + 1)); return; }
  escolheProva(p);
}
function escolheProva(p, resposta = '') {
  const ajuda = H.erros >= 2; // depois de duas tentativas, ou se pedir, as que servem brilham
  const botoes = [...(ajuda ? [] : [['Me ajuda, Tonico', () => { H.erros = 2; escolheProva(p, p.dica); }, 'quieto']]), ['Deixa, continua (Esc)', () => conta(H.i + 1), 'segue']];
  falaH(resposta || '> Peraí, Tonico! Isso não pode ter sido assim.', botoes, p.pergunta);
  cartasH(HT.pistas.map(id => cartaH(id, fotoDe(id), clueById[id].name, (H.fora.has(id) ? 'fora ' : '') + (ajuda && p.certas[id] ? 'brilha' : ''))).join(''), id => {
    // o primeiro toque lembra o que a pista diz; o segundo, ou o botão, mostra
    if ($('hCartas').querySelector('.escolhida[data-id="' + id + '"]')) { mostraProva(p, id); return; }
    $('hCartas').querySelectorAll('.carta').forEach(b => b.classList.toggle('escolhida', b.dataset.id === id)); $('hNota').textContent = clueById[id].text; SFX.page();
    botoesH([...botoes, ['Mostrar esta pista (E)', () => mostraProva(p, id), 'perai mostra']]);
  });
}
function mostraProva(p, id) {
  events.push({ type: 'prova-historia', parte: p.id, id, certa: !!p.certas[id] });
  if (p.certas[id]) {
    H.certas.add(p.id); SFX.eureka(); flash = 1; setTimeout(() => SFX.thunder(false), 400);
    roda(p.id, 'fato'); dizH(p.certas[id], () => falaH('Tá... então conta aí o que a gente já sabe.', [['Continuar (E)', () => conta(H.i + 1), 'segue']], 'Gaspar anota: ' + p.fato + '.')); return;
  }
  H.fora.add(id); H.erros++; SFX.toque();
  const r = p.quase[id] || HT.erradas[id] || [HT.nada[H.nada++ % HT.nada.length]]; escolheProva(p, H.erros === 2 ? `${r[0]} ${p.dica}` : r[0]);
}
/** Com tudo corrigido, a noite passa inteira, do jeito que foi. */
function contaCerto() {
  const [abre, ...falas] = HT.tudo, ids = ['entra', 'relogio', 'some'];
  dizH([abre], () => { limpaPalco(); const vai = n => { if (n >= ids.length) { revela(); return; } roda(ids[n], 'fato', () => vai(n + 1)); falaH(falas[n], []); }; vai(0); });
}
const LUGAR = [3.35, 3.05], deFrente = Math.atan2(OLHO.sala[0] - LUGAR[0], OLHO.sala[1] - LUGAR[1]);
function semRosto() { tiraDaCapa(); H.versao = null; H.dur = 0; H.olho = OLHO.sala; H.olha = () => [LUGAR[0], 1.25, LUGAR[1]]; figura(H.certas.size ? 'gente' : 'fantasma', ...LUGAR, deFrente); }
function revela() {
  semRosto(); flash = 1; SFX.thunder(true); if (!H.suspeito) { dizH(HT.gente, escolheQuem); return; }
  veste(H.suspeito); dizH(HT.eraEsse.map(l => l.replace('{nome}', C.suspects.find(s => s.id === H.suspeito).name)), fimDaCena);
}
const casaDe = Object.fromEntries(Object.entries(SPOTS).map(([id, s]) => [id, [s.x, s.z]]));
function tiraDaCapa() { if (H.veste) { const [x, z] = casaDe[H.veste]; people[H.veste].position.set(x, 0, z); H.veste = null; } }
function veste(sid) { tiraDaCapa(); H.veste = sid; people[sid].position.set(LUGAR[0], 0, LUGAR[1]); people[sid].rotation.y = deFrente; figura('gente', 0, 0, 0, 0, 0); }

/** Quem prefere começar pela pessoa pode: experimenta a capa antes de a história fechar. */
function desconfia() { events.push({ type: 'desconfia' }); semRosto(); dizH(HT.palpite, escolheQuem); }
function voltaConto() { tiraDaCapa(); H.volta = Math.max(H.volta, 1); conta(HT.partes.findIndex(faltaH)); }
function escolheQuem() {
  semRosto(); const sabe = HT.partes.filter(p => p.fato && H.certas.has(p.id));
  falaH(sabe.length ? '> O que a gente sabe dessa pessoa:' : HT.nadaAinda, [HT.partes.some(faltaH) ? ['Voltar para a história (Esc)', voltaConto, 'segue'] : ['Ainda não sei', () => dizH(HT.naoSei, escolheQuem), 'segue']], HT.quem);
  if (sabe.length) $('hFala').insertAdjacentHTML('beforeend', '<ul>' + sabe.map(p => `<li>${esc(p.fato)}</li>`).join('') + '</ul>');
  cartasH(C.suspects.map(s => cartaH(s.id, RETRATOS[s.id], s.name + (H.naoServe.has(s.id) ? ': não serve' : ''), 'gente ' + (H.naoServe.has(s.id) ? 'fora' : ''))).join(''), experimenta);
}
function experimenta(sid) {
  const pr = HT.provas[sid]; veste(sid); flash = 1; SFX.thunder(false); events.push({ type: 'experimenta', sid });
  const anda = (i) => {
    const fim = i === pr.diz.length - 1;
    falaH(pr.diz[i], !fim ? [['Continuar (E)', () => anda(i + 1), 'segue']] : pr.serve ? [['Experimentar nos outros', escolheQuem, 'quieto'], ['Desconfio dessa pessoa (E)', () => fica(sid), 'segue']]
      : [['Experimentar em outra pessoa (E)', () => { H.naoServe.add(sid); escolheQuem(); }, 'segue']]);
    $('hCartas').innerHTML = `<figure class="carta parada"><img src="${fotoDe(pr.pista)}" alt=""><span>${esc(clueById[pr.pista].name)}</span></figure>`;
  };
  anda(0);
}
/** A pessoa está escolhida; se ainda sobrou fantasma na história, falta mostrar como ela fez. */
function fica(sid) { H.suspeito = sid; events.push({ type: 'suspeito', sid }); if (HT.partes.some(faltaH)) dizH(HT.faltaComo, voltaConto); else fimDaCena(); }
function fimDaCena() {
  events.push({ type: 'fim-historia' }); SFX.eureka();
  falaH(HT.fim, [['Jogar a cena de novo', () => { tiraDaCapa(); comecaHistoria(); }, 'quieto'], ['Voltar ao menu (E)', () => location.reload(), 'segue']], HT.fimNota);
}
function teclaHistoria(code) {
  const b = c => $('hBotoes').querySelector('.' + c), escolhendo = $('hCartas').querySelector('button'), vai = code === 'KeyE' || code === 'Enter';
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
{ const l = document.createElement('div'); l.className = 'btns teste'; l.innerHTML = '<button class="btn big" id="bHistoria">Testar a cena nova: "Peraí, Tonico!"</button>'; $('bStart').parentNode.after(l); $('bHistoria').onclick = () => comecaHistoria(); }
