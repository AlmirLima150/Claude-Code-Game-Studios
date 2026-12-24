// PROTOTYPE - NOT FOR PRODUCTION
// Exame de perto: a pista abre na mão do detetive. Arrastar gira, a roda aproxima e os
// pontos âmbar são detalhes para clicar. Os textos ficam em cases/*.exames.js; aqui, os
// modelos (MODELOS) e a tela. Carrega depois do script de index.html e usa os ajudantes dele.
'use strict';

// ---- cena própria, com a luz do lampião ou da vela ---------------------------------------
const exScene = new THREE.Scene();
const exCam = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 30);
const exPivot = new THREE.Group(); exScene.add(exPivot);
const exHemi = new THREE.HemisphereLight(0x9fb0cc, 0x4a3a2c, 1.5); exScene.add(exHemi);
const exKey = new THREE.SpotLight(0xffd2a0, 46, 12, 0.6, 0.6, 1.7);
exKey.position.set(1.7, 2.3, 2.7); exKey.castShadow = !CHEAP; exKey.shadow.mapSize.set(1024, 1024); exKey.shadow.bias = -0.0006; exKey.shadow.normalBias = 0.02;
exScene.add(exKey, exKey.target);
const exRim = new THREE.DirectionalLight(0x9fbce8, 2.2); exRim.position.set(-2.5, 1.2, -2); exScene.add(exRim);
const exFrente = new THREE.DirectionalLight(0xffe2c0, 0.8); exFrente.position.set(-1.2, 0.6, 3); exScene.add(exFrente);
// fundo: o cômodo como está agora, desfocado uma vez ao abrir
const exCru = new THREE.WebGLRenderTarget(480, 270, { type: THREE.HalfFloatType }), exBack = new THREE.WebGLRenderTarget(240, 135, { type: THREE.HalfFloatType });
const exBorra = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: exCru.texture } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'varying vec2 v; uniform sampler2D t; void main(){ vec3 c = vec3(0.); float s = 0.; for (float i = 0.; i < 48.; i++) { float r = sqrt(i / 48.) * .045, a = i * 2.39996; vec3 q = min(texture2D(t, v + vec2(cos(a) * r * .5625, sin(a) * r)).rgb, vec3(1.2)); c += q; s += 1.; } gl_FragColor = vec4(c / s, 1.); }' }));
exBorra.frustumCulled = false; const exBorraCena = new THREE.Scene(); exBorraCena.add(exBorra);
exScene.background = exBack.texture; exScene.backgroundIntensity = 0.4;
function fundoDesfocado() { renderer.setRenderTarget(exCru); renderer.render(world, camera); renderer.setRenderTarget(exBack); renderer.render(exBorraCena, exCam); renderer.setRenderTarget(null); }

// ---- ajudantes de modelo -------------------------------------------------------------------
const HAND_FONT = "'Segoe Print', 'Bradley Hand', 'Comic Neue', Georgia, serif";
/** Malha num grupo: posição pelo centro, rotação opcional. */
function em(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const gBox = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const gCyl = (a, b, h, s = 28, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
const gBall = (r, s = 20) => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7));
const gTurn = (pts, s = 36) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s);
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
/** Ponto examinável: posição e direção em que ele "olha". */
function ponto(parent, x, y, z, nx, ny, nz) { const o = new THREE.Object3D(); o.position.set(x, y, z); o.userData.n = new THREE.Vector3(nx, ny, nz).normalize(); parent.add(o); return o; }
const lerp = (a, b, k) => a + (b - a) * k;
/** Textura de página: linhas { t, y, s: tamanho, x, c: cor, f: 'mao' | 'impresso', a: alinhamento, r: rotação }. */
function pagina(w, h, linhas, o = {}) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = o.bg || '#e2d2ae'; c.fillRect(0, 0, w, h);
    if (!o.limpo) for (let i = 0; i < 26; i++) { const x = (i * 197) % w, y = (i * 331) % h; c.fillStyle = 'rgba(120,85,40,0.05)'; c.beginPath(); c.arc(x, y, 20 + (i * 37) % 70, 0, 7); c.fill(); }
    if (o.pauta) { c.strokeStyle = 'rgba(80,100,140,0.35)'; for (let y = o.pauta; y < h - 20; y += o.pasPauta || 54) { c.beginPath(); c.moveTo(30, y); c.lineTo(w - 30, y); c.stroke(); } }
    if (o.extra) o.extra(c, w, h);
    c.textBaseline = 'alphabetic';
    for (const l of linhas) {
      c.save(); c.fillStyle = l.c || '#2a2116'; c.textAlign = l.a || 'left';
      c.font = `${l.e || ''} ${l.s || 34}px ${l.f === 'mao' ? HAND_FONT : FONT}`;
      c.translate(l.x == null ? (l.a === 'center' ? w / 2 : 60) : l.x, l.y); if (l.r) c.rotate(l.r);
      c.fillText(l.t, 0, 0, w - 80); c.restore();
    }
    if (o.depois) o.depois(c, w, h);
  });
}
const rabisco = (c, x, y, w, n, dy = 26, cor = 'rgba(42,33,22,0.55)') => { c.fillStyle = cor; for (let i = 0; i < n; i++) c.fillRect(x, y + i * dy, w * (i === n - 1 ? 0.55 : 0.92 + ((i * 7) % 5) * 0.02), 4); };
const papelMat = (map, o = {}) => std(Object.assign({ map, roughness: 0.95, side: THREE.FrontSide }, o));
/** Folha com frente e verso; leve curva para não parecer cartão. */
function folha(parent, w, h, frente, verso, x = 0, y = 0, z = 0) {
  const g = grp(parent, x, y, z);
  const geo = (flip) => { const p = new THREE.PlaneGeometry(w, h, 12, 12), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const k = a.getX(i) / w; a.setZ(i, (flip ? -1 : 1) * k * k * 0.12 + 0.003); } p.computeVertexNormals(); return p; };
  em(g, geo(false), papelMat(frente)); const v = em(g, geo(true), papelMat(verso || pagina(256, 340, []))); v.rotation.y = Math.PI; return g;
}
const vidroMat = (cor = 0xcfe2ea, op = 0.3) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.04, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false });
const X = {
  couro: std({ color: 0x4a2a18, roughness: 0.35 }), sola: std({ color: 0x1a120c, roughness: 0.9 }), preto: std({ color: 0x111216, roughness: 0.45, side: THREE.DoubleSide }),
  forro: std({ color: 0x3c2530, roughness: 0.8, side: THREE.DoubleSide }), louca: std({ color: 0xe9e2d2, roughness: 0.35 }), cha: std({ color: 0x7a4a1c, roughness: 0.15 }),
  linho: std({ color: 0xd8ccb2, roughness: 1 }), borra: std({ color: 0xd8d2bc, roughness: 1, transparent: true, opacity: 0.85 }), agua: std({ color: 0x9fb4c4, roughness: 0.05, transparent: true, opacity: 0.55 }),
  poeira: std({ color: 0x8a8272, roughness: 1, transparent: true, opacity: 0.5 }), palha: std({ color: 0x8a6636, roughness: 1 }), faixa: std({ color: 0x9a7f66, roughness: 1, side: THREE.DoubleSide }),
  conhaque: std({ color: 0x9a4a12, roughness: 0.15, emissive: 0x4a1c04, emissiveIntensity: 0.5 }), fone: std({ color: 0x24262c, roughness: 0.3 }), ferro: std({ color: 0x5a5e66, metalness: 0.55, roughness: 0.5 }), relva: std({ color: 0x2c4a2a, roughness: 1 }), pano: std({ color: 0x23262f, roughness: 0.7, metalness: 0, side: THREE.DoubleSide }),
  brasa: std({ color: 0x140c08, emissive: 0xff5a14, emissiveIntensity: 0.7, roughness: 1 }),
};
const manchaTex = (cor, n = 60) => canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n) * 95; c.fillStyle = cor; c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.8, 10 + (i * 13) % 22, 0, 7); c.fill(); } });
const pegadaTex = () => canvasTex(128, 256, (c) => { c.fillStyle = 'rgba(104,56,34,0.95)'; c.beginPath(); c.ellipse(64, 84, 36, 66, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(64, 206, 28, 32, 0, 0, 7); c.fill(); for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(20 + (i * 41) % 90, 14 + (i * 67) % 230, 3 + i % 5, 0, 7); c.fill(); } });
const decalque = (map, o = {}) => std(Object.assign({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.5 }, o));

