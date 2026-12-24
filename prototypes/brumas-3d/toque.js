// PROTOTYPE - NOT FOR PRODUCTION
// Celular e tablet: a metade esquerda da tela anda (a alavanca nasce onde o dedo encosta), a
// direita olha em volta, e um toque curto examina o que está debaixo do dedo. No exame de perto,
// um dedo gira e dois aproximam.
'use strict';

const dedos = new Map(); // pointerId -> { x, y, x0, y0, t0, andou, papel: 'anda' | 'olha' }
const pontoDeToque = new THREE.Vector2(); let vezDaMira = 0;
const livreParaAndar = () => scene === 'play' && !state.panel && !state.box && !state.mode && fadeT <= 0;

/** Procura em volta do ponto: o dedo é grande e as pistas são pequenas. */
function alvoEmVolta(x, y) {
  const r = tune.touchAim;
  for (const [dx, dy] of [[0, 0], [0, r], [r, 0], [-r, 0], [0, -r], [r, r], [-r, r]]) {
    pontoDeToque.set((x + dx) / telaL() * 2 - 1, 1 - (y + dy) / telaA() * 2); const o = findTarget(pontoDeToque); if (o) return o;
  }
  return null;
}
/** A mira do centro também tem folga; roda um quadro sim, três não, para poupar o aparelho. */
function miraDeToque() { return vezDaMira++ % 4 && (!target || target.visible) ? target : alvoEmVolta(telaL() / 2, telaA() / 2); }

/** Sem o mouse preso, quem mira é o teclado: a mesma folga, para não exigir pontaria. */
function miraDeTeclado() { return findTarget() || (vezDaMira++ % 4 ? (target && target.visible ? target : null) : alvoEmVolta(telaL() / 2, telaA() / 2)); }

function toqueCurto(x, y) {
  if (scene === 'accuse' || state.mode === 'conversa') { avancaFala(); return; }
  if (state.mode || state.panel) return;
  if (state.box) { closeBox(); return; }
  if (!livreParaAndar()) return;
  const o = alvoEmVolta(x, y); if (o) { target = o; interact(); }
}
function alavanca(d) {
  const R = tune.touchStick, dx = d.x - d.x0, dy = d.y - d.y0, m = Math.hypot(dx, dy), k = Math.min(1, m / R) / (m || 1);
  andar.corre = m > R * 1.45; andar.s = m < 6 ? 0 : dx * k; andar.f = m < 6 ? 0 : -dy * k;
  $('alavanca').style.transform = `translate(${d.x0}px, ${d.y0}px)`; $('alavancaPino').style.transform = `translate(${dx * k * R}px, ${dy * k * R}px)`;
  $('alavanca').classList.toggle('corre', andar.corre);
}
function soltaAlavanca() { andar.f = andar.s = 0; andar.corre = false; $('alavanca').className = 'parada'; $('alavanca').style.transform = $('alavancaPino').style.transform = ''; }

function dedoDesce(ev) {
  const [x, y] = naTela(ev);
  startAudio(); try { canvas.setPointerCapture(ev.pointerId); } catch (_) { /* toque sintético */ }
  const temAlavanca = [...dedos.values()].some(d => d.papel === 'anda');
  const papel = livreParaAndar() && !temAlavanca && x < telaL() * 0.42 ? 'anda' : 'olha';
  dedos.set(ev.pointerId, { x, y, x0: x, y0: y, t0: performance.now(), andou: 0, papel });
  if (exame && dedos.size === 2) exame.drag = null;
}
function dedoAnda(ev) {
  const d = dedos.get(ev.pointerId); if (!d) return;
  const [x, y] = naTela(ev), antes = exame && dedos.size === 2 ? distanciaDosDedos() : 0, dx = x - d.x, dy = y - d.y;
  d.x = x; d.y = y; d.andou = Math.max(d.andou, Math.hypot(d.x - d.x0, d.y - d.y0));
  if (antes) { exame.alvo = Math.max(1.5, Math.min(5, exame.alvo * antes / Math.max(20, distanciaDosDedos()))); return; }
  if (!livreParaAndar()) { if (d.papel === 'anda') soltaAlavanca(); return; }
  if (d.papel === 'anda') { if (d.andou > 6) { $('alavanca').className = ''; alavanca(d); } return; }
  player.yaw -= dx * tune.touchLook; player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * tune.touchLook));
}
function dedoSobe(ev) {
  const d = dedos.get(ev.pointerId); if (!d) return; dedos.delete(ev.pointerId);
  if (d.papel === 'anda') soltaAlavanca();
  if (ev.type === 'pointerup' && d.andou < 12 && performance.now() - d.t0 < 450) toqueCurto(d.x, d.y);
}
function distanciaDosDedos() { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }

/** A planta é maior que a tela do celular: abre já rolada até onde você está. */
function centraPlanta() { const cx = $('mapCanvas'), b = cx.parentNode; b.scrollTop = cx.offsetHeight * (30 + 10 * 28.8 + player.z * 28.8) / cx.height - b.clientHeight / 2; }

/** Tela cheia e deitada, onde o navegador deixa (Android). */
function telaCheia() {
  const el = document.documentElement; if (document.fullscreenElement || !el.requestFullscreen) return;
  el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { /* sem tela cheia, segue normal */ });
}
/** Troca os textos fixos que falam de teclas e mouse. */
function rotulosDeToque() {
  for (const b of document.querySelectorAll('#ui button')) for (const n of b.childNodes) if (n.nodeType === 3) n.data = semTeclas(n.data).replace(/ \($/, '');
  $('exAjuda').textContent = 'Arraste para girar · dois dedos aproximam · toque nos pontos âmbar';
  $('ctl').innerHTML = [['Lado esquerdo', 'arraste para andar; bem longe, corre'], ['Lado direito', 'arraste para olhar em volta'], ['Toque curto', 'examinar e falar'], ['Na pista', 'um dedo gira, dois aproximam']].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');
}

// tela própria para quem abre em pé (celular, ou janela estreita no computador): fica fora do body, que gira junto com o jogo
{
  const deite = document.createElement('div'); deite.id = 'deite';
  deite.innerHTML = (TOQUE ? '<p>Deite o aparelho para jogar.</p><p class="menor">Se a tela não girar, segure de lado.</p>' : '<p>Alargue a janela para jogar.</p><p class="menor">O jogo foi feito para uma tela mais larga do que alta.</p>') + `<button type="button">${TOQUE ? 'Já deitei' : 'Continuar assim'}</button>`;
  deite.querySelector('button').onclick = () => deite.remove(); document.documentElement.appendChild(deite);
}

if (TOQUE) {
  document.body.classList.add('toque'); fitUi(); resize();
  document.body.insertAdjacentHTML('beforeend', '<div id="alavanca" class="parada"><i id="alavancaPino"></i></div>');
  canvas.addEventListener('pointerdown', dedoDesce); canvas.addEventListener('pointermove', dedoAnda);
  for (const e of ['pointerup', 'pointercancel']) canvas.addEventListener(e, dedoSobe);
  $('mapCanvas').width = 1000;
  $('prompt').classList.add('on'); $('prompt').onclick = () => interact();
  $('conversa').addEventListener('click', ev => { if (!ev.target.closest('.op')) avancaFala(); });
  for (const b of ['bStart', 'bEntrar']) $(b).addEventListener('click', telaCheia);
  document.addEventListener('contextmenu', e => e.preventDefault());
}
// em segundo plano, a chuva para
document.addEventListener('visibilitychange', () => { if (audio) audio.ac[document.visibilityState === 'hidden' ? 'suspend' : 'resume'](); });
