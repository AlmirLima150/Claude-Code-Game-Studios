// PROTOTYPE - NOT FOR PRODUCTION
// A casa: carrega o cenário modelado e iluminado no Blender (assets/cenario.js), monta paredes
// invisíveis para colisão e mira, e põe no lugar portas, pistas e efeitos (chuva, fachos, poeira).
// Carrega no meio de index.html, depois dos ajudantes e antes das pessoas. As pistas ganham
// forma em pistas.js. Os modelos e a luz vêm de blender/*.py.
'use strict';

// ---- texturas claras, multiplicadas pela cor de cada material ----------------------------------
const cinza = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
/** Desenha repetido nas bordas, para o ladrilho não mostrar emenda. */
const emVolta = (c, w, h, x, y, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.save(); c.translate(x + dx, y + dy); f(c); c.restore(); } };
const fundo = (v) => (c, w, h) => { c.fillStyle = cinza(v); c.fillRect(0, 0, w, h); };
function ruido(c, w, h, n, a, claro = 255, escuro = 90) { for (let i = 0; i < n; i++) { const r = 2 + rng() * 26, x = rng() * w, y = rng() * h, v = rng() < 0.5 ? claro : escuro; emVolta(c, w, h, x, y, (k) => { const g = k.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, cinza(v, a)); g.addColorStop(1, cinza(v, 0)); k.fillStyle = g; k.fillRect(-r, -r, r * 2, r * 2); }); } }
function veios(c, w, h, n, a) { for (let i = 0; i < n; i++) { const x = rng() * w, l = 0.6 + rng() * 2.4, d = (rng() - 0.5) * 14; c.strokeStyle = cinza(rng() < 0.7 ? 60 : 255, a * (0.4 + rng())); c.lineWidth = l; for (const k of [-w, 0, w]) { c.beginPath(); c.moveTo(x + k, 0); c.bezierCurveTo(x + k + d, h * 0.33, x + k - d, h * 0.66, x + k, h); c.stroke(); } } }
function blocos(c, w, h, nx, ny, junta, var_, irregular) { // pedra ou tijolo
  const bw = w / nx, bh = h / ny; c.fillStyle = cinza(120); c.fillRect(0, 0, w, h);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * bw + (j % 2 ? bw / 2 : 0), y = j * bh, e = irregular ? rng() * bw * 0.16 : 0; c.fillStyle = cinza(232 - rng() * var_);
    for (const k of [0, -w]) { c.beginPath(); c.roundRect(x + k + junta + e * 0.5, y + junta, bw - junta * 2 - e, bh - junta * 2, irregular ? 9 : 3); c.fill(); }
  }
  ruido(c, w, h, 150, 0.1);
}
const motivo = { // papéis de parede: baixo contraste, só para a parede respirar
  damasco(c, s) { c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * 0.75, -s * 0.5, s * 0.55, s * 0.35, 0, s); c.bezierCurveTo(-s * 0.55, s * 0.35, -s * 0.75, -s * 0.5, 0, -s); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = cinza(240); c.beginPath(); c.moveTo(0, -s * 0.55); c.bezierCurveTo(s * 0.34, -s * 0.2, s * 0.26, s * 0.2, 0, s * 0.55); c.bezierCurveTo(-s * 0.26, s * 0.2, -s * 0.34, -s * 0.2, 0, -s * 0.55); c.fill(); for (const k of [-1, 1]) { c.fillStyle = cinza(212); c.beginPath(); c.ellipse(k * s * 0.72, s * 0.55, s * 0.12, s * 0.34, k * 0.7, 0, 7); c.fill(); c.beginPath(); c.ellipse(k * s * 0.66, -s * 0.72, s * 0.09, s * 0.26, -k * 0.7, 0, 7); c.fill(); } },
  medalhao(c, s) { c.lineWidth = s * 0.09; c.strokeStyle = c.fillStyle; c.beginPath(); c.ellipse(0, 0, s * 0.72, s * 0.95, 0, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.ellipse(0, s * 0.36, s * 0.11, s * 0.28, 0, 0, 7); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, s * 0.12, 0, 7); c.fill(); },
  samambaia(c, s) { c.strokeStyle = c.fillStyle; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, s); c.quadraticCurveTo(s * 0.25, 0, 0, -s); c.stroke(); for (let i = 0; i < 8; i++) { const y = s * 0.8 - i * s * 0.22; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.24 + s * 0.08, y - s * 0.08, s * 0.27 * (1 - i / 11), s * 0.065, -k * 0.6, 0, 7); c.fill(); } } },
  floral(c, s) { for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); c.beginPath(); c.ellipse(0, s * 0.32, s * 0.2, s * 0.26, 0, 0, 7); c.fill(); c.restore(); } c.beginPath(); c.ellipse(s * 0.5, s * 0.55, s * 0.1, s * 0.28, -0.9, 0, 7); c.fill(); },
};
const papel = (m, s, v = 212) => (c, w, h) => { fundo(240)(c, w, h); for (const [x, y] of [[w / 4, h / 4], [w * 0.75, h * 0.75]]) emVolta(c, w, h, x, y, (k) => { k.fillStyle = cinza(v); motivo[m](k, s); }); ruido(c, w, h, 40, 0.05); };
const TEX_CEN = {
  damasco: papel('damasco', 150, 222), medalhao: papel('medalhao', 140, 224), samambaia: papel('samambaia', 150, 222), floral: papel('floral', 70), buque: papel('floral', 96),
  liso: (c, w, h) => { fundo(240)(c, w, h); ruido(c, w, h, 120, 0.05); },
  listra: (c, w, h) => { fundo(240)(c, w, h); c.fillStyle = cinza(214); c.fillRect(0, 0, w * 0.5, h); c.fillStyle = cinza(196); c.fillRect(0, 0, 6, h); c.fillRect(w * 0.5 - 6, 0, 6, h); ruido(c, w, h, 40, 0.05); },
  listra_fina: (c, w, h) => { fundo(238)(c, w, h); c.fillStyle = cinza(212); for (let i = 0; i < 4; i++) c.fillRect(i * w / 4, 0, i % 2 ? 10 : 30, h); },
  xadrez: (c, w, h) => { fundo(240)(c, w, h); c.fillStyle = cinza(150, 0.16); c.fillRect(0, 0, w / 2, h); c.fillRect(0, 0, w, h / 2); },
  reboco: (c, w, h) => { fundo(236)(c, w, h); ruido(c, w, h, 260, 0.1); for (let i = 0; i < 260; i++) { c.fillStyle = cinza(rng() < 0.5 ? 200 : 255, 0.3); c.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 2); } },
  azulejo: (c, w, h) => { fundo(170)(c, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = cinza(248 - rng() * 22); c.beginPath(); c.roundRect(i * w / 4 + 2, j * h / 4 + 2, w / 4 - 4, h / 4 - 4, 5); c.fill(); } },
  madeira: (c, w, h) => { fundo(232)(c, w, h); veios(c, w, h, 130, 0.13); ruido(c, w, h, 24, 0.06); },
  taco: (c, w, h) => { const n = 4, t = w / n; fundo(150)(c, w, h); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { c.fillStyle = cinza(244 - rng() * 60); const v = (i + j) % 2; const x = i * t + (v ? k * t / 4 : 0), y = j * t + (v ? 0 : k * t / 4), a = v ? t / 4 : t, b = v ? t : t / 4; c.fillRect(x + 1, y + 1, a - 2, b - 2); c.fillStyle = cinza(80, 0.08); for (let q = 0; q < 4; q++) v ? c.fillRect(x + rng() * a, y, 1.5, b) : c.fillRect(x, y + rng() * b, a, 1.5); } },
  tabua: (c, w, h) => { fundo(110)(c, w, h); for (let i = 0; i < 8; i++) { const corte = rng() * h; for (const [y0, y1] of [[0, corte], [corte, h]]) { c.fillStyle = cinza(240 - rng() * 55); c.fillRect(i * w / 8 + 1.5, y0 + 1.5, w / 8 - 3, y1 - y0 - 3); } } veios(c, w, h, 110, 0.1); },
  ladrilho: (c, w, h) => { fundo(120)(c, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = (i + j) % 2 ? cinza(70 - rng() * 12) : cinza(246 - rng() * 24); c.fillRect(i * w / 4 + 1.5, j * h / 4 + 1.5, w / 4 - 3, h / 4 - 3); } ruido(c, w, h, 60, 0.06); },
  ladrilho2: (c, w, h) => { fundo(140)(c, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) emVolta(c, w, h, i * w / 2, j * h / 2, (k) => { const t = w / 2, q = t * 0.16; k.fillStyle = cinza(246 - rng() * 14); k.beginPath(); k.moveTo(q, 2); k.lineTo(t - q, 2); k.lineTo(t - 2, q); k.lineTo(t - 2, t - q); k.lineTo(t - q, t - 2); k.lineTo(q, t - 2); k.lineTo(2, t - q); k.lineTo(2, q); k.fill(); k.fillStyle = cinza(66); k.save(); k.rotate(Math.PI / 4); k.fillRect(-q * 0.62, -q * 0.62, q * 1.24, q * 1.24); k.restore(); }); },
  pedra: (c, w, h) => blocos(c, w, h, 3, 5, 5, 70, true), tijolo: (c, w, h) => blocos(c, w, h, 4, 12, 3, 80, false),
  telha: (c, w, h) => { fundo(150)(c, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const g = c.createLinearGradient(i * w / 6, 0, (i + 1) * w / 6, 0); g.addColorStop(0, cinza(110)); g.addColorStop(0.5, cinza(250 - rng() * 40)); g.addColorStop(1, cinza(110)); c.fillStyle = g; c.fillRect(i * w / 6, j * h / 4 + 5, w / 6, h / 4 - 5); } },
  tecido: (c, w, h) => { fundo(236)(c, w, h); for (let i = 0; i < w; i += 4) { c.fillStyle = cinza(i % 8 ? 255 : 190, 0.16); c.fillRect(i, 0, 2, h); c.fillRect(0, i, w, 2); } },
  relva: (c, w, h) => { fundo(190)(c, w, h); for (let i = 0; i < 2600; i++) { c.strokeStyle = cinza(rng() < 0.5 ? 255 : 90, 0.3); const x = rng() * w, y = rng() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rng() * 6 - 3, y - 4 - rng() * 9); c.stroke(); } ruido(c, w, h, 60, 0.12); },
  mapa: (c, w, h) => { fundo(236)(c, w, h); c.strokeStyle = cinza(110, 0.8); c.lineWidth = 2; for (let k = 0; k < 9; k++) { c.beginPath(); for (let a = 0; a <= 6.4; a += 0.2) { const r = 24 + k * 22 + Math.sin(a * 3 + k * 0.4) * 12 + Math.sin(a * 5) * 7; c.lineTo(w * 0.45 + Math.cos(a) * r * 1.25, h * 0.5 + Math.sin(a) * r); } c.stroke(); } c.strokeStyle = cinza(60, 0.9); c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * 0.7); c.bezierCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.95, w, h * 0.62); c.stroke(); c.fillStyle = cinza(50); c.font = 'bold 34px Georgia'; c.textAlign = 'center'; c.fillText('SERRA DAS BRUMAS', w / 2, h - 28); },
  retrato: (c, w, h) => { // Augusto, de perfil: só silhueta
    const g = c.createRadialGradient(w * 0.6, h * 0.35, 20, w * 0.5, h * 0.5, w * 0.7); g.addColorStop(0, cinza(255)); g.addColorStop(1, cinza(60)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = cinza(26);
    c.beginPath(); c.moveTo(w * 0.1, h); c.quadraticCurveTo(w * 0.16, h * 0.66, w * 0.42, h * 0.62); c.lineTo(w * 0.42, h * 0.52); c.bezierCurveTo(w * 0.28, h * 0.44, w * 0.3, h * 0.18, w * 0.5, h * 0.17); c.bezierCurveTo(w * 0.62, h * 0.17, w * 0.66, h * 0.25, w * 0.65, h * 0.32); c.lineTo(w * 0.7, h * 0.39); c.lineTo(w * 0.655, h * 0.41); c.lineTo(w * 0.65, h * 0.49); c.quadraticCurveTo(w * 0.63, h * 0.53, w * 0.55, h * 0.525); c.lineTo(w * 0.56, h * 0.62); c.quadraticCurveTo(w * 0.86, h * 0.67, w * 0.92, h); c.fill(); },
  quadro: (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, cinza(255)); g.addColorStop(0.5, cinza(200)); g.addColorStop(1, cinza(120)); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { c.fillStyle = cinza(150 - k * 32); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (0.42 + k * 0.13) + Math.sin(x / w * 6.283 * (1 + k) + k) * h * 0.05 + Math.sin(x / w * 6.283 * 3) * h * 0.02); c.lineTo(w, h); c.fill(); } },
};
const texFeita = {};
const texCen = (n) => texFeita[n] || (texFeita[n] = canvasTex(CHEAP ? 256 : 512, CHEAP ? 256 : 512, (c, w, h) => { c.scale(w / 512, h / 512); TEX_CEN[n](c, 512, 512); }));