// ---- modelos: cada um devolve { g, pontos, ao, inc, dist } -----------------------------------
// pontos: onde clicar. ao: o que se move quando o detalhe é visto (k vai de 0 a 1).
// inc: [inclinação, giro] iniciais. dist: distância inicial da câmera.
function garrafinha(g, alt, raio, mat, gargalo = 0.35) { return em(g, gTurn([[0, 0], [raio * 0.9, 0], [raio, alt * 0.05], [raio, alt * 0.55], [raio * gargalo, alt * 0.74], [raio * gargalo, alt * 0.97], [raio * gargalo * 1.25, alt]]), mat, 0, -alt / 2, 0); }
function sapato(g, x) {
  const s = grp(g, x, 0, 0);
  const f = new THREE.Shape(); f.moveTo(-0.13, -0.5); f.quadraticCurveTo(-0.17, -0.1, -0.17, 0.2); f.quadraticCurveTo(-0.1, 0.62, 0, 0.64); f.quadraticCurveTo(0.12, 0.62, 0.17, 0.2); f.quadraticCurveTo(0.16, -0.1, 0.13, -0.5); f.closePath();
  const sola = new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false });
  em(s, sola, X.sola, 0, -0.16, 0, -Math.PI / 2, 0, Math.PI);
  em(s, gBox(0.25, 0.09, 0.26), X.sola, 0, -0.2, -0.36);
  const corpo = em(s, gBall(0.2, 24), X.couro, 0, -0.06, 0.24); corpo.scale.set(0.86, 0.62, 1.95);
  const salto = em(s, gCyl(0.135, 0.165, 0.3, 24, true), X.preto, 0, 0.03, -0.3); salto.scale.set(1, 1, 1.5);
  for (let i = 0; i < 3; i++) em(s, gBox(0.13, 0.012, 0.02), X.preto, 0, 0.07 - i * 0.012, 0.02 + i * 0.075, 0.2);
  const barro = em(s, new THREE.PlaneGeometry(0.34, 1.1), decalque(manchaTex('rgba(110,60,36,0.92)', 80)), 0, -0.172, 0.06, Math.PI / 2); barro.castShadow = false;
  for (let i = 0; i < 9; i++) em(s, gBall(0.045, 10), M.mudWet, -0.1 + (i * 0.083) % 0.22, -0.172, -0.42 + i * 0.11).scale.set(1.1 + (i % 3) * 0.45, 0.3, 1.2 + (i * 7 % 4) * 0.3);
  return s;
}
function estanteModelo() {
  const g = new THREE.Group(); const livros = [0x5a2a1c, 0x24382c, 0x3a2a44, 0x6a4a1c, 0x2a3448, 0x4a1a1a, 0x5a4a34];
  em(g, gBox(1.9, 0.08, 0.5), M.darkWood, 0, -0.56, 0); em(g, gBox(1.9, 0.08, 0.5), M.darkWood, 0, 0.6, 0);
  em(g, gBox(0.08, 1.2, 0.5), M.darkWood, -0.95, 0.02, 0); em(g, gBox(0.08, 1.2, 0.5), M.darkWood, 0.95, 0.02, 0); em(g, gBox(1.9, 1.2, 0.03), M.black, 0, 0.02, -0.24);
  let tomo; const alav = grp(g, 0.135, -0.05, -0.05); em(alav, gCyl(0.025, 0.025, 0.5, 12), M.iron); em(alav, gBall(0.05, 14), M.brass, 0, 0.26, 0);
  for (let i = 0; i < 11; i++) {
    const h = 0.86 + ((i * 37) % 13) / 100, x = -0.78 + i * 0.155 - (i > 5 ? 0.013 : 0), esp = i === 6 ? 0.15 : 0.13;
    const nome = i >= 4 && i <= 7 ? 'TOMO ' + ['I', 'II', 'III', 'IV'][i - 4] : '';
    const lomb = canvasTex(96, 512, (c) => { c.fillStyle = '#' + livros[i % 7].toString(16).padStart(6, '0'); if (nome) c.fillStyle = '#5a2a1c'; c.fillRect(0, 0, 96, 512); c.fillStyle = '#c89a4a'; c.fillRect(0, 40, 96, 6); c.fillRect(0, 460, 96, 6); if (nome) { c.save(); c.translate(60, 256); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.font = 'bold 34px Georgia'; c.fillText('HISTÓRIA DA SERRA', 0, -4, 300); c.restore(); c.textAlign = 'center'; c.font = 'bold 24px Georgia'; c.fillText(nome.slice(5), 48, 84); } });
    const l = grp(g, x, -0.52 + h / 2, 0.03); const lado = std({ color: livros[i % 7], roughness: 0.8 });
    const m = new THREE.Mesh(gBox(esp, h, 0.38), [lado, lado, lado, lado, std({ map: lomb, roughness: 0.7 }), lado]); m.castShadow = m.receiveShadow = true; l.add(m);
    if (i !== 6) { const p = em(l, gBox(esp, 0.012, 0.36), X.poeira, 0, h / 2 + 0.006, 0); p.castShadow = false; } else tomo = l;
  }
  const vela = grp(g, -0.55, -0.4, 0.75); em(vela, gCyl(0.13, 0.15, 0.03), M.brass, 0, -0.17, 0); em(vela, gCyl(0.045, 0.05, 0.32, 16), M.wax); const chama = grp(vela, 0, 0.17, 0); em(chama, new THREE.ConeGeometry(0.032, 0.14, 12), M.flame, 0, 0.07, 0).castShadow = false;
  const l = new THREE.PointLight(0xffa64a, 1.2, 2.5, 2); l.position.y = 0.3; vela.add(l);
  return { g, tomo, alav, vela, chama };
}
function capaModelo(poca) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.2, 0.52, 1.35, 72, 14, true), a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(z, x), k = (0.68 - y) / 1.35; const r = 1 + Math.sin(t * 9) * 0.12 * k + Math.sin(t * 4 + 1) * 0.06 * k; a.setXYZ(i, x * r * 1.1, y + Math.sin(t * 5) * 0.02 * k, z * r * 0.72); } geo.computeVertexNormals();
  em(g, geo, X.pano, 0, 0, 0);
  em(g, gBall(0.24, 24), X.pano, 0, 0.66, 0).scale.set(1.15, 0.42, 0.8);
  const gola = em(g, new THREE.TorusGeometry(0.13, 0.045, 10, 28), X.pano, 0, 0.77, 0, Math.PI / 2); gola.scale.set(1.1, 0.85, 1);
  em(g, new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI * 1.4), M.brass, 0, 0.9, 0);
  for (let i = 0; i < 3; i++) em(g, gBall(0.022, 10), M.brass, 0, 0.5 - i * 0.24, 0.17 + i * 0.05);
  const gotas = []; for (let i = 0; i < 9; i++) { const t = i * 0.75; const d = em(g, gBall(0.016, 8), X.agua, Math.cos(t) * 0.5, -0.7, Math.sin(t) * 0.33); gotas.push(d); }
  em(g, gCyl(0.72, 0.72, 0.03, 40), M.midWood, 0, -0.98, 0);
  const p = em(g, new THREE.CircleGeometry(poca ? 0.6 : 0.3, 36), M.puddle, 0.04, -0.962, 0.05, -Math.PI / 2); p.scale.y = 0.8;
  return { g, vivo: (t) => gotas.forEach((d, i) => { d.position.y = -0.68 - ((t * 0.45 + i * 0.37) % 1) * 0.28; }) };
}
function folhaSimples(frente, verso, w, h, pts, inc = [0.05, -0.3]) { const g = new THREE.Group(); folha(g, w, h, frente, verso); const pontos = {}; for (const k in pts) { const p = pts[k]; pontos[k] = ponto(g, p[0], p[1], p[2] ? -0.05 : 0.05, 0, 0, p[2] ? -1 : 1); } return { g, pontos, inc }; }