// ---- reflexo discreto para metal, verniz e pedra molhada -------------------------------------
const reflexo = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0b0f16);
  const p = (cor, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(2.2), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(0xffc68a, 3, 3, 1, 1.6, 1.6); p(0x6f8fb8, -4, 1.5, -2, 2, 3); p(0xff9a5c, -1, -0.5, 4, 1.4, 1);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.04).texture; g.dispose(); return t;
})();

// ---- luz ambiente medida no Blender, para pessoas, portas e pistas ----------------------------
// Uma grade de pontos a cada meio metro guarda a luz que chega dos seis lados; o shader lê a do
// lugar onde a peça está. O cenário fixo não usa isto: tem a própria luz assada (lightMap).
/** No celular a luz assada grande é reduzida a 1024: cabe na memória e quase não se nota. */
function menor(im) {
  if (im.width <= 1024) return im;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 1024, 1024); return c;
}
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
function texDados(mime, b64, o) { const t = new THREE.Texture(); const im = new Image(); im.onload = () => { t.image = TOQUE ? menor(im) : im; t.needsUpdate = true; prontas++; }; esperadas++; im.src = `data:${mime};base64,${b64}`; return Object.assign(t, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o); }
let esperadas = 0, prontas = 0;
const sondas = { 1: null, 2: null };
for (const a in CENARIO.sondas) sondas[a] = { t: texDados('image/png', CENARIO.sondas[a][1], { flipY: false }), faixa: CENARIO.sondas[a][0] };
const uSonda = { uSondaT: { value: null }, uSondaK: { value: 0 } };
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (sh) {
  Object.assign(sh.uniforms, uSonda);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSondaP;').replace('#include <project_vertex>', '#include <project_vertex>\nvSondaP = (modelMatrix * vec4(transformed, 1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vSondaP; uniform sampler2D uSondaT; uniform float uSondaK;
    vec3 sondaFace(float f, vec2 c) { return texture2D(uSondaT, vec2((f * 100. + c.x) / 600., c.y / 68.)).rgb; }
    vec3 sondaLuz(vec3 n) { vec2 c = clamp((vSondaP.xz - vec2(-2., -10.)) * 2., vec2(.5), vec2(99.5, 67.5)); vec3 q = n * n;
      return q.x * sondaFace(n.x > 0. ? 0. : 1., c) + q.y * sondaFace(n.y > 0. ? 2. : 3., c) + q.z * sondaFace(n.z > 0. ? 4. : 5., c); }`)
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
    #ifndef USE_LIGHTMAP
      if (uSondaK > 0.) irradiance += sondaLuz(inverseTransformDirection(normal, viewMatrix)) * uSondaK;
      #ifdef BORDA // contorno frio que separa a pessoa do fundo
        if (uSondaK > 0.) { float borda = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); vec3 pe = sondaLuz(vec3(0., 1., 0.)); irradiance += vec3(.62, .82, 1.15) * dot(pe, vec3(.33)) * uSondaK * borda * 2.2 / max(max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), .09) * .3; }
      #endif
    #endif`);
};