const MODELOS = {
  relogio() {
    const g = new THREE.Group();
    em(g, gBox(0.86, 1.5, 0.22), M.darkWood, 0, -0.05, 0); em(g, gBox(0.98, 0.09, 0.28), M.midWood, 0, 0.74, 0); em(g, gBox(0.94, 0.08, 0.26), M.midWood, 0, -0.82, 0);
    const rosto = canvasTex(512, 512, (c) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, 512, 512); c.strokeStyle = c.fillStyle = '#2a2116'; c.lineWidth = 8; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.stroke(); c.font = 'bold 48px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * Math.PI / 6 - Math.PI / 2; c.fillText(n, 256 + Math.cos(a) * 186, 256 + Math.sin(a) * 186, 74); }); });
    em(g, new THREE.CircleGeometry(0.35, 48), std({ map: rosto, roughness: 0.6 }), 0, 0.28, 0.114); em(g, new THREE.TorusGeometry(0.36, 0.028, 12, 48), M.brass, 0, 0.28, 0.12);
    const pont = (len, w) => { const p = grp(g, 0, 0.28, 0.125); em(p, gBox(w, len, 0.008), M.black, 0, len / 2 - 0.03, 0); return p; };
    const min = pont(0.29, 0.016), hora = pont(0.19, 0.026); min.rotation.z = -Math.PI * 2 / 3; const h0 = -(11 + 20 / 60) / 12 * Math.PI * 2; hora.rotation.z = h0; hora.position.z += 0.006;
    em(g, new THREE.CircleGeometry(0.35, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.03, depthWrite: false }), 0, 0.28, 0.15);
    const rach = canvasTex(256, 256, (c) => { c.strokeStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) { const a = 2.7 + i * 0.27; c.lineWidth = 2.4 - (i % 3) * 0.6; c.beginPath(); c.moveTo(214, 60); let x = 214, y = 60; for (let s = 1; s < 5; s++) { x += Math.cos(a + (s % 2 ? 0.2 : -0.2)) * (16 + (i * 7) % 18); y += Math.sin(a + (s % 2 ? 0.2 : -0.2)) * (16 + (i * 7) % 18); c.lineTo(x, y); } c.stroke(); } });
    em(g, new THREE.PlaneGeometry(0.7, 0.7), decalque(rach), 0, 0.28, 0.155).castShadow = false;
    em(g, gBox(0.46, 0.56, 0.02), M.black, 0, -0.46, 0.105); const pen = grp(g, 0, -0.22, 0.14); em(pen, gCyl(0.009, 0.009, 0.36, 8), M.brass, 0, -0.18, 0); em(pen, gCyl(0.085, 0.085, 0.022, 32), M.brass, 0, -0.38, 0, Math.PI / 2);
    let bal = 0;
    return { g, inc: [0.12, -0.4], dist: 3.3, pontos: { vidro: ponto(g, 0.23, 0.46, 0.17, 0, 0, 1), pendulo: ponto(g, 0, -0.6, 0.18, 0, 0, 1), ponteiros: ponto(g, -0.06, 0.24, 0.17, 0, 0, 1) },
      ao: { pendulo: (k) => { bal = k; }, ponteiros: (k) => { min.rotation.z = -Math.PI * 2 / 3 - Math.PI * 2 * k; hora.rotation.z = h0 - Math.PI / 6 * k; } }, vivo: (t) => { pen.rotation.z = Math.sin(t * 3) * 0.28 * bal; } };
  },
  taca() {
    const g = new THREE.Group(), v = vidroMat();
    em(g, gTurn([[0, -0.68], [0.3, -0.68], [0.3, -0.655], [0.05, -0.62], [0.034, -0.5], [0.034, -0.28], [0.1, -0.2], [0.3, -0.02], [0.38, 0.22], [0.36, 0.46], [0.27, 0.64]]), v);
    em(g, gTurn([[0, -0.17], [0.1, -0.17], [0.28, -0.01], [0.355, 0.16], [0, 0.16]]), X.conhaque, 0, 0, 0);
    em(g, gTurn([[0, -0.185], [0.095, -0.18], [0.15, -0.13], [0, -0.15]]), X.borra);
    return { g, inc: [0.25, 0], pontos: { liquido: ponto(g, 0, 0.12, 0.36, 0, 0.1, 1), borda: ponto(g, 0, 0.64, 0, 0, 1, 0.35), fundo: ponto(g, 0, -0.2, 0.08, 0, -1, 0.15) } };
  },
  decantador() {
    const g = new THREE.Group(), v = vidroMat(0xdceaf0, 0.28);
    em(g, gTurn([[0, -0.75], [0.46, -0.75], [0.5, -0.7], [0.44, -0.2], [0.16, 0.18], [0.12, 0.3], [0.12, 0.48], [0.18, 0.54]], 10), v);
    em(g, gTurn([[0, -0.71], [0.44, -0.7], [0.4, -0.22], [0.2, 0.08], [0, 0.08]], 10), X.conhaque);
    const t = grp(g, 0, 0.5, 0); const cr = vidroMat(0xe8f2f6, 0.55); em(t, gCyl(0.115, 0.095, 0.16, 20), cr, 0, -0.02, 0); em(t, new THREE.IcosahedronGeometry(0.19, 0), cr, 0, 0.22, 0);
    em(t, new THREE.TorusGeometry(0.075, 0.026, 8, 24), X.borra, 0, -0.1, 0, Math.PI / 2).castShadow = false;
    return { g, inc: [0.15, 0.2], dist: 3.6, pontos: { nivel: ponto(g, 0, -0.35, 0.48, 0, 0, 1), tampa: ponto(t, 0, 0.25, 0.18, 0, 0.3, 1), sob: ponto(t, 0, -0.12, 0, 0, -1, 0.35) }, ao: { tampa: (k) => { t.position.set(0.36 * k, 0.5 + 0.12 * k, 0.12 * k); t.rotation.z = -0.35 * k; } } };
  },
  contrato: () => folhaSimples(
    pagina(768, 1024, [{ t: 'HORIZONTE HOTÉIS S.A.', y: 90, s: 40, a: 'center', e: 'bold' }, { t: 'Contrato de compra e venda', y: 150, s: 36, a: 'center' }, { t: 'Imóvel: Pousada das Brumas', y: 235, s: 32 }, { t: 'Vendedor: Augusto Brandão', y: 280, s: 32 }, { t: 'Procurador: Dr. Rafael Torres', y: 325, s: 32 }, { t: 'Augusto Brandão', y: 930, s: 28, a: 'center' }], { depois: (c) => { rabisco(c, 60, 380, 640, 15, 28); c.fillRect(200, 890, 370, 3); } }),
    pagina(768, 1024, [{ t: 'Escrituras??', y: 330, x: 120, s: 58, f: 'mao', c: '#23366b', r: -0.05 }, { t: 'Conferir com o cartório.', y: 420, x: 110, s: 44, f: 'mao', c: '#23366b', r: -0.05 }], { depois: (c) => { rabisco(c, 60, 90, 640, 5, 28); rabisco(c, 60, 560, 640, 11, 28); } }),
    0.98, 1.3, { titulo: [0, 0.47], assinatura: [0.05, -0.47], nota: [0, 0.16, 1] }),
  fechadura() {
    const g = new THREE.Group();
    em(g, gBox(0.9, 1.5, 0.14), M.midWood, -0.3, 0, 0); em(g, gBox(0.3, 1.5, 0.2), M.darkWood, 0.36, 0, 0);
    em(g, gBox(0.24, 0.6, 0.02), M.brass, -0.05, 0, 0.08); em(g, gBox(0.24, 0.6, 0.02), M.brass, -0.05, 0, -0.08);
    for (const z of [0.15, -0.15]) em(g, gBall(0.09), M.brass, -0.05, 0.17, z); em(g, gCyl(0.03, 0.03, 0.02, 16), M.black, -0.05, -0.12, -0.092, Math.PI / 2);
    const k = grp(g, -0.05, -0.12, 0.1); em(k, gCyl(0.02, 0.02, 0.16, 12), M.iron, 0, 0, 0.07, Math.PI / 2); em(k, new THREE.TorusGeometry(0.075, 0.018, 8, 24), M.iron, 0, 0, 0.22, 0, Math.PI / 2);
    const cru = std({ color: 0xc49a62, roughness: 1 }); for (let i = 0; i < 9; i++) em(g, new THREE.ConeGeometry(0.026 + (i % 3) * 0.012, 0.2 + (i % 4) * 0.07, 5), cru, 0.23 + (i % 3) * 0.03, -0.24 + i * 0.045, 0.115, 0.5 * (i % 2 ? 1 : -0.6), 0, 0.5 - i * 0.12);
    return { g, inc: [0.05, 0.3], dist: 3.3, pontos: { chave: ponto(k, 0, 0, 0.3, 0, 0, 1), batente: ponto(g, 0.27, -0.04, 0.18, 0, 0, 1), fora: ponto(g, -0.05, -0.12, -0.12, 0, 0, -1) }, ao: { chave: (q) => { k.rotation.z = Math.sin(q * Math.PI) * 1.4; } } };
  },
  janela() {
    const g = new THREE.Group();
    em(g, new THREE.PlaneGeometry(1.5, 1.2), M.window, 0, 0.06, -0.03); em(g, new THREE.PlaneGeometry(1.5, 1.2), M.window, 0, 0.06, -0.04, 0, Math.PI);
    for (const y of [-0.58, 0.68]) em(g, gBox(1.7, 0.12, 0.16), M.darkWood, 0, y, 0); for (const x of [-0.8, 0, 0.8]) em(g, gBox(0.12, 1.3, 0.16), M.darkWood, x, 0.05, 0); em(g, gBox(1.8, 0.07, 0.4), M.midWood, 0, -0.68, 0.12);
    const t = grp(g, 0, 0.02, 0.1); em(t, gCyl(0.06, 0.06, 0.05, 20), M.brass, 0, 0, 0, Math.PI / 2); em(t, gBox(0.3, 0.05, 0.03), M.brass, 0.11, 0, 0.035);
    return { g, inc: [0.1, -0.35], dist: 3.3, pontos: { trinco: ponto(t, 0.1, 0, 0.07, 0, 0, 1), vidro: ponto(g, -0.4, 0.28, 0.02, 0, 0, 1) }, ao: { trinco: (k) => { t.rotation.z = Math.sin(k * Math.PI * 4) * 0.07 * (1 - k); } } };
  },
  tapete() {
    const g = new THREE.Group();
    const tex = canvasTex(512, 512, (c) => { c.fillStyle = '#44603a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#c9a15a'; c.lineWidth = 8; c.strokeRect(34, 34, 444, 444); c.lineWidth = 3; c.strokeRect(54, 54, 404, 404); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { c.save(); c.translate(100 + x * 78, 100 + y * 78); c.rotate(Math.PI / 4); c.fillStyle = (x + y) % 2 ? '#24382c' : '#6a2a24'; c.fillRect(-20, -20, 40, 40); c.restore(); } });
    em(g, gBox(1.7, 0.05, 1.4), std({ map: tex, roughness: 1 })); for (let i = 0; i < 28; i++) for (const s of [-1, 1]) em(g, gCyl(0.008, 0.005, 0.1, 5), X.linho, s * 0.89, 0, -0.66 + i * 0.049, 0, 0, Math.PI / 2);
    em(g, gBox(1.7, 0.3, 0.12), M.darkWood, 0, 0.12, -0.78);
    const p = decalque(pegadaTex(), { roughness: 0.3 }); for (const [x, z, r] of [[-0.12, -0.36, 0.1], [0.14, 0.02, -0.05]]) em(g, new THREE.PlaneGeometry(0.24, 0.5), p, x, 0.03, z, -Math.PI / 2, 0, r + Math.PI).castShadow = false;
    em(g, new THREE.PlaneGeometry(0.5, 0.45), decalque(manchaTex('rgba(100,54,32,0.85)', 36), { roughness: 0.25 }), -0.05, 0.029, 0.42, -Math.PI / 2).castShadow = false;
    return { g, inc: [0.8, -0.3], dist: 3.4, pontos: { mancha: ponto(g, -0.05, 0.05, 0.42, 0, 1, 0), marcas: ponto(g, -0.12, 0.05, -0.36, 0, 1, 0) } };
  },
  estante() {
    const e = estanteModelo(), g = e.g; let lean = 0;
    e.alav.visible = false;
    const m = { g, inc: [0.12, -0.25], dist: 3.7, pontos: { fresta: ponto(g, 0.02, 0.1, 0.26, 0, 0, 1), poeira: ponto(g, 0.135, 0.38, 0.3, 0, 0.3, 1), tomo: ponto(e.tomo, 0, 0.1, 0.22, 0, 0, 1), alavanca: ponto(e.alav, 0, 0.26, 0.1, 0, 0, 1) },
      ao: { fresta: (k) => { e.vela.position.set(lerp(-0.55, 0.0, k), -0.4 + 0.25 * k, lerp(0.75, 0.5, k)); lean = k; },
        tomo: (k) => { e.alav.visible = true; e.tomo.position.z = 0.03 + 0.3 * k; e.tomo.position.x = 0.137 + 0.2 * k; e.tomo.position.y = -0.52 + 0.45 - 0.0 * k; e.tomo.rotation.y = 0.35 * k; },
        alavanca: (k) => { e.alav.rotation.x = -0.6 * k; g.rotation.y = 0.35 * k; } },
      vivo: (t) => { e.chama.rotation.z = -lean * (1.0 + Math.sin(t * 9) * 0.15); e.chama.scale.y = 1 + Math.sin(t * 13) * 0.1; } };
    return m;
  },
  escada() {
    const g = new THREE.Group(); em(g, gCyl(0.045, 0.045, 1.9, 14), X.ferro, 0, 0, 0);
    for (let i = 0; i < 16; i++) { const a = i * 0.42, s = grp(g, 0, -0.88 + i * 0.105, 0); s.rotation.y = -a; em(s, gBox(0.52, 0.025, 0.2), X.ferro, 0.28, 0, 0); em(s, gCyl(0.008, 0.008, 0.3, 6), X.ferro, 0.52, 0.15, 0); if (i < 4) em(s, new THREE.PlaneGeometry(0.17, 0.32), decalque(pegadaTex(), { roughness: 0.3 }), 0.3, 0.015, 0, -Math.PI / 2, 0, Math.PI / 2).castShadow = false; }
    em(g, gCyl(0.75, 0.75, 0.05, 40), M.stone, 0, -0.96, 0); const topo = grp(g, -0.1, 0.92, -0.28); em(topo, gBox(0.95, 0.62, 0.05), M.midWood);
    const luz = new THREE.MeshBasicMaterial({ color: 0xffb35a }); for (const x of [-0.28, 0, 0.28]) em(topo, gBox(0.012, 0.58, 0.056), luz, x, 0, 0).castShadow = false;
    return { g, inc: [0.3, -0.5], dist: 4.9, pontos: { degraus: ponto(g, 0.36, -0.72, 0.16, 0.4, 1, 0.8), topo: ponto(topo, 0, -0.05, 0.08, 0, 0, 1) } };
  },
  capa() { const c = capaModelo(false); return { g: c.g, vivo: c.vivo, inc: [0.1, -0.4], dist: 3.8, pontos: { tecido: ponto(c.g, 0.1, 0.1, 0.36, 0, 0, 1), barra: ponto(c.g, -0.15, -0.64, 0.42, 0, 0, 1) } }; },
  capa_poca() { const c = capaModelo(true); return { g: c.g, vivo: c.vivo, inc: [0.35, -0.4], dist: 3.8, pontos: { poca: ponto(c.g, 0.2, -0.93, 0.42, 0, 1, 0.5), gola: ponto(c.g, 0, 0.8, 0.12, 0, 0.6, 1) } }; },
  chapeu() {
    const g = new THREE.Group(); const f = std({ color: 0x26262d, roughness: 0.9, side: THREE.DoubleSide });
    const aba = em(g, new THREE.RingGeometry(0.3, 0.82, 64, 6), f, 0, -0.18, 0, -Math.PI / 2); const a = aba.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), r = Math.hypot(x, y); a.setZ(i, (r - 0.3) * (Math.abs(x) / r) * 0.28 - (r - 0.3) * 0.12); } aba.geometry.computeVertexNormals();
    em(g, gTurn([[0.32, -0.18], [0.31, 0.12], [0.26, 0.3], [0.12, 0.26], [0, 0.22]], 44), f); em(g, gCyl(0.327, 0.327, 0.1, 44, true), X.forro, 0, -0.1, 0);
    em(g, gTurn([[0.3, -0.17], [0.29, 0.1], [0.24, 0.26], [0, 0.19]], 44), X.forro);
    for (let i = 0; i < 14; i++) em(g, gBall(0.013, 8), X.agua, Math.cos(i * 1.9) * (0.45 + (i % 4) * 0.08), -0.165 + (i % 3) * 0.006, Math.sin(i * 1.9) * (0.45 + (i % 4) * 0.08));
    return { g, inc: [0.35, -0.3], dist: 3.2, pontos: { aba: ponto(g, 0.2, -0.17, 0.58, 0, 1, 0.3), forro: ponto(g, 0, -0.05, 0, 0, -1, 0.15) } };
  },
  quadro() {
    const g = new THREE.Group(); em(g, gBox(1.2, 1.5, 0.05), std({ color: 0x3a2c1c, roughness: 1 }), 0, 0, -0.03);
    for (const y of [-0.74, 0.74]) em(g, gBox(1.3, 0.1, 0.11), M.darkWood, 0, y, 0); for (const x of [-0.62, 0.62]) em(g, gBox(0.1, 1.5, 0.11), M.darkWood, x, 0, 0);
    const jornal = pagina(768, 940, [{ t: 'GAZETA DA SERRA', y: 90, s: 66, a: 'center', e: 'bold' }, { t: '14 de junho de 1890', y: 135, s: 26, a: 'center' }, { t: 'CORONEL BRANDÃO MORRE', y: 225, s: 46, a: 'center', e: 'bold' }, { t: 'NA BIBLIOTECA ÀS 23H20', y: 280, s: 46, a: 'center', e: 'bold' }, { t: 'em noite de tempestade', y: 325, s: 32, a: 'center', e: 'italic' }, { t: '"Dizem que sua capa ainda ronda a casa."', y: 880, s: 33, a: 'center', e: 'italic' }], { bg: '#cdb68b', depois: (c) => { c.drawImage(imagens.coronel, 100, 420, 221, 380); rabisco(c, 400, 400, 310, 16, 26); } });
    em(g, new THREE.PlaneGeometry(1.14, 1.4), papelMat(jornal), 0, 0, 0.0); em(g, new THREE.PlaneGeometry(1.14, 1.4), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.03, depthWrite: false }), 0, 0, 0.03).castShadow = false;
    em(g, new THREE.PlaneGeometry(0.9, 0.8), decalque(canvasTex(256, 256, (c) => { c.fillStyle = 'rgba(150,140,120,0.5)'; c.fillRect(0, 0, 256, 256); c.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[60, 90], [82, 76], [106, 72], [130, 82], [176, 150], [196, 140]]) { c.beginPath(); c.ellipse(x, y, 10, 16, 0.2, 0, 7); c.fill(); } }), { roughness: 1 }), 0, 0, -0.057, 0, Math.PI).castShadow = false;
    return { g, inc: [0.05, -0.3], dist: 3.3, pontos: { manchete: ponto(g, 0, 0.32, 0.05, 0, 0, 1), rodape: ponto(g, 0, -0.6, 0.05, 0, 0, 1), costas: ponto(g, 0, 0.12, -0.09, 0, 0, -1) } };
  },
  porta_jardim() {
    const g = new THREE.Group(); em(g, gBox(1.7, 0.06, 1.3), M.floorTile, 0, -0.75, 0.2); em(g, gBox(0.12, 1.5, 0.18), M.darkWood, 0.62, 0, -0.35); em(g, gBox(0.5, 1.5, 0.12), wallMats.vestibulo, -0.6, 0, -0.35);
    const p = grp(g, -0.36, 0, -0.35); p.rotation.y = -0.3; em(p, gBox(0.94, 1.46, 0.08), M.midWood, 0.47, 0, 0); em(p, gBall(0.05), M.brass, 0.84, 0, 0.08); em(p, gBox(0.12, 0.05, 0.04), M.brass, 0.92, -0.12, 0.05);
    em(g, new THREE.CircleGeometry(0.36, 32), M.puddle, 0.12, -0.715, 0.2, -Math.PI / 2).scale.y = 0.6; const m = decalque(pegadaTex(), { roughness: 0.3, opacity: 0.8 }); for (let i = 0; i < 3; i++) em(g, new THREE.PlaneGeometry(0.17, 0.36), m, 0.18 - (i % 2) * 0.24, -0.71, -0.05 + i * 0.26, -Math.PI / 2, 0, Math.PI + (i % 2 ? 0.2 : -0.15)).castShadow = false;
    return { g, inc: [0.4, -0.25], dist: 3.9, pontos: { trinco: ponto(p, 0.86, -0.08, 0.1, 0, 0, 1), pegadas: ponto(g, 0.0, -0.69, 0.3, 0, 1, 0.3) }, ao: { trinco: (k) => { p.rotation.y = -0.3 - Math.sin(k * Math.PI) * 0.35; } } };
  },
  cartas() {
    const g = new THREE.Group(); em(g, gCyl(0.95, 0.95, 0.06, 48), M.blotter, 0, -0.1, 0);
    const naipe = (i) => canvasTex(128, 180, (c) => { c.fillStyle = '#f0e8d8'; c.fillRect(0, 0, 128, 180); const v = i % 2; c.fillStyle = v ? '#8e2a2a' : '#1a1a1a'; c.font = 'bold 40px Georgia'; c.fillText(['A', '7', 'K', '3', 'Q', '10'][i % 6], 10, 40); c.font = '80px Georgia'; c.textAlign = 'center'; c.fillText(['♠', '♥', '♣', '♦'][i % 4], 64, 122); });
    for (let i = 0; i < 9; i++) { const m = em(g, gBox(0.2, 0.006, 0.29), [M.paper, M.paper, std({ map: naipe(i), roughness: 0.8 }), M.paper, M.paper, M.paper], -0.5 + (i % 5) * 0.2, -0.066 + i * 0.002, i < 5 ? 0.45 : 0.16); m.rotation.y = -0.4 + i * 0.13; }
    const pl = pagina(512, 640, [{ t: 'Buraco', y: 80, s: 52, a: 'center', f: 'mao' }, { t: 'Otávio x Marina', y: 160, s: 44, a: 'center', f: 'mao' }, { t: '23h às 23h40', y: 230, s: 44, a: 'center', f: 'mao' }, { t: '340      640', y: 330, s: 44, a: 'center', f: 'mao' }, { t: '185      505', y: 400, s: 44, a: 'center', f: 'mao' }], { depois: (c) => { c.fillRect(255, 270, 3, 200); } });
    const s = folha(g, 0.56, 0.7, pl, null, 0.4, -0.05, 0.12); s.rotation.set(-Math.PI / 2, 0, -0.2);
    for (const [x, z] of [[-0.45, -0.4], [0.2, -0.55]]) { em(g, gCyl(0.19, 0.12, 0.025, 28), X.louca, x, -0.05, z); em(g, gCyl(0.12, 0.075, 0.15, 28, true), std({ color: 0xe9e2d2, roughness: 0.35, side: THREE.DoubleSide }), x, 0.03, z); em(g, new THREE.CircleGeometry(0.11, 28), X.cha, x, 0.085, z, -Math.PI / 2); em(g, new THREE.TorusGeometry(0.045, 0.012, 8, 18), X.louca, x + 0.13, 0.03, z); }
    return { g, inc: [0.95, 0], dist: 3.4, pontos: { placar: ponto(g, 0.4, 0, 0.12, 0, 1, 0), xicaras: ponto(g, -0.45, 0.14, -0.4, 0, 1, 0.2) } };
  },
  jardim() {
    const g = new THREE.Group(); em(g, gBox(1.8, 0.08, 1.4), X.relva, 0, -0.5, -0.1); for (let i = 0; i < 9; i++) em(g, gCyl(0.1, 0.1, 0.03, 9), M.stone, -0.5 + i * 0.12 + Math.sin(i) * 0.05, -0.45, 0.45 - i * 0.1).scale.z = 0.8;
    em(g, gBox(0.44, 0.4, 0.34), M.stone, 0.58, -0.27, -0.55); em(g, new THREE.ConeGeometry(0.4, 0.22, 4), M.darkWood, 0.58, 0.04, -0.55, 0, Math.PI / 4); em(g, gBox(0.16, 0.28, 0.02), M.midWood, 0.52, -0.32, -0.375);
    for (const [x, z, r] of [[-0.7, -0.5, 0.17], [-0.35, -0.6, 0.13], [0.05, -0.65, 0.16], [0.72, 0.2, 0.14]]) em(g, new THREE.IcosahedronGeometry(r, 1), M.hedge, x, -0.38, z);
    for (const y of [-0.62, 0.66]) em(g, gBox(2.0, 0.08, 0.08), M.darkWood, 0, y, 0.72); for (const x of [-0.97, 0, 0.97]) em(g, gBox(0.06, 1.3, 0.08), M.darkWood, x, 0.02, 0.72);
    const pts = []; for (let i = 0; i < 70; i++) pts.push(-0.85 + (i * 0.317) % 1.7, (i * 0.571) % 1.1 - 0.45, -0.7 + (i * 0.233) % 1.3); const chuva = pts.slice(); const geo = new THREE.BufferGeometry(); const arr = new Float32Array(70 * 6); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3)); const ls = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x8fb0d6, transparent: true, opacity: 0.45 })); ls.frustumCulled = false; g.add(ls);
    return { g, inc: [0.3, -0.25], dist: 4.0, pontos: { caminho: ponto(g, -0.15, -0.4, 0.15, 0, 1, 0.8), adega: ponto(g, 0.52, -0.25, -0.35, 0, 0.2, 1) },
      vivo: (t) => { for (let i = 0; i < 70; i++) { const y = 0.6 - ((t * 1.6 + chuva[i * 3 + 1] + 1) % 1.05); arr.set([chuva[i * 3], y, chuva[i * 3 + 2], chuva[i * 3] - 0.01, y - 0.07, chuva[i * 3 + 2]], i * 6); } geo.attributes.position.needsUpdate = true; } };
  },
  toalha() {
    const g = new THREE.Group(); em(g, gBox(1.8, 0.05, 1.2), X.linho, 0, -0.12, 0); em(g, new THREE.PlaneGeometry(0.75, 0.6), decalque(manchaTex('rgba(96,14,28,0.75)', 50)), 0.0, -0.09, 0.12, -Math.PI / 2).castShadow = false;
    const t = grp(g, 0.12, -0.0, 0.0); t.rotation.set(0, 0.5, Math.PI / 2 + 0.12); em(t, gTurn([[0, -0.36], [0.13, -0.36], [0.02, -0.33], [0.016, -0.08], [0.1, 0.02], [0.12, 0.16], [0.09, 0.28]]), vidroMat());
    for (const [n, x] of [['Augusto', -0.55], ['Rafael', 0.58]]) { const m = std({ map: pagina(320, 180, [{ t: n, y: 112, s: 62, a: 'center', f: 'mao' }], { bg: '#efe6d0' }), roughness: 1, side: THREE.DoubleSide }); em(g, new THREE.PlaneGeometry(0.42, 0.24), m, x, 0.01, -0.28, -0.35); em(g, new THREE.PlaneGeometry(0.42, 0.24), std({ color: 0xefe6d0, side: THREE.DoubleSide }), x, 0.01, -0.36, 0.35); em(g, gCyl(0.2, 0.17, 0.02, 36), X.louca, x, -0.08, 0.15); em(g, gBox(0.02, 0.012, 0.36), M.silver, x + 0.27, -0.085, 0.15); }
    return { g, inc: [0.6, 0], dist: 3.6, pontos: { cartoes: ponto(g, -0.55, 0.05, -0.24, 0, 0.4, 1), mancha: ponto(g, -0.1, -0.06, 0.2, 0, 1, 0) } };
  },
  bandeja() {
    const g = new THREE.Group(); const p = em(g, gCyl(0.78, 0.72, 0.05, 56), M.silver); p.scale.z = 0.72; const b = em(g, new THREE.TorusGeometry(0.78, 0.028, 10, 64), M.silver, 0, 0.03, 0, Math.PI / 2); b.scale.y = 0.72; for (const s of [-1, 1]) em(g, new THREE.TorusGeometry(0.11, 0.022, 8, 24), M.silver, s * 0.86, 0.04, 0, Math.PI / 2);
    const po = em(g, new THREE.CircleGeometry(0.72, 56), X.poeira, 0, 0.027, 0, -Math.PI / 2); po.scale.y = 0.7; const c = em(g, new THREE.CircleGeometry(0.25, 48), std({ color: 0xe6eaf0, metalness: 0.75, roughness: 0.15 }), 0, 0.031, 0, -Math.PI / 2); po.castShadow = c.castShadow = false; em(g, new THREE.TorusGeometry(0.25, 0.006, 6, 48), X.poeira, 0, 0.033, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) { const d = em(g, new THREE.CircleGeometry(0.018 + (i % 3) * 0.012, 14), std({ color: 0xb9bdc2, metalness: 0.6, roughness: 0.3 }), 0.33 + Math.cos(i * 2.1) * 0.14, 0.032, 0.14 + Math.sin(i * 2.1) * 0.13, -Math.PI / 2); d.castShadow = false; }
    return { g, inc: [0.75, 0.2], dist: 3.2, pontos: { circulo: ponto(g, 0, 0.05, 0, 0, 1, 0), respingos: ponto(g, 0.36, 0.05, 0.16, 0, 1, 0) } };
  },
  pedidos: () => folhaSimples(pagina(768, 1024, [{ t: 'Pedidos da copa', y: 100, s: 54, a: 'center', f: 'mao' }, { t: '21h50  Dr. Otávio, chá', y: 250, s: 44, f: 'mao', c: '#54483a' }, { t: '22h35  Sr. Torres pediu gelo', y: 412, s: 44, f: 'mao' }, { t: '22h38  Srta. Clarice,', y: 574, s: 44, f: 'mao' }, { t: 'veio buscar água', y: 628, x: 190, s: 44, f: 'mao' }], { pauta: 154 }), pagina(256, 340, [], { pauta: 40, pasPauta: 18 }), 0.98, 1.3, { linha1: [0.05, 0.16], linha2: [0.05, -0.1] }),
  frasco() {
    const g = new THREE.Group(); garrafinha(g, 1.2, 0.3, vidroMat(0xb8d4c0, 0.38), 0.4); em(g, gCyl(0.24, 0.27, 0.05, 28), std({ color: 0xc9c4a0, roughness: 0.6, transparent: true, opacity: 0.8 }), 0, -0.55, 0);
    for (let i = 0; i < 10; i++) em(g, gBall(0.03 + (i % 3) * 0.012, 7), M.pot, Math.cos(i * 1.7) * 0.29, -0.45 + (i * 0.09) % 0.5, Math.sin(i * 1.7) * 0.29).scale.setScalar(0.7);
    return { g, inc: [0.15, 0.2], pontos: { vidro: ponto(g, 0, -0.15, 0.32, 0, 0, 1), gargalo: ponto(g, 0, 0.62, 0, 0, 1, 0.3), fundo: ponto(g, 0, -0.62, 0, 0, -1, 0) } };
  },
  chave() {
    const g = new THREE.Group(); em(g, gCyl(0.05, 0.05, 1.05, 18), X.ferro, 0, -0.1, 0); em(g, new THREE.TorusGeometry(0.2, 0.045, 12, 32), X.ferro, 0, 0.6, 0); em(g, gBox(0.26, 0.09, 0.06), X.ferro, 0.15, -0.55, 0); em(g, gBox(0.2, 0.09, 0.06), X.ferro, 0.12, -0.38, 0); em(g, gBox(0.07, 0.2, 0.06), X.ferro, 0.26, -0.47, 0);
    const e = grp(g, -0.42, 0.32, 0); em(g, new THREE.TorusGeometry(0.15, 0.008, 6, 24), X.palha, -0.26, 0.5, 0); em(e, new THREE.PlaneGeometry(0.42, 0.6), papelMat(pagina(320, 460, [{ t: 'ADEGA', y: 240, s: 74, a: 'center', e: 'bold' }]))); em(e, new THREE.PlaneGeometry(0.42, 0.6), papelMat(pagina(320, 460, [{ t: 'Única', y: 200, s: 74, a: 'center', f: 'mao' }, { t: 'cópia', y: 290, s: 74, a: 'center', f: 'mao' }])), 0, 0, -0.004, 0, Math.PI);
    return { g, inc: [0.1, -0.3], dist: 3.2, pontos: { dentes: ponto(g, 0.2, -0.47, 0.06, 0, 0, 1), etiqueta: ponto(e, 0, 0, -0.04, 0, 0, -1) } };
  },
  garrafas() {
    const g = new THREE.Group(); em(g, gCyl(0.72, 0.6, 0.5, 28, true), std({ color: 0x8a6636, roughness: 1, side: THREE.DoubleSide }), 0, -0.45, 0); for (let i = 0; i < 4; i++) em(g, new THREE.TorusGeometry(0.62 + i * 0.033, 0.03, 8, 40), X.palha, 0, -0.66 + i * 0.145, 0, Math.PI / 2); em(g, gCyl(0.6, 0.6, 0.03, 28), X.palha, 0, -0.69, 0);
    let b2; for (const [x, r, n] of [[-0.24, 0.16, '1961'], [0.27, -0.2, '1958']]) { const b = grp(g, x, -0.02, 0); b.rotation.z = r; garrafinha(b, 1.3, 0.19, M.bottle, 0.36); em(b, gCyl(0.194, 0.194, 0.34, 28, true, 0), papelMat(canvasTex(512, 256, (c) => { c.fillStyle = '#d9c29a'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#4a1a1c'; c.textAlign = 'center'; for (const q of [128, 384]) { c.font = 'bold 40px Georgia'; c.fillText('Serra Velha', q, 100); c.font = '54px Georgia'; c.fillText(n, q, 180); } })), 0, -0.24, 0); em(b, gCyl(0.077, 0.077, 0.18, 16), X.forro, 0, 0.58, 0); b2 = b; }
    em(b2, gCyl(0.197, 0.197, 0.24, 28, true), decalque(canvasTex(256, 128, (c) => { c.fillStyle = 'rgba(150,140,120,0.7)'; c.fillRect(0, 0, 256, 128); c.globalCompositeOperation = 'destination-out'; for (let q = 0; q < 8; q++) { c.beginPath(); c.ellipse(20 + q * 30, 40 + (q % 3) * 22, 9, 15, 0.4, 0, 7); c.fill(); } }), { roughness: 1 }), 0, 0.02, 0).castShadow = false;
    return { g, inc: [0.25, 0.1], dist: 3.5, pontos: { rotulo: ponto(g, -0.2, -0.1, 0.22, 0, 0, 1), poeira: ponto(b2, 0, 0.04, 0.22, 0, 0, 1) } };
  },
  telefone() {
    const g = new THREE.Group(); em(g, gBox(1.9, 0.06, 1.1), M.midWood, 0, -0.42, 0); const c = grp(g, -0.45, 0, 0); em(c, gCyl(0.24, 0.36, 0.36, 4), X.fone, 0, -0.2, 0, 0, Math.PI / 4); em(c, gCyl(0.17, 0.17, 0.04, 32), M.brass, 0, -0.14, 0.24, 1.1); for (let i = 0; i < 10; i++) em(c, gCyl(0.02, 0.02, 0.05, 10), M.black, Math.cos(i * 0.58) * 0.12, -0.13 + Math.sin(i * 0.58) * 0.055, 0.25 + -Math.sin(i * 0.58) * 0.1 + 0.01, 1.1);
    const f = grp(c, 0, 0.09, 0); em(f, gCyl(0.045, 0.045, 0.6, 14), X.fone, 0, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) em(f, gCyl(0.1, 0.075, 0.12, 20), X.fone, s * 0.32, -0.05, 0);
    const pg = pagina(640, 820, [{ t: 'Ligações', y: 90, s: 56, a: 'center', f: 'mao' }, { t: '18h02   Cartório', y: 230, s: 42, f: 'mao', c: '#54483a' }, { t: '23h12 – 23h44', y: 390, s: 52, f: 'mao' }, { t: 'São Paulo, (011) 55-0143', y: 530, s: 40, f: 'mao' }], { pauta: 110, pasPauta: 80 }); const r = folha(g, 0.72, 0.92, pg, null, 0.45, -0.37, 0.02); r.rotation.set(-Math.PI / 2, 0, -0.1);
    return { g, inc: [0.8, 0], dist: 3.5, pontos: { registro: ponto(g, 0.42, -0.33, 0.0, 0, 1, 0), destino: ponto(g, 0.48, -0.33, 0.17, 0, 1, 0) } };
  },
  mataborrao() {
    const g = new THREE.Group(); const linhas = [{ t: '...as escrituras apresentadas', y: 210, s: 44, f: 'mao', c: '#1d2d5c' }, { t: 'pelo Dr. Torres são falsas.', y: 280, s: 44, f: 'mao', c: '#1d2d5c' }, { t: 'Amanhã cedo cancelo a venda', y: 380, s: 44, f: 'mao', c: '#1d2d5c' }, { t: 'e levo tudo à polícia.', y: 450, s: 44, f: 'mao', c: '#1d2d5c' }];
    const arte = (bg) => pagina(768, 640, linhas, { bg, extra: (c) => { c.fillStyle = 'rgba(29,45,92,0.15)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((i * 173) % 768, (i * 97) % 640, 8 + (i * 11) % 26, 0, 7); c.fill(); } } });
    const inv = arte('#b9c4a6'); inv.repeat.set(-1, 1); inv.offset.x = 1; em(g, gBox(1.4, 0.05, 1.16), M.leatherGreen, 0, -0.35, 0.25); em(g, new THREE.PlaneGeometry(1.24, 1.03), papelMat(inv), 0, -0.32, 0.25, -Math.PI / 2); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) em(g, gBox(0.16, 0.02, 0.16), M.leatherRed, x * 0.62, -0.31, 0.25 + z * 0.5);
    const e = grp(g, 0, -0.32, -0.36); em(e, gBox(1.36, 1.1, 0.04), M.brass, 0, 0.55, -0.025); em(e, new THREE.PlaneGeometry(1.24, 0.98), std({ map: arte('#d3dcc6'), roughness: 0.25, metalness: 0.1 }), 0, 0.55, 0.003); e.rotation.x = -Math.PI / 2 + 0.03;
    e.scale.y = 0.05; const mostra = (k) => { e.rotation.x = lerp(-Math.PI / 2 + 0.03, -0.12, k); e.scale.y = lerp(0.05, 1, k); };
    return { g, inc: [0.55, 0], dist: 3.6, pontos: { tinta: ponto(g, 0, -0.29, 0.2, 0, 1, 0.2), espelho: ponto(e, 0, 0.62, 0.05, 0, 0, 1), canto: ponto(g, 0.55, -0.29, 0.7, 0, 1, 0.3) }, ao: { tinta: mostra } };
  },
  promissoria: () => folhaSimples(pagina(1024, 560, [{ t: 'NOTA PROMISSÓRIA', y: 90, s: 54, a: 'center', e: 'bold' }, { t: 'Valor: R$ 80.000,00', y: 190, s: 48 }, { t: 'Devo e pagarei a Augusto Brandão', y: 270, s: 40 }, { t: 'Vencimento: há três meses', y: 350, s: 40, c: '#8e2a2a' }, { t: 'Otávio Leme', y: 480, s: 58, f: 'mao', c: '#1d2d5c', x: 610 }], { depois: (c) => { c.strokeStyle = '#6a5636'; c.lineWidth = 6; c.strokeRect(22, 22, 980, 516); c.fillRect(580, 500, 380, 3); } }), pagina(256, 140, []), 1.5, 0.82, { valor: [-0.3, 0.15], data: [-0.25, -0.1] }),
  testamento: () => folhaSimples(pagina(768, 1024, [{ t: 'TESTAMENTO', y: 110, s: 60, a: 'center', e: 'bold' }, { t: 'Eu, Augusto Brandão, deixo', y: 400, s: 42 }, { t: 'todos os meus bens à minha', y: 455, s: 42 }, { t: 'sobrinha, Clarice Brandão.', y: 510, s: 42, e: 'bold' }, { t: 'Augusto Brandão', y: 860, s: 56, f: 'mao', c: '#1d2d5c', a: 'center' }], { depois: (c) => { rabisco(c, 60, 180, 640, 6, 28); rabisco(c, 60, 570, 640, 7, 28); c.fillStyle = '#7a1c1c'; c.beginPath(); c.arc(640, 930, 48, 0, 7); c.fill(); } }), pagina(256, 340, []), 0.98, 1.3, { herdeira: [0, 0.02], costas: [0, 0, 1] }),
  sapatos() { const g = new THREE.Group(); sapato(g, -0.24); sapato(g, 0.24); return { g, inc: [0.45, -0.6], dist: 3.0, pontos: { couro: ponto(g, 0.24, 0.1, 0.4, 0, 1, 0.5), sola: ponto(g, 0, -0.2, 0.1, 0, -1, 0) } }; },
  plantas() {
    const desenho = (lapis) => canvasTex(1024, 760, (c) => { c.fillStyle = '#28466a'; c.fillRect(0, 0, 1024, 760); c.strokeStyle = c.fillStyle = '#cfe0f0'; c.lineWidth = 5; c.strokeRect(80, 120, 420, 260); c.strokeRect(500, 120, 200, 520); c.strokeRect(80, 380, 420, 260); c.strokeRect(700, 120, 240, 260); c.strokeRect(700, 380, 240, 260); c.font = '34px Georgia'; c.textAlign = 'center'; c.fillText('Biblioteca', 300, 260); c.fillText('Jantar', 330, 580); c.fillText('Vestíbulo', 600, 330); c.fillText('Escritório', 820, 260); c.fillText('Copa', 820, 520); c.fillText('Casa Brandão · 1890', 760, 710); c.setLineDash([14, 10]); c.strokeRect(110, 420, 160, 110); c.setLineDash([]); c.fillText('Adega', 190, 485); if (lapis) { c.strokeStyle = '#e8d060'; c.lineWidth = 7; c.beginPath(); c.moveTo(96, 220); c.bezierCurveTo(60, 300, 130, 350, 140, 430); c.stroke(); c.beginPath(); c.arc(96, 214, 14, 0, 7); c.stroke(); } });
    const g = new THREE.Group(); folha(g, 1.6, 1.18, desenho(true), null); for (const x of [-0.8, 0.8]) em(g, gCyl(0.05, 0.05, 1.2, 20), papelMat(pagina(64, 64, [], { bg: '#35557c' })), x, 0, 0.04);
    return { g, inc: [0.1, 0.25], dist: 3.3, pontos: { data: ponto(g, 0.39, -0.5, 0.06, 0, 0, 1), lapis: ponto(g, -0.64, 0.1, 0.12, 0, 0, 1) } };
  },
  colonia() {
    const g = new THREE.Group(); em(g, gBox(0.72, 0.8, 0.32), vidroMat(0xc08a4a, 0.55), 0, -0.2, 0); em(g, gBox(0.62, 0.52, 0.24), std({ color: 0x8a4a14, roughness: 0.2, transparent: true, opacity: 0.8 }), 0, -0.3, 0); em(g, gBox(0.8, 0.05, 0.38), M.black, 0, -0.62, 0); em(g, gCyl(0.08, 0.08, 0.1, 20), M.brass, 0, 0.24, 0);
    em(g, new THREE.PlaneGeometry(0.52, 0.36), papelMat(pagina(520, 360, [{ t: 'ÉBANO', y: 165, s: 100, a: 'center', c: '#e0c080' }, { t: 'amadeirada intensa', y: 245, s: 42, a: 'center', e: 'italic', c: '#e0c080' }], { bg: '#17120e', limpo: true })), 0, -0.2, 0.163); const t = grp(g, 0, 0.38, 0); em(t, gBox(0.3, 0.26, 0.26), M.black); em(t, gBox(0.31, 0.03, 0.27), M.brass, 0, -0.1, 0);
    return { g, inc: [0.15, -0.35], pontos: { rotulo: ponto(g, 0, -0.2, 0.2, 0, 0, 1), tampa: ponto(t, 0, 0.13, 0.08, 0, 1, 0.8) }, ao: { tampa: (k) => { t.position.set(0.5 * k, 0.38 + 0.2 * k, 0); t.rotation.z = -0.5 * k; } } };
  },
  carta_queimada() {
    const g = new THREE.Group(); const tex = canvasTex(768, 900, (c, w, h) => { c.beginPath(); c.moveTo(60, 30); c.lineTo(720, 60); for (let i = 0; i <= 16; i++) c.lineTo(700 - (i * 53) % 90 - i * 6, 100 + i * 38); for (let i = 0; i <= 14; i++) c.lineTo(600 - i * 40, 700 + Math.sin(i * 2.3) * 60 - i * 9); c.closePath(); c.save(); c.clip(); c.fillStyle = '#d9c29a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2d5c'; c.font = `44px ${HAND_FONT}`; c.fillText('...as escrituras', 110, 240); c.fillText('são falsas...', 110, 310); c.fillText('amanhã cedo levo', 110, 440); c.fillText('tudo à polícia.', 110, 510); c.restore(); c.strokeStyle = '#120a06'; c.lineWidth = 34; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(70,34,12,0.6)'; c.lineWidth = 80; c.globalCompositeOperation = 'source-atop'; c.stroke(); });
    const geo = new THREE.PlaneGeometry(1.15, 1.35, 20, 20), a = geo.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 5) * 0.03 + Math.pow(Math.max(0, -a.getY(i)), 2) * 0.3); geo.computeVertexNormals(); em(g, geo, std({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }));
    for (let i = 0; i < 12; i++) em(g, gBall(0.014 + (i % 3) * 0.008, 6), i % 3 ? M.black : X.brasa, 0.42 - i * 0.075, -0.45 - (i % 3) * 0.05 + (i < 4 ? i * 0.02 : 0), 0.08);
    return { g, inc: [0.05, -0.25], pontos: { borda: ponto(g, 0.25, -0.4, 0.12, 0, 0, 1), letra: ponto(g, -0.12, 0.12, 0.06, 0, 0, 1) } };
  },
  enredo: () => folhaSimples(pagina(768, 1024, [{ t: 'LIVRO NOVO', y: 100, s: 46, f: 'mao', a: 'center' }, { t: 'Morte na Pousada das Brumas', y: 190, s: 42, f: 'mao', a: 'center' }, { t: 'Vítima envenenada.', y: 350, s: 44, f: 'mao' }, { t: 'Quarto trancado.', y: 430, s: 44, f: 'mao' }, { t: '...e como o assassino sai?', y: 590, s: 44, f: 'mao' }, { t: 'AINDA NÃO SEI', y: 750, s: 64, f: 'mao', a: 'center', c: '#8e2a2a' }], { pauta: 120, pasPauta: 80, depois: (c) => { c.fillStyle = '#8e2a2a'; for (let i = 0; i < 3; i++) c.fillRect(170 + i * 8, 775 + i * 14, 430, 5); } }), pagina(256, 340, [], { pauta: 40, pasPauta: 22 }), 0.98, 1.3, { titulo: [0, 0.36], fim: [0, -0.3] }),
  livro() {
    const g = new THREE.Group(); const capaT = pagina(640, 880, [{ t: 'Marina Sales', y: 110, s: 48, a: 'center', c: '#e0c080' }, { t: 'O VENENO', y: 360, s: 88, a: 'center', e: 'bold', c: '#e8dcc0' }, { t: 'DA SERRA', y: 460, s: 88, a: 'center', e: 'bold', c: '#e8dcc0' }], { bg: '#2c4a34', limpo: true, depois: (c) => { c.strokeStyle = '#e0c080'; c.lineWidth = 8; c.strokeRect(30, 30, 580, 820); c.beginPath(); c.moveTo(320, 560); c.bezierCurveTo(240, 660, 250, 760, 320, 760); c.bezierCurveTo(390, 760, 400, 660, 320, 560); c.stroke(); } });
    em(g, gBox(0.96, 1.34, 0.2), std({ color: 0xe6d9b8, roughness: 1 }), 0.01, 0, 0); const lado = std({ color: 0x2c4a34, roughness: 0.7 }); em(g, gBox(1.02, 1.42, 0.03), [lado, lado, lado, lado, std({ map: capaT, roughness: 0.6 }), lado], 0, 0, 0.115); em(g, gBox(1.02, 1.42, 0.03), lado, 0, 0, -0.115); em(g, gBox(0.03, 1.42, 0.25), lado, -0.51, 0, 0);
    const c = grp(g, 0.2, 0.42, 0.02); const frente = pagina(520, 320, [{ t: 'HORIZONTE HOTÉIS', y: 130, s: 46, a: 'center', e: 'bold', c: '#1d2d5c' }, { t: 'Dr. Rafael Torres', y: 200, s: 36, a: 'center' }, { t: 'advogado', y: 245, s: 28, a: 'center', e: 'italic' }], { bg: '#f2ecdc', limpo: true }); const verso = std({ color: 0xf2ecdc, roughness: 1 }); em(c, gBox(0.52, 0.32, 0.006), [verso, verso, verso, verso, std({ map: frente, roughness: 0.8 }), verso]); c.rotation.z = Math.PI / 2;
    return { g, inc: [0.12, -0.45], dist: 3.8, pontos: { capa: ponto(g, 0, 0.1, 0.15, 0, 0, 1), cartao: ponto(c, 0, 0, 0.03, 0, 0, 1) }, ao: { capa: (k) => { c.position.set(0.2 + 0.0 * k, 0.42 + 0.34 * k, 0.02 + 0.2 * Math.max(0, k * 2 - 1)); c.rotation.z = Math.PI / 2 * (1 - Math.max(0, k * 2 - 1)); } } };
  },
  cobrancas() {
    const g = new THREE.Group(); for (let i = 0; i < 7; i++) em(g, gBox(1.2, 0.035, 0.78), std({ color: [0xd9c29a, 0xcdb68b, 0xe0d2b4][i % 3], roughness: 1 }), Math.sin(i * 2) * 0.06, -0.36 + i * 0.04, Math.cos(i * 3) * 0.05, 0, Math.sin(i * 1.7) * 0.14, 0);
    const c = folha(g, 1.05, 0.72, pagina(900, 620, [{ t: 'Srta. Clarice Brandão', y: 100, s: 42 }, { t: 'Última chance.', y: 330, s: 84, f: 'mao', a: 'center', c: '#8e2a2a' }, { t: 'Ligue hoje à noite.', y: 450, s: 66, f: 'mao', a: 'center', c: '#8e2a2a' }]), null, 0.04, -0.07, 0.02); c.rotation.set(-Math.PI / 2, 0, 0.08);
    return { g, inc: [0.75, 0.15], dist: 3.2, pontos: { pilha: ponto(g, 0, -0.26, 0.45, 0, 0.1, 1), ultima: ponto(g, 0.03, -0.02, 0.08, 0, 1, 0) } };
  },
  sedativo() {
    const g = new THREE.Group(); garrafinha(g, 1.3, 0.34, vidroMat(0x8a4a18, 0.6), 0.5); em(g, gCyl(0.31, 0.31, 0.6, 28), std({ color: 0x5a2c0c, roughness: 0.2, transparent: true, opacity: 0.75 }), 0, -0.31, 0); em(g, gCyl(0.2, 0.2, 0.16, 24), M.black, 0, 0.68, 0);
    const rot = (l) => pagina(560, 420, l, { bg: '#ece2c8' }); const arco = (map, a0) => { const geo = new THREE.CylinderGeometry(0.346, 0.346, 0.5, 24, 1, true, a0 - 0.95, 1.9); em(g, geo, papelMat(map), 0, -0.3, 0); };
    arco(rot([{ t: 'SEDATIVO', y: 90, s: 64, a: 'center', e: 'bold' }, { t: 'Efeito em cerca de 1 hora', y: 210, s: 40, a: 'center' }, { t: 'Dose leve', y: 280, s: 46, a: 'center', e: 'bold' }]), 0); arco(rot([{ t: 'Augusto', y: 130, s: 60, a: 'center', f: 'mao' }, { t: '22h: 1 dose', y: 240, s: 60, a: 'center', f: 'mao' }]), Math.PI);
    return { g, inc: [0.1, 0.35], pontos: { rotulo: ponto(g, 0, -0.3, 0.38, 0, 0, 1), dose: ponto(g, 0, -0.3, -0.38, 0, 0, -1) } };
  },
  joelheira() {
    const g = new THREE.Group(); const j = grp(g, -0.42, 0, 0); em(j, gTurn([[0.24, -0.6], [0.27, -0.2], [0.31, 0], [0.28, 0.25], [0.3, 0.6]], 32), X.faixa); for (const y of [-0.38, 0.38]) em(j, gCyl(0.31, 0.31, 0.12, 32, true), X.preto, 0, y, 0); em(j, new THREE.TorusGeometry(0.12, 0.025, 8, 28), X.couro, 0, 0, 0.29);
    const r = folha(g, 0.78, 1.02, pagina(640, 840, [{ t: 'Dr. Otávio Leme', y: 90, s: 46, a: 'center', e: 'bold' }, { t: 'clínica geral', y: 135, s: 28, a: 'center', e: 'italic' }, { t: 'Para Vicente:', y: 280, s: 44, f: 'mao' }, { t: 'Proibido subir e', y: 390, s: 52, f: 'mao' }, { t: 'descer escadas.', y: 460, s: 52, f: 'mao' }, { t: 'O. Leme', y: 700, s: 56, f: 'mao', x: 360, c: '#1d2d5c' }]), null, 0.48, 0, 0); r.rotation.y = -0.2;
    return { g, inc: [0.1, 0.1], dist: 3.4, pontos: { faixa: ponto(j, 0, 0.15, 0.33, 0, 0, 1), receita: ponto(r, 0, 0.05, 0.06, 0, 0, 1) } };
  },
};

// ---- a tela -----------------------------------------------------------------------------------
let exame = null; // { id, def, mod, vistos:Set, marcas, yaw, pitch, dist, ... } enquanto aberto
const exVistos = {}; // progresso por pista, guardado mesmo se fechar no meio
const exComuns = new Set([...Object.values(M), ...Object.values(X), ...Object.values(wallMats)]);
const exTmp = new THREE.Vector3(), exN = new THREE.Vector3();
const marcaTex = canvasTex(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 4, 64, 64, 60); r.addColorStop(0, 'rgba(255,214,140,0.95)'); r.addColorStop(0.18, 'rgba(232,163,61,0.75)'); r.addColorStop(0.4, 'rgba(232,163,61,0.12)'); r.addColorStop(1, 'rgba(232,163,61,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,226,170,0.95)'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 36, 0, 7); c.stroke(); });

/** Tira o progresso dos exames (jogo novo). */
function zeraExames() { for (const k in exVistos) delete exVistos[k]; }
/** Abre a pista `id` na mão; `rotulo` é o nome do objeto enquanto a pista não foi entendida. */
function abreExame(id, rotulo) {
  const def = C.exames[id], mod = MODELOS[def.m]();
  const vistos = exVistos[id] || (exVistos[id] = new Set());
  if (isFound(id)) def.d.forEach((_, i) => vistos.add(i));
  fundoDesfocado();
  exPivot.clear(); exPivot.add(mod.g);
  exame = { id, def, mod, rotulo, vistos, novo: !isFound(id), yaw: mod.inc[1], pitch: mod.inc[0], vy: 0, vp: 0, dist: (mod.dist || 3) + 1.4, alvo: mod.dist || 3, t: 0, anim: [], drag: null, mouse: null };
  exame.marcas = def.d.map((d) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: marcaTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 20; s.scale.setScalar(0); exScene.add(s); return s; });
  for (const i of vistos) { const f = mod.ao && mod.ao[def.d[i].s]; if (f) f(1); }
  state.mode = 'exame'; closeBox(); unlockMouse(); down.clear(); SFX.page();
  show('exame'); show('bottom', false); show('cross', false); show('partner', false); show('hint', false); refreshLockTip(); pintaExame();
  events.push({ type: 'exame', id });
}
function exCompleto() { return exame.def.d.every((_, i) => exame.vistos.has(i)); }
function pintaExame(ultimo = -1) {
  const e = exame, ok = exCompleto(), n = e.def.d.length;
  $('exTitulo').textContent = ok ? clueById[e.id].name : e.rotulo;
  $('exConta').textContent = ok ? 'Tudo visto' : `Detalhes: ${e.vistos.size} de ${n}`;
  let h = `<p class="intro">${esc(e.def.intro)}</p>`;
  for (const i of e.vistos) h += `<p class="${i === ultimo ? 'agora' : ''}">${esc(e.def.d[i].t)}</p>`;
  if (ok && e.def.fim) h += `<p class="agora">${esc(e.def.fim)}</p>`;
  $('exTexto').innerHTML = h; $('exTexto').onscroll = () => marcaCorte($('exTexto')); $('exTexto').scrollTop = 1e5; marcaCorte($('exTexto'));
  $('exNota').textContent = ok && e.novo ? 'Anotado no caderno: ' + clueById[e.id].name : '';
  $('exSair').textContent = semTeclas(e.volta ? 'Voltar ao caderno (E)' : ok ? 'Guardar (E)' : e.avisou ? 'Largar mesmo assim (Esc)' : 'Largar (Esc)'); $('exSair').classList.toggle('here', ok); show('exLevar', ok);
}
/** O detalhe i está virado para a câmera, liberado e ainda não visto? */
function exVisivel(i) {
  const d = exame.def.d[i]; if (exame.vistos.has(i) || (d.depois != null && !exame.vistos.has(d.depois))) return false;
  const p = exame.mod.pontos[d.s]; p.getWorldPosition(exTmp); exN.copy(p.userData.n).transformDirection(p.matrixWorld);
  return exN.dot(exTmp.clone().sub(exCam.position).normalize()) < -0.22;
}
/** O giro mais curto que põe um detalhe ainda não visto de frente para a câmera: [giro, inclinação]. */
function ladoDoPonto() {
  const e = exame, guarda = exPivot.rotation.clone(); let melhor = null, menor = 1e9;
  for (let dy = -Math.PI; dy <= Math.PI; dy += 0.25) for (let p = -1.65; p <= 1.65; p += 0.3) {
    const custo = Math.abs(dy) + Math.abs(p - e.pitch); if (custo >= menor) continue;
    exPivot.rotation.set(p, e.yaw + dy, 0, 'XYZ'); exPivot.updateMatrixWorld(true);
    if (e.def.d.some((_, i) => exVisivel(i))) { menor = custo; melhor = [e.yaw + dy, p]; }
  }
  exPivot.rotation.copy(guarda); exPivot.updateMatrixWorld(true); return melhor;
}
/** Posição do detalhe i na tela, em pixels. */
function exTela(i) { exame.mod.pontos[exame.def.d[i].s].getWorldPosition(exTmp); exTmp.project(exCam); return [(exTmp.x + 1) / 2 * telaL(), (1 - exTmp.y) / 2 * telaA()]; }
function exPerto(x, y, raio) { let m = -1, md = raio; exame.def.d.forEach((_, i) => { if (!exVisivel(i)) return; const [px, py] = exTela(i), d = Math.hypot(px - x, py - y); if (d < md) { md = d; m = i; } }); return m; }
function veDetalhe(i) {
  const e = exame, d = e.def.d[i]; e.vistos.add(i); SFX.toque();
  const f = e.mod.ao && e.mod.ao[d.s]; if (f) e.anim.push({ f, t: 0 });
  events.push({ type: 'detalhe', id: e.id, i });
  if (exCompleto() && e.novo) { addFound(e.id); SFX.clue(); e.pendente = true; }
  pintaExame(i);
}
/** E: olha o detalhe visível mais perto do centro; se nada estiver à vista, pede para virar. */
function exTecla() {
  if (exCompleto()) { fechaExame(); return; }
  const i = exPerto(telaL() * 0.4, telaA() / 2, 1e5);
  if (i >= 0) veDetalhe(i); else { $('exNota').textContent = 'Nada deste lado. Gire para ver o resto.'; exame.dica = 2.5; }
}
/** Geometria e papéis de uma pista saem da memória; os materiais do cenário ficam. */
function descartaModelo(g) {
  g.traverse(m => {
    if (!m.isMesh) return; m.geometry.dispose();
    for (const mt of [].concat(m.material)) if (!exComuns.has(mt)) { if (mt.map) mt.map.dispose(); mt.dispose(); }
  });
}
const faltamDetalhes = n => n === 1 ? 'falta 1 detalhe' : `faltam ${n} detalhes`;
/** Sair pelo jogador: com detalhes por ver, avisa uma vez que a pista ainda não foi anotada. */
function larga() {
  const e = exame; if (exCompleto() || e.volta || e.avisou) { fechaExame(); return; }
  e.avisou = true; e.dica = 0; const n = e.def.d.length - e.vistos.size; SFX.wrong();
  $('exNota').textContent = `Ainda ${faltamDetalhes(n)}. Se largar agora, esta pista não vai para o caderno.`; $('exSair').textContent = semTeclas('Largar mesmo assim (Esc)');
}
function fechaExame() {
  const e = exame; if (!e) return;
  exame = null; state.mode = null; e.marcas.forEach(m => { exScene.remove(m); m.material.dispose(); });
  descartaModelo(e.mod.g); exPivot.clear();
  show('exame', false); show('bottom'); show('cross'); if (state.partnerT > 0) show('partner'); canvas.style.cursor = ''; SFX.page();
  if (e.pendente) { if (e.id === 'passagem') { state.passageOpen = 0.001; SFX.creak(); } afterFind(); }
  if (e.volta) { voltaAoCaderno(); return; }
  if (scene === 'play') lockMouse(); refreshLockTip();
}
function exameTick(dt) {
  const e = exame; e.t += dt;
  const girar = 1.9 * dt;
  if (down.has('ArrowLeft') || down.has('KeyA')) e.yaw -= girar; if (down.has('ArrowRight') || down.has('KeyD')) e.yaw += girar;
  if (down.has('ArrowUp') || down.has('KeyW')) e.pitch -= girar; if (down.has('ArrowDown') || down.has('KeyS')) e.pitch += girar;
  if (!e.drag) { e.yaw += e.vy * dt; e.pitch += e.vp * dt; const k = Math.exp(-dt * 4); e.vy *= k; e.vp *= k; }
  e.pitch = Math.max(-1.65, Math.min(1.65, e.pitch));
  e.dist += (e.alvo - e.dist) * Math.min(1, dt * 6);
  for (const a of e.anim) { a.t = Math.min(1, a.t + dt * 1.1); const k = a.t; a.f(k * k * (3 - 2 * k)); } e.anim = e.anim.filter(a => a.t < 1);
  if (e.mod.vivo) e.mod.vivo(e.t);
  exPivot.rotation.set(e.pitch, e.yaw, 0, 'XYZ');
  exCam.aspect = telaL() / telaA(); exCam.position.set(0, 0, e.dist);
  exCam.setViewOffset(telaL(), telaA(), telaL() * 0.13, 0, telaL(), telaA()); // o objeto fica à esquerda do texto
  exCam.updateMatrixWorld(); exPivot.updateMatrixWorld(true);
  exKey.intensity = state.act === 2 ? 40 * (0.92 + Math.sin(e.t * 13) * 0.05 + Math.sin(e.t * 7.3) * 0.04) : 46; exKey.color.setHex(state.act === 2 ? 0xffb46a : 0xffd2a0);
  const quente = e.mouse ? exPerto(e.mouse[0], e.mouse[1], tune.examRadius) : -1; e.quente = quente;
  e.marcas.forEach((m, i) => {
    const vis = exVisivel(i); const alvo = vis ? (i === quente ? 0.2 : 0.14 + Math.sin(e.t * 3 + i) * 0.012) * e.dist / 3 : 0;
    const s = m.scale.x + (alvo - m.scale.x) * Math.min(1, dt * 10); m.scale.setScalar(s); m.visible = s > 0.004; m.material.opacity = tune.examMark * (i === quente ? 1 : 0.75);
    if (m.visible) { e.mod.pontos[e.def.d[i].s].getWorldPosition(m.position); }
  });
  canvas.style.cursor = e.drag ? 'grabbing' : quente >= 0 ? 'pointer' : 'grab';
  if (e.dica > 0) { e.dica -= dt; if (e.dica <= 0) pintaExame(); }
  e.semVista = exCompleto() || e.avisou || e.def.d.some((_, i) => exVisivel(i)) ? 0 : (e.semVista || 0) + dt;
  if (e.semVista > tune.examBehind && !$('exNota').textContent) $('exNota').textContent = 'Nada deste lado. Gire para ver o resto.';
  else if (e.semVista === 0 && /^Nada deste lado/.test($('exNota').textContent) && !(e.dica > 0)) $('exNota').textContent = '';
  if (e.drag || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some(k => down.has(k))) e.mira = null;
  else if (!e.mira && e.semVista > tune.examTurn) e.mira = ladoDoPonto();
  if (e.mira) { const k = Math.min(1, dt * 2); e.yaw += (e.mira[0] - e.yaw) * k; e.pitch += (e.mira[1] - e.pitch) * k; if (Math.hypot(e.mira[0] - e.yaw, e.mira[1] - e.pitch) < 0.03) e.mira = null; }
}
// ---- mouse e toque: arrastar gira, roda aproxima, clique curto examina ----
canvas.style.touchAction = 'none'; const TREMOR = TOQUE ? 12 : 5; // px que ainda contam como clique parado
canvas.addEventListener('pointerdown', (ev) => { if (!exame || !ev.isPrimary) return; try { canvas.setPointerCapture(ev.pointerId); } catch (_) { /* toque sintético */ } const [x, y] = naTela(ev); exame.drag = { x, y, andou: 0 }; exame.vy = exame.vp = 0; });
canvas.addEventListener('pointermove', (ev) => {
  if (!exame || !ev.isPrimary) return; const [x, y] = exame.mouse = naTela(ev), d = exame.drag; if (!d) return;
  const dx = x - d.x, dy = y - d.y; d.x = x; d.y = y; d.andou += Math.hypot(dx, dy);
  if (d.andou < TREMOR) return; exame.yaw += dx * tune.examTurn; exame.pitch += dy * tune.examTurn; exame.vy = dx * tune.examTurn * 25; exame.vp = dy * tune.examTurn * 25;
});
addEventListener('pointerup', (ev) => { if (!exame || !exame.drag || !ev.isPrimary) return; const andou = exame.drag.andou; exame.drag = null; if (andou < TREMOR) { const i = exPerto(...naTela(ev), tune.examRadius); if (i >= 0) veDetalhe(i); } });
canvas.addEventListener('wheel', (ev) => { if (!exame) return; ev.preventDefault(); exame.alvo = Math.max(1.5, Math.min(5, exame.alvo * (ev.deltaY > 0 ? 1.12 : 0.89))); }, { passive: false });
$('exSair').onclick = () => larga();