// ---- materiais e malhas do cenário ------------------------------------------------------------
const linear = (hex) => new THREE.Color('#' + hex);
const ACESA = { luz: 0xffcf96, brilho: 0xffe6be, luz_verde: 0x4fae7c, janela_acesa: 0xffd9a0 };
const FORCA = { luz: 1.5, brilho: 3, luz_verde: 0.5, janela_acesa: 0.9 };
const salas = {}; // id -> { malha, luz: {ato: textura}, faixa: {ato}, mats, acesas }
const chuvaMat = std({ map: M.window.map, color: 0x3a4a60, emissive: 0x2a3a52, emissiveIntensity: 0.5, emissiveMap: M.window.map, roughness: 0.1 });
// afinação feita depois de assar: cor do material e textura trocada por cômodo
const COR_FINA = { vinho: '5C2C34', couro_vinho: '5E2A2C', 'jardim:pedra': '4C5054', 'jardim:laje': '4A4E4E' };
const TEX_FINA = { jardim: { pedra: 'reboco', laje: 'reboco' } };
const PASSO_FINO = { damasco: 0.6, medalhao: 0.6, samambaia: 0.62 }; // desenho do papel de parede mais miúdo
const SEM_PECA = new Set(['clarice:g_xale']); // o xale, da cor da pele, furava as mangas do vestido
/** Monta a malha de um cômodo, ou de uma pessoa quando `gente` vem com os dados dela. */
function montaSala(id, pai, gente) {
  const d = gente || CENARIO.salas[id], b = bytes(d.bin).buffer; let o = 0; const n = d.verts;
  const p16 = new Int16Array(b, o, n * 3); o += n * 6 + ((-(n * 6) % 4) + 4) % 4; const n8 = new Int8Array(b, o, n * 4); o += n * 4; const uv1 = new Uint16Array(b, o, n * 2); o += n * 4;
  const idx = n > 65535 ? new Uint32Array(b, o, d.idx) : new Uint16Array(b, o, d.idx);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), cor = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pos[i] = p16[i] * d.esc;
  const familias = new Map(), sala = { id, mats: [], acesas: [], luz: {}, faixa: {} };
  for (const [ini, qtd, nome] of d.grupos) {
    if (SEM_PECA.has(`${id}:${nome}`)) continue;
    const [hex, rug, metal, texBase, passo] = CENARIO.mat[nome], tex0 = (TEX_FINA[id] || {})[nome] || texBase; const esp = nome in ACESA || nome === 'chuva';
    const tex = nome === 'chuva' ? '' : nome.startsWith('tela') ? 'quadro' : tex0; const c = linear(COR_FINA[`${id}:${nome}`] || COR_FINA[nome] || hex);
    const rb = rug >= 0.75 ? 0.92 : rug >= 0.5 ? 0.6 : 0.38; const chave = esp ? nome : `${tex}|${rb}|${metal ? 1 : 0}`;
    if (!familias.has(chave)) familias.set(chave, { nome, esp, tex, rb, metal, partes: [] }); familias.get(chave).partes.push([ini, qtd]);
    let q = null; if (tex === 'mapa' || tex === 'retrato') { q = [1e9, 1e9, -1e9, -1e9]; }
    const s = tex === 'quadro' ? 0.9 : (passo || 1) * (PASSO_FINO[tex] || 1);
    const proj = (v) => { const nx = n8[v * 4], ny = n8[v * 4 + 1], nz = n8[v * 4 + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), x = pos[v * 3] + d.centro[0], y = pos[v * 3 + 1], z = pos[v * 3 + 2] + d.centro[1]; return ay > ax && ay > az ? [x, -z] : ax > az ? [nx > 0 ? -z : z, y] : [nz > 0 ? x : -x, y]; };
    for (let i = ini; i < ini + qtd; i++) { const v = idx[i], [a, e] = proj(v); uv[v * 2] = a / s; uv[v * 2 + 1] = e / s; cor[v * 3] = c.r; cor[v * 3 + 1] = c.g; cor[v * 3 + 2] = c.b; if (q && Math.abs(n8[v * 4 + 2]) > 100) { q[0] = Math.min(q[0], a); q[1] = Math.min(q[1], e); q[2] = Math.max(q[2], a); q[3] = Math.max(q[3], e); } }
    if (q) for (let i = ini; i < ini + qtd; i++) { const v = idx[i], [a, e] = proj(v); uv[v * 2] = (a - q[0]) / (q[2] - q[0]); uv[v * 2 + 1] = (e - q[1]) / (q[3] - q[1]); }
  }
  const geo = new THREE.BufferGeometry(), ni = new idx.constructor(idx.length); let w = 0;
  for (const f of familias.values()) {
    const ini = w; for (const [a, q] of f.partes) { ni.set(idx.subarray(a, a + q), w); w += q; }
    geo.addGroup(ini, w - ini, sala.mats.length);
    let m;
    if (f.nome === 'chuva') m = chuvaMat;
    else if (f.esp) { m = std({ color: 0x8a7a62, emissive: ACESA[f.nome], emissiveIntensity: FORCA[f.nome], roughness: 0.7, side: THREE.DoubleSide }); if ((id !== 'jardim' && id !== 'adega') || f.nome === 'janela_acesa') sala.acesas.push([m, FORCA[f.nome]]); }
    else m = std({ vertexColors: true, map: f.tex ? texCen(f.tex) : null, roughness: f.rb, metalness: f.metal ? 0.6 : 0, envMap: f.metal || f.rb < 0.7 ? reflexo : null, envMapIntensity: f.metal ? 0.55 : f.rb < 0.5 ? 0.1 : 0.05, side: f.tex === 'tecido' || (!f.tex && f.rb > 0.7) ? THREE.DoubleSide : THREE.FrontSide });
    m.userData.cen = !f.esp && !gente; sala.mats.push(m);
    if (gente && !f.esp) { m.aoMap = sala.ao || (sala.ao = texDados('image/jpeg', d.ao, { channel: 1, colorSpace: THREE.NoColorSpace })); m.defines.BORDA = 1; }
    if (gente && f.nome === 'brilho') m.emissiveIntensity = id === 'tonico' ? 2.4 : 0.35;
  }
  geo.setIndex(new THREE.BufferAttribute(ni, 1)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(n8, 4, true));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2, true)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  sala.malha = new THREE.Mesh(geo, sala.mats); sala.malha.castShadow = sala.malha.receiveShadow = true; sala.malha.position.set(d.centro[0], 0, d.centro[1]); (pai || world).add(sala.malha);
  if (gente) { delete d.bin; delete d.ao; return sala; }
  for (const a in d.luz) { sala.luz[a] = texDados('image/jpeg', d.luz[a][1], { channel: 1 }); sala.faixa[a] = d.luz[a][0]; }
  delete d.bin; delete d.luz; salas[id] = sala; return sala;
}
/** Troca a luz assada da casa inteira: 1 = lâmpadas acesas, 2 = velas e janela. */
function luzDoAto(ato) {
  for (const id in salas) {
    const s = salas[id], a = s.luz[ato] ? ato : 1;
    for (const m of s.mats) if (m.userData.cen) { const novo = !m.lightMap; m.lightMap = s.luz[a] || null; m.lightMapIntensity = Math.PI * (s.faixa[a] || 0) * tune.bakeGain; if (novo) m.needsUpdate = true; }
    for (const [m, f] of s.acesas) m.emissiveIntensity = ato === 2 ? 0.03 : f;
  }
  const q = sondas[ato] || sondas[1]; if (q) { uSonda.uSondaT.value = q.t; uSonda.uSondaK.value = Math.PI * q.faixa * tune.bakeGain; }
}

/** Uma pessoa do caso, modelada no Blender (blender/gente.py). */
function pessoa(quem) { const g = new THREE.Group(); montaSala(quem, g, CENARIO.gente[quem]); return g; }

// ---- planta: cômodos, paredes invisíveis para bater e tapar a mira ----------------------------
// (metros) biblioteca x0-8 z0-8 · vestíbulo x8-12 z0-16 · jantar x0-8 z8-16 · escritório x12-20 z0-8
// copa x12-20 z8-16 · corredor x8-28 z16-19 com 5 quartos ao sul (z19-24) · jardim ao norte (z<0) · adega à parte.
const gaps = [], ROOMS3D = [];
function gap(axis, at, a, b, h = 2.2) { gaps.push({ axis, at, a, b, h }); }
/** Caixa que não aparece: tapa a mira e, se pedido, o passo. */
function bloco(w, h, d, x, y, z, colide) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y + h / 2, z); m.updateMatrixWorld(); rayBlockers.push(m); if (colide) addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2); return m; }
const parado = (x, z, w, d) => addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
function wallLine(axis, at, a, b, inward) {
  const off = inward * WT / 2; let cur = a; const pieces = [];
  for (const g of gaps.filter(g => g.axis === axis && Math.abs(g.at - at) < 0.01 && g.b > a && g.a < b).sort((p, q) => p.a - q.a)) { if (g.a > cur) pieces.push([cur, g.a, 0]); pieces.push([Math.max(g.a, a), Math.min(g.b, b), g.h]); cur = g.b; }
  if (cur < b) pieces.push([cur, b, 0]);
  for (const [p0, p1, y0] of pieces) { const len = p1 - p0, mid = (p0 + p1) / 2; if (len > 0.001) axis === 'x' ? bloco(len, WALL_H - y0, WT, mid, y0, at + off, !y0) : bloco(WT, WALL_H - y0, len, at + off, y0, mid, !y0); }
}
function room(id, caseRoom, x0, x1, z0, z1, name, outdoor = false) {
  ROOMS3D.push({ id, caseRoom, x0, x1, z0, z1, name, outdoor }); if (outdoor) return;
  wallLine('x', z0, x0, x1, 1); wallLine('x', z1, x0, x1, -1); wallLine('z', x0, z0, z1, 1); wallLine('z', x1, z0, z1, -1);
}
function roomAt(x, z) { return ROOMS3D.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); }
gap('z', 8, 3.4, 4.6); gap('z', 8, 11.4, 12.6); gap('z', 12, 3.4, 4.6); gap('z', 12, 11.4, 12.6);
gap('x', 0, 9.4, 10.6); gap('x', 16, 9.4, 10.6);
const BED = [['rafael', 10], ['marina', 14], ['clarice', 18], ['otavio', 22], ['vicente', 26]];
for (const [, cx] of BED) gap('x', 19, cx - 0.5, cx + 0.5);
gap('z', 0, 2.3, 3.7, 2.2); // vão da passagem secreta, escondido atrás da estante
room('biblioteca', 'biblioteca', 0, 8, 0, 8, 'Biblioteca');
room('vestibulo', 'vestibulo', 8, 12, 0, 16, 'Vestíbulo');
room('jantar', 'jantar', 0, 8, 8, 16, 'Sala de jantar');
room('escritorio', 'escritorio', 12, 20, 0, 8, 'Escritório');
room('copa', 'copa', 12, 20, 8, 16, 'Copa');
room('corredor', 'quartos', 8, 28, 16, 19, 'Ala dos quartos');
for (const [who, cx] of BED) room('q_' + who, 'quartos', cx - 2, cx + 2, 19, 24, 'Quarto de ' + (who === 'otavio' ? 'Dr. Otávio' : susById[who].name.split(' ')[0]));
room('alcova', 'biblioteca', -1.6, 0, 2.3, 3.7, 'Passagem secreta');
room('jardim', 'vestibulo', -1, 21, -10, 0, 'Jardim', true);
room('adega', 'adega', 40, 48, -8, 0, 'Adega');

const QS = BED.map(([w]) => 'q_' + w), PUBLICAS = ['vestibulo', 'escritorio', 'copa', 'corredor', 'jardim'];
const VISTA = { // o que dá para ver de cada cômodo pelas portas; o resto nem é desenhado
  biblioteca: [...PUBLICAS, 'alcova', 'estante_movel'], vestibulo: ['biblioteca', 'jantar', ...PUBLICAS, 'estante_movel', ...QS], jantar: ['biblioteca', 'estante_movel', ...PUBLICAS], escritorio: ['biblioteca', 'jantar', 'estante_movel', ...PUBLICAS],
  copa: ['biblioteca', 'jantar', 'estante_movel', ...PUBLICAS], corredor: ['vestibulo', 'jardim', ...QS], jardim: ['vestibulo', 'corredor', 'biblioteca', 'escritorio', 'jantar', 'copa'], adega: [], alcova: ['biblioteca', 'estante_movel', 'vestibulo', 'escritorio'],
};
for (const q of QS) VISTA[q] = ['corredor', 'vestibulo'];
let vistaDe = null;
/** Mostra só o cômodo atual e os que aparecem pelas portas (malhas fixas e o que está solto neles). */
function mostraCasa(id, tudo = false) {
  if (!tudo && vistaDe === id) return; vistaDe = tudo ? null : id;
  const ve = new Set([id, ...(VISTA[id] || [])]);
  for (const k in salas) salas[k].malha.visible = tudo || ve.has(k);
  for (const o of soltos) { const r = roomAt(o.position.x, o.position.z), on = tudo || !r || ve.has(r.id) || r.id === 'alcova'; o.traverse(m => m.layers.set(on ? 0 : 1)); }
  ceu.visible = tudo || ve.has('jardim'); chuva.visible = ceu.visible;
}
const soltos = interactables.slice(0, 0); // portas, velas, pistas e pessoas: preenchido em pistas.js

// ---- cenário fixo ----
for (const id of Object.keys(CENARIO.salas)) if (id !== 'estante_movel') montaSala(id);

// ---- luzes que se mexem: a lareira e o sopro da passagem. O resto está assado ------------------
const fogoLuz = new THREE.PointLight(0xff7a2a, 0, 6, 2); fogoLuz.position.set(5.4, 0.55, 7.1); world.add(fogoLuz);
const alcovaLuz = new THREE.PointLight(0x7a9ac8, 0, 4, 2); alcovaLuz.position.set(-0.9, 0.3, 3.0); world.add(alcovaLuz);
const chamas = [], velas = [];
function addCandle(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  cyl(0.055, 0.065, 0.015, M.brass, 0, 0, 0, { parent: g }); cyl(0.022, 0.026, 0.15, M.wax, 0, 0.015, 0, { parent: g });
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.055, 8), M.flame); fl.position.y = 0.2; g.add(fl); chamas.push(fl); g.visible = false; velas.push(g); soltos.push(g);
}
for (const v of [[4.8, 0.64, 3.85], [6.2, 1.32, 7.62], [11.7, 0.8, 6.55], [8.4, 1.05, 5.4], [11.7, 0.8, 10.1], [3.3, 0.8, 11], [5.1, 0.8, 11], [16.62, 0.76, 2.35], [19.45, 0.8, 5.42], [16.15, 0.9, 11.75], [12, 0.78, 16.28], [23.7, 0.52, 16.34], ...BED.map(([, cx]) => [cx - 1.42, 0.74, 20.92])]) addCandle(...v);

// ---- fachos de luz da janela: a chuva acende uma cunha pálida no ar ----------------------------
const fachoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
  vertexShader: 'attribute float t; varying float vT; varying vec3 vN, vV; void main(){ vT = t; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform float k; varying float vT; varying vec3 vN, vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(vec3(.42, .55, .78) * pow(1. - vT, 1.6) * smoothstep(.0, .8, f) * smoothstep(.15, 1.4, -vV.z) * .028 * k, 1.); }' });
function facho(x, y, z, w, h, dx, dz) {
  const f = new THREE.Vector3(x + dx * 3.6 - dz * 0.9, y + 2.3, z + dz * 3.6 + dx * 0.9), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3(x + (dz ? a * w / 2 : 0), y + b * h / 2, z + (dx ? a * w / 2 : 0)));
  const fim = q.map(p => { const d = p.clone().sub(f); return f.clone().add(d.multiplyScalar(1 + 0.95 * p.y / (f.y - p.y))); }); const P = [], T = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const [v, t] of [[q[i], 0], [q[j], 0], [fim[j], 1], [q[i], 0], [fim[j], 1], [fim[i], 1]]) { P.push(v.x, v.y, v.z); T.push(t); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('t', new THREE.Float32BufferAttribute(T, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, fachoMat); m.renderOrder = 5; world.add(m); return m;
}
facho(4, 1.85, 0, 1.3, 1.5, 0, -1); facho(0, 1.85, 12, 1.6, 1.5, -1, 0); facho(20, 1.85, 2.5, 1.2, 1.4, 1, 0); facho(20, 1.85, 13.5, 1.2, 1.2, 1, 0); facho(28, 1.75, 17.5, 1, 1.3, 1, 0); facho(24, 1.72, 16, 1, 1.25, 0, -1);
for (const [, cx] of BED) facho(cx + 0.9, 1.87, 24, 0.9, 1.15, 0, 1);

// ---- céu, chuva e poeira ----
const ceu = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, fl: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 d; uniform float t, fl; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
    void main(){ vec3 q = normalize(d); vec2 p = q.xz / max(q.y + .18, .05); float c = n(p * 1.6 + t * .03) * .6 + n(p * 3.7 - t * .05) * .3 + n(p * 9.) * .1; float lua = pow(max(dot(q, normalize(vec3(.45, .5, -.74))), 0.), 22.);
      vec3 cor = mix(vec3(.022, .034, .055), vec3(.05, .072, .11), smoothstep(.35, .8, c)); cor += vec3(.18, .24, .34) * lua * smoothstep(.75, .3, c) + vec3(.1, .13, .18) * lua * .5; cor += fl * vec3(.5, .6, .8) * (.25 + c); gl_FragColor = vec4(mix(vec3(.024, .034, .05), cor, smoothstep(-.02, .22, q.y)), 1.); }` }));
ceu.position.set(10, 0, -5); world.add(ceu);
const chuvaU = { t: { value: 0 }, fl: { value: 0 } };
const chuva = (() => {
  const n = Math.floor(tune.rainDrops), P = new Float32Array(n * 6), E = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = -1 + rng() * 22, y = rng() * 6, z = -10 + rng() * 9.6; P.set([x, y, z, x, y, z], i * 6); E[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('ponta', new THREE.BufferAttribute(E, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: chuvaU,
    vertexShader: 'attribute float ponta; uniform float t; varying float a; void main(){ vec3 p = position; float v = 8. + fract(p.x * 7.3) * 3.; p.y = mod(p.y - t * v, 6.) + ponta * .32; p.x += p.y * .1; vec4 q = modelViewMatrix * vec4(p, 1.); a = smoothstep(.3, 1.2, -q.z) * exp(q.z * .13) * (.4 + .6 * ponta); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform float fl; varying float a; void main(){ gl_FragColor = vec4(vec3(.3, .38, .5) * a * (.42 + fl), 1.); }' }));
  m.frustumCulled = false; world.add(m); return m;
})();
const poeira = (() => { // grãos no ar que só aparecem perto da luz da mão
  const n = 150, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = rng() * 5;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, olho: { value: new THREE.Vector3() }, k: { value: 1 }, px: { value: 1 } },
    vertexShader: 'uniform float t, px; uniform vec3 olho; varying float a; void main(){ vec3 p = position + vec3(sin(t * .11 + position.y * 3.), -t * .03, cos(t * .09 + position.x * 2.)) * .5; p = mod(p - olho, 5.) - 2.5; vec4 q = viewMatrix * vec4(olho + p, 1.); vec2 c = q.xy / -q.z; a = smoothstep(.35, .9, -q.z) * smoothstep(2.6, 1.4, -q.z) * smoothstep(.75, .1, length(c)); gl_Position = projectionMatrix * q; gl_PointSize = px * 2.4 / max(-q.z, .3); }',
    fragmentShader: 'uniform float k; varying float a; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .82, .6) * a * smoothstep(.5, .1, r) * .16 * k, 1.); }' }));
  m.frustumCulled = false; m.renderOrder = 6; world.add(m); return m;
})();

// ==== colisões do mobiliário (as formas estão no cenário) =======================================
// biblioteca
const estanteCol = addCollider(0.1, 0.56, 1.6, 4.4), alcoveCol = addCollider(-1.6, -0.3, 2.3, 3.7);
bloco(0.45, 2.6, 2.4, 0.33, 0, 6.3, true); bloco(1.4, 2.4, 0.36, 5.85, 0, 0.3, true); parado(1.6, 0.32, 1.4, 0.4); parado(7.2, 0.95, 0.85, 0.85); parado(3.9, 4.4, 0.9, 0.9); parado(4.8, 3.6, 0.6, 0.6);
bloco(1.5, 0.75, 0.75, 6.6, 0, 6.7, true); parado(6.75, 7.4, 0.7, 0.6); addCollider(4.35, 6.45, 7.25, 8); bloco(1.8, 3, 0.4, 5.4, 0, 7.8);
// vestíbulo
parado(11.45, 1.6, 0.5, 0.6); parado(8.35, 14, 0.4, 1.4); parado(11.7, 6.2, 0.4, 1); parado(11.7, 9.8, 0.36, 0.9); bloco(0.5, 1.05, 1.6, 8.37, 0, 6, true); parado(8.42, 0.42, 0.45, 0.45); parado(8.4, 15.6, 0.45, 0.45); parado(11.6, 15.6, 0.45, 0.45); parado(11.7, 0.55, 0.25, 0.25);
for (const z of [5.0, 10.9]) for (const x of [8.13, 11.87]) parado(x, z, 0.16, 0.28);
// jantar
bloco(3.6, 0.72, 1.1, 4.2, 0, 11); addCollider(2.3, 6.1, 9.9, 12.1); parado(4.82, 12.3, 0.45, 0.4); addCollider(1.8, 2.4, 10.7, 11.3); parado(2, 14.6, 0.9, 0.9); bloco(0.5, 1.9, 1.9, 7.7, 0, 14.5, true); parado(4.2, 8.36, 1.8, 0.48); bloco(1.5, 1.2, 0.62, 5.2, 0, 15.57, true); parado(5.2, 14.85, 0.36, 0.36); parado(0.45, 8.5, 0.4, 0.4); parado(1.05, 14.8, 0.4, 0.45); parado(2.4, 15.5, 0.45, 0.4);
// escritório
bloco(1.8, 0.76, 0.9, 16, 0, 2.55, true); parado(16, 1.8, 0.7, 0.7); parado(19.4, 5.2, 0.6, 0.6); parado(13.2, 0.5, 0.7, 0.6); bloco(2.6, 2.4, 0.4, 17.8, 0, 0.32, true); parado(14.35, 2.3, 0.6, 0.6); bloco(0.5, 1.35, 1.8, 12.37, 0, 6.6, true); parado(15.6, 7.43, 1.9, 0.84); parado(16.95, 7.5, 0.4, 0.4); parado(19.4, 0.6, 0.55, 0.55);
// copa
bloco(2.4, 0.2, 1.1, 16, 0.7, 11.4); parado(16, 11.4, 2.4, 1.1); bloco(0.7, 0.9, 3, 19.6, 0, 13.5, true); parado(19.6, 15.4, 0.66, 1); bloco(0.7, 1.6, 0.65, 12.5, 0, 8.5, true); bloco(1.8, 2, 0.48, 15.2, 0, 8.36, true); parado(15, 15.5, 0.9, 0.7); parado(15, 14.85, 0.36, 0.36); parado(17.9, 15.6, 0.8, 0.5); parado(12.6, 15.3, 0.5, 0.5);
// ala dos quartos
parado(12, 16.28, 0.8, 0.32); bloco(0.56, 2, 1.2, 8.4, 0, 17.9, true); parado(24, 16.34, 1.1, 0.4);
for (const [who, cx] of BED) { bloco(1.5, 0.62, 2, cx + 0.9, 0, 22.9, true); parado(cx - 0.1, 23.6, 0.4, 0.4); bloco(0.6, 2, 1.1, cx - 1.64, 0, 23.3, true); parado(cx - 1.57, 20.6, 0.63, 0.9); if (who !== 'vicente') parado(cx - 1.0, 20.9, 0.4, 0.4); }
bloco(0.4, 1, 1, 11.75, 0, 20.9, true); parado(11.81, 19.5, 0.14, 0.6); parado(8.45, 19.5, 0.46, 0.6); parado(15.6, 20.6, 0.5, 0.9); parado(19.62, 20.6, 0.42, 0.9); parado(18.98, 20.6, 0.36, 0.42); parado(19.45, 21.55, 0.66, 0.6); parado(23.62, 20.6, 0.42, 0.8); parado(23.35, 21.75, 0.95, 0.3); parado(27.6, 20.6, 0.5, 0.9); parado(24.6, 21.6, 0.5, 0.5);
// jardim
addCollider(-1, 9.4, -0.4, -0.12); addCollider(10.6, 21, -0.4, -0.12); bloco(10.4, 6, 0.2, 4.2, 0, -0.22); bloco(10.4, 6, 0.2, 15.8, 0, -0.22);
bloco(22, 1.6, 0.6, 10, 0, -9.7, true); bloco(0.6, 1.6, 10, -0.9, 0, -5, true); bloco(0.6, 1.6, 10, 20.9, 0, -5, true); bloco(2.6, 2.2, 2.2, 3, 0, -7, true); parado(15, -6, 1.15, 1.15); parado(4.2, -0.72, 8.4, 0.6); parado(16, -0.72, 8.4, 0.6); parado(8.95, -0.75, 0.45, 0.45); parado(11.05, -0.75, 0.45, 0.45); parado(18.6, -7.6, 0.5, 0.5); parado(11.2, -9, 1.4, 0.45); parado(7.5, -1.2, 0.2, 0.2); parado(5.0, -8.4, 1.0, 0.8);
// adega
for (const z of [-6.6, -4, -1.4]) bloco(0.5, 2, 2.4, 40.4, 0, z, true); addCollider(46.3, 47.3, -7.4, -4.1); addCollider(40.9, 42.1, -1.8, -0.6); parado(44, -4, 0.6, 0.6); parado(43, -7.55, 1.2, 0.6); parado(45.2, -7.45, 0.7, 0.7); parado(45, -0.4, 1.6, 0.5); addCollider(46.5, 48, -7.9, -7.1);

// ==== pistas e portas: onde ficam. A forma de cada uma é feita em pistas.js ======================
const vulto = (pai, w, h, d, y = 0) => box(w, h, d, GHOST, 0, y, 0, { parent: pai }); // alvo invisível para a mira
// biblioteca
const estantePivot = new THREE.Group(); estantePivot.position.set(0.12, 0, 1.6); world.add(estantePivot); // gira na dobradiça norte
const estante = inter('Estante de livros antigos', 0, 0, { data: { clues: ['vela', 'passagem'], idle: 'Livros antigos sobre a serra. "História da Serra", tomos I a IV. Nada estranho... à luz elétrica.' }, glintY: 1.4 });
world.remove(estante); estantePivot.add(estante); estante.position.set(0.22, 0, 1.4); rayBlockers.push(vulto(estante, 0.44, 2.6, 2.9));
{ const m = montaSala('estante_movel', estantePivot).malha; m.position.set(0.34 - 0.12, 0, 3.0 - 1.6); }
const escada = inter('Escada em caracol', -0.6, 3.0, { data: { action: () => descend() }, glint: false }); vulto(escada, 0.6, 2.2, 1.3); escada.visible = false;
const tapete = inter('Tapete junto à estante', 1.25, 3.0, { data: { clues: ['barro'] }, glintY: 0.15 });
vulto(tapete, 0.95, 0.3, 1.15); // alvo maior que o barro: não exige pontaria no chão
const janela = inter('Janela da biblioteca', 4.0, 0.16, { data: { clues: ['janela'] }, glintY: 1.5 }); vulto(janela, 1.4, 1.5, 0.05, 1.1);
const corpo = inter('O corpo de Augusto', 3.9, 4.4, { ry: Math.PI * 0.85, data: { flavor: 'O Sr. Augusto Brandão, coberto com um lençol na própria poltrona. O Dr. Otávio já examinou o corpo. A mão direita ainda pende para o lado da mesinha.' }, glint: false });
fillModel(corpo, 'poltrona_corpo', () => { const l = std({ color: 0xb9b1a2, roughness: 1 }); box(0.8, 0.42, 0.75, M.leatherRed, 0, 0, 0, { parent: corpo }); box(0.62, 0.7, 0.4, l, 0, 0.42, -0.1, { parent: corpo }); sphere(0.14, l, 0.1, 1.1, -0.12, { parent: corpo }); });
const decantador = inter('Decantador de cristal', 4.92, 3.5, { y: 0.64, data: { clues: ['decantador'] }, glintY: 0.42 });
const taca = inter('Taça de conhaque', 4.65, 3.72, { y: 0.64, data: { clues: ['taca'] }, glintY: 0.25 });
const foto = inter('Porta-retratos', 7.1, 6.5, { y: 0.753, glint: false, data: { flavor: 'Augusto, bem mais moço, com uma menina de tranças no colo. Atrás, a lápis: "Clarice, 7 anos, na ponte da serra". O vidro está limpo; alguém o segura com frequência.' } });
const contrato = inter('Contrato sobre a escrivaninha', 6.5, 6.6, { y: 0.753, data: { clues: ['contrato'] }, glintY: 0.15 });
const relogio = inter('Relógio de parede caído', 2.5, 7.3, { data: { clues: ['relogio'] }, glintY: 0.35 });
const porta = inter('Porta da biblioteca', 7.88, 4.0, { data: { clues: ['porta'] }, glintY: 1.2 });
// vestíbulo
const capa = inter('Capa de chuva preta', 11.4, 1.75, { data: { clues: ['capa', 'capa2'] }, glintY: 1.0 });
const chapeu = inter('Chapéu de abas largas', 11.45, 1.6, { y: 1.72, data: { clues: ['chapeu'] }, glintY: 0.2 });
const jornal = inter('Recorte de jornal emoldurado', 8.09, 8.0, { y: 1.3, data: { clues: ['lenda'] }, glintY: 0.4 });
const portaJardim = inter('Porta de serviço para o jardim', 10.0, 0.15, { data: { clues: ['portajardim'] }, glintY: 1.1 });
// jantar
const toalha = inter('Mancha na toalha', 4.2, 11.0, { y: 0.803, data: { clues: ['toalha'] }, glintY: 0.2 });
const janelaJantar = inter('Janela para o jardim', 0.16, 12.0, { data: { clues: ['janelajardim'] }, glintY: 1.5 }); vulto(janelaJantar, 0.05, 1.5, 1.6, 1.1);
const cartas = inter('Mesa de cartas', 2.0, 14.6, { y: 0.762, data: { clues: ['cartas'] }, glintY: 0.2 });
// primeira aparição: um relâmpago mostra uma figura de capa do lado de fora da janela
const ghostTex = new THREE.Texture(imagens.coronel); ghostTex.colorSpace = THREE.SRGBColorSpace; imagens.coronel.decode().then(() => { ghostTex.needsUpdate = true; });
ghostTex.wrapS = ghostTex.wrapT = THREE.ClampToEdgeWrapping;
const ghost = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.08), new THREE.MeshBasicMaterial({ map: ghostTex, transparent: true, opacity: 0, depthWrite: false }));
ghost.position.set(0.012, 1.68, 12.25); ghost.rotation.y = Math.PI / 2; world.add(ghost);
// escritório
const mataborrao = inter('Mata-borrão', 15.8, 2.7, { y: 0.763, data: { clues: ['mataborrao'] }, glintY: 0.15 });
const gaveta = inter('Gaveta da escrivaninha', 16.55, 3.1, { y: 0.48, data: { clues: ['promissoria'] }, glintY: 0.25 });
const telefone = inter('Telefone e registro de chamadas', 19.3, 5.2, { y: 0.8, data: { clues: ['telefone'] }, glintY: 0.35 });
const cofre = inter('Cofre aberto', 13.2, 0.5, { data: { clues: ['testamento'] }, glintY: 0.95 }); vulto(cofre, 0.7, 0.85, 0.62);
// copa
const bandeja = inter('Bandeja de prata', 15.6, 11.3, { y: 0.9, data: { clues: ['bandeja'] }, glintY: 0.2 });
const pedidos = inter('Caderno de pedidos', 16.6, 11.4, { y: 0.9, data: { clues: ['pedidos'], idle: 'Vicente pousa a mão enluvada em cima do caderno. "É coisa da casa, senhor. Se eu soubesse que o conhaque tem a ver com a minha copa, seria diferente."' }, glintY: 0.2 });
const samambaia = inter('Vaso de samambaia', 12.6, 15.3, { data: { clues: ['frasco'] }, glintY: 0.7 });
const chaves = inter('Quadro de chaves', 19.9, 9.6, { y: 1.4, data: { clues: ['chaveadega'] }, glintY: 0.3 });
const cesto = inter('Cesto embaixo da mesa', 16.3, 12.25, { data: { clues: ['garrafas'] }, glintY: 0.5 }); cesto.visible = false;
// ala dos quartos
const portaQuartos = new THREE.Group(); portaQuartos.position.set(9.4, 0, 16.0); world.add(portaQuartos);
const quartosGate = addCollider(9.4, 10.6, 15.85, 16.15, {
  on: () => !unlocked('quartos'),
  msg: () => 'Trancada. Vicente guarda a chave da ala dos hóspedes: "Só quando o senhor tiver um bom motivo, detetive."',
});
const quartosDoorInter = inter('Porta da ala dos quartos', 10.0, 16.0, { glint: false, data: { flavor: () => unlocked('quartos') ? 'Aberta.' : quartosGate.msg() } }); vulto(quartosDoorInter, 1.2, 2.2, 0.2);
const sapatos = inter('Sapatos secando no aquecedor', 11.55, 19.5, { data: { clues: ['sapatos'] }, glintY: 0.3 });
const pasta = inter('Pasta de couro', 8.5, 20.6, { y: 0.74, data: { clues: ['plantas'], idle: 'A pasta de couro de Rafael, fechada com fivela. Sem nada que ligue Rafael ao Coronel, você não tem motivo para abrir a pasta de um advogado.' }, glintY: 0.2 });
const colonia = inter('Frasco de colônia', 9.78, 23.5, { y: 0.55, data: { clues: ['colonia'] }, glintY: 0.2 });
const lareiraQ = inter('Lareira do quarto', 11.7, 20.9, { y: 0.06, data: { clues: ['carta_queimada'], idle: () => state.act === 1 ? 'Uma lareira pequena, fria e limpa. Ninguém acendeu fogo aqui esta noite.' : 'A lareira está morna, e do corredor Rafael não tira os olhos de você. "Procura alguma coisa, detetive?" Falta uma prova de que ele mentiu para você revirar as cinzas.' }, glintY: 0.4 }); vulto(lareiraQ, 0.35, 0.7, 0.54);
vulto(lareiraQ, 0.75, 0.8, 1.15); // a boca da lareira inteira serve de alvo
const enredo = inter('Caderno de Marina', 12.5, 20.6, { y: 0.74, data: { clues: ['enredo'] }, glintY: 0.2 });
const livro = inter('Livro na cabeceira', 13.78, 23.5, { y: 0.55, data: { clues: ['livro'] }, glintY: 0.2 });
const cobrancas = inter('Cartas na mesa de cabeceira', 17.78, 23.5, { y: 0.55, data: { clues: ['cobrancas'] }, glintY: 0.2 });
const maleta = inter('Maleta do médico', 22.6, 22.4, { y: 0.695, data: { clues: ['sedativo'] }, glintY: 0.35 });
const cadeiraV = inter('Cadeira com joelheira', 24.6, 21.6, { ry: 0.5, data: { clues: ['joelho'] }, glintY: 0.7 });
// jardim
const adegaDoor = inter('Porta da adega', 4.33, -7.0, { data: { action: () => enterCellarFromGarden() }, glint: false });
const statueInter = inter('Estátua do Coronel', 15, -6, { glint: false, data: { flavor: '"Cel. Brandão, 1838-1890". A capa de pedra está coberta de musgo. Fantasmas, pelo visto, não precisam de estátua para passear.' } }); vulto(statueInter, 1, 2.9, 1);
// adega
const escadaAdega = inter('Escada em caracol', 41.5, -1.2, { glintY: 1.4, data: { clues: ['escada_adega'], action: () => {
  if (state.passageOpen >= 1) { ascend(); return; }
  examineObj({ userData: { label: 'Escada em caracol', clues: ['escada_adega'] } });
} } }); vulto(escadaAdega, 1.2, 2.5, 1.2);
const portaAdegaDentro = inter('Porta da adega (para o jardim)', 47.9, -2.0, { data: { action: () => exitCellar() }, glint: false });
