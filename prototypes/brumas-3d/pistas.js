// PROTOTYPE - NOT FOR PRODUCTION
// Dá forma às pistas e portas no mundo. As pistas usam os mesmos modelos do exame de perto
// (exame.js), em tamanho real e com as peças fundidas, para o que se vê na mesa ser o que abre
// na mão. Carrega depois de exame.js.
'use strict';

/** Funde as malhas de um grupo, uma por material. `fica(mesh)` diz quais entram. */
function funde(g, fica = () => true) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), por = new Map();
  g.traverse((m) => {
    if (!m.isMesh || !fica(m)) return;
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    if (m.matrixWorld.determinant() < 0) for (const k of ['position', 'normal', 'uv']) { const a = geo.attributes[k]; if (!a) continue; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const t = a.getComponent(i, c); a.setComponent(i, c, a.getComponent(i + 1, c)); a.setComponent(i + 1, c, t); } }
    const mats = Array.isArray(m.material) ? m.material : [m.material], grupos = Array.isArray(m.material) ? geo.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }];
    for (const q of grupos) { const mat = mats[q.materialIndex]; if (!por.has(mat)) por.set(mat, []); por.get(mat).push([geo, q.start, q.count]); }
  });
  const r = new THREE.Group();
  for (const [mat, l] of por) {
    const n = l.reduce((s, q) => s + q[2], 0), geo = new THREE.BufferGeometry();
    for (const [k, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * t); let o = 0; for (const [ge, s, c] of l) { if (ge.attributes[k]) a.set(ge.attributes[k].array.subarray(s * t, (s + c) * t), o); o += c * t; } geo.setAttribute(k, new THREE.BufferAttribute(a, t)); }
    const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent; m.receiveShadow = true; r.add(m);
  }
  return r;
}
/** Põe o modelo `nome` do exame em `pai`: maior medida = tam (m), apoiado em y = 0.
 *  o.deita vira a página para cima; o.fora(material, malha) tira peças que só existem no exame. */
function poe(pai, nome, tam, o = {}) {
  const cru = MODELOS[nome](); if (cru.vivo) cru.vivo(0);
  const g = funde(cru.g, (m) => !(o.fora && o.fora(m.material, m)));
  const gira = new THREE.Group(), fora = new THREE.Group(); gira.add(g); if (o.deita) gira.rotation.x = -Math.PI / 2; fora.add(gira);
  const cx = new THREE.Box3().setFromObject(fora), t = cx.getSize(new THREE.Vector3()), k = tam / Math.max(t.x, t.y, t.z), c = cx.getCenter(new THREE.Vector3());
  gira.position.set(-c.x, -cx.min.y, -c.z); fora.scale.setScalar(k); fora.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); fora.position.set(o.x || 0, o.y || 0, o.z || 0); pai.add(fora); return fora;
}
const P = { // materiais das peças soltas
  porta: std({ map: texCen('madeira'), color: 0x5a3a28, roughness: 0.6 }), painel: std({ map: texCen('madeira'), color: 0x66442f, roughness: 0.6 }), tabuas: std({ map: texCen('tabua'), color: 0x6e5540, roughness: 0.9 }),
  latao: std({ color: 0xb08a4a, metalness: 0.6, roughness: 0.35, envMap: reflexo, envMapIntensity: 0.6 }), ferro: std({ color: 0x4a4e55, metalness: 0.5, roughness: 0.55, envMap: reflexo, envMapIntensity: 0.4 }),
  poca: std({ color: 0x1a232c, roughness: 0.08, metalness: 0.2, envMap: reflexo, envMapIntensity: 0.9, transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  pegada: decalque(pegadaTex(), { roughness: 0.4 }), lama: decalque(manchaTex('rgba(104,56,34,0.9)', 80), { roughness: 0.4 }), sombra: new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.5, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  lasca: std({ color: 0xb08a60, roughness: 1 }), papel: std({ color: 0xd8ccae, roughness: 1 }),
};
/** Porta de almofadas; dobradiça em x = 0, folha para +x. */
function folhaPorta(pai, w, h, o = {}) {
  const g = new THREE.Group(), e = 0.045, q = 0.12, liso = o.tabuas ? P.tabuas : P.porta;
  em(g, gBox(w, h, e), liso, w / 2, h / 2, 0);
  if (o.tabuas) for (const y of [0.3, h - 0.35]) for (const s of [-1, 1]) em(g, gBox(w * 0.94, 0.12, 0.025), P.porta, w / 2, y, s * (e / 2 + 0.012));
  else for (const s of [-1, 1]) for (const [y0, y1] of [[0.14, h * 0.42], [h * 0.42 + 0.12, h - 0.14]]) for (const k of [0, 1]) { const pw = (w - q * 3) / 2, x = q + pw / 2 + k * (pw + q); em(g, new THREE.ExtrudeGeometry(new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector2(a * (pw / 2 - 0.03), b * ((y1 - y0) / 2 - 0.03)))), { depth: 0.002, bevelThickness: 0.012, bevelSize: 0.028, bevelSegments: 1 }), P.painel, x, (y0 + y1) / 2, s * (e / 2), 0, s < 0 ? Math.PI : 0, 0); }
  for (const s of [-1, 1]) { em(g, gBox(0.05, 0.2, 0.008), o.tabuas ? P.ferro : P.latao, w - 0.07, 1.02, s * (e / 2 + 0.004)); em(g, gBall(0.03, 12), o.tabuas ? P.ferro : P.latao, w - 0.07, 1.05, s * (e / 2 + 0.05)); em(g, gCyl(0.01, 0.01, 0.05, 8), P.latao, w - 0.07, 1.05, s * (e / 2 + 0.025), Math.PI / 2); }
  const f = funde(g); pai.add(f); return f;
}
const chao = (pai, mat, w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.renderOrder = 1; pai.add(m); return m; };
const madeira = (m) => m === M.midWood || m === M.darkWood;

// ==== biblioteca ====
poe(relogio, 'relogio', 1.15, { deita: true, ry: 0.5 }); for (let i = 0; i < 7; i++) { const c = em(relogio, gBox(0.03 + 0.02 * (i % 3), 0.004, 0.02), vidroMat(0xcfe2ea, 0.55), 0.35 * Math.cos(i * 2.1) - 0.1, 0.02, 0.4 * Math.sin(i * 1.7) - 0.35); c.rotation.y = i; }
poe(taca, 'taca', 0.15); poe(decantador, 'decantador', 0.32, { ry: 0.3 }); poe(contrato, 'contrato', 0.36, { deita: true, ry: 0.2 });
{ const c = em(contrato, gCyl(0.006, 0.006, 0.16, 8), M.black, 0.2, 0.008, 0, Math.PI / 2, 0, 0.3); c.rotation.set(0, 0.4, Math.PI / 2); }
{ // porta-retratos
  const g = grp(foto); g.rotation.set(-0.22, Math.PI + 0.35, 0); em(g, gBox(0.17, 0.22, 0.018), P.latao, 0, 0.11, 0); em(g, new THREE.PlaneGeometry(0.135, 0.185), std({ map: canvasTex(128, 176, (c) => { c.fillStyle = '#b8a480'; c.fillRect(0, 0, 128, 176); c.fillStyle = '#4a3c2a'; c.beginPath(); c.arc(56, 62, 18, 0, 7); c.fill(); c.fillRect(28, 80, 62, 96); c.fillStyle = '#6a563c'; c.beginPath(); c.arc(88, 96, 12, 0, 7); c.fill(); c.fillRect(74, 108, 30, 68); }), roughness: 0.4 }), 0, 0.11, 0.0095);
}
for (let i = 0; i < 6; i++) chao(tapete, P.pegada, 0.12, 0.27, -0.55 + i * 0.2, 0.014, (i % 2 ? 0.13 : -0.13) + Math.sin(i) * 0.03, Math.PI / 2 + 0.1 * (i % 3 - 1)); chao(tapete, P.lama, 0.5, 0.42, -0.35, 0.013, 0.1);
const leaf = new THREE.Group(); leaf.position.set(0, 0, -0.58); leaf.rotation.y = 0.33; porta.add(leaf); folhaPorta(leaf, 1.14, 2.14); // arrombada, aberta para dentro
leaf.rotation.y = Math.PI - 0.33 + 0.02;
{ const g = grp(porta, 0.06, 1.0, 0.6); for (let i = 0; i < 6; i++) em(g, new THREE.ConeGeometry(0.014, 0.16 + 0.05 * (i % 3), 4), P.lasca, -0.02 - 0.01 * (i % 2), -0.18 + i * 0.07, -0.02 - 0.02 * (i % 3), 0.5 + i * 0.3, 0, 0.7 * (i % 2 ? 1 : -1)); }
vulto(porta, 0.25, 2.1, 0.3); porta.children[porta.children.length - 1].position.z = 0.55;
const fogo = grp(world, 5.4, 0.14, 7.52); soltos.push(fogo);
const fogoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, f: { value: 1 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 v; uniform float t, f; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(h(i), h(i + vec2(1, 0)), q.x), mix(h(i + vec2(0, 1)), h(i + 1.), q.x), q.y); } void main(){ vec2 p = v; p.x += (n(vec2(p.x * 3., p.y * 3. - t * 1.6)) - .5) * .3 * p.y; float a = n(vec2(p.x * 6., p.y * 4. - t * 2.6)) * .65 + n(vec2(p.x * 13., p.y * 8. - t * 4.)) * .35; float m = 1. - abs(p.x - .5) * 2.1; float k = smoothstep(.0, .5, m * (.55 + a) - p.y * 1.15) ; gl_FragColor = vec4(mix(vec3(1.6, .28, .03), vec3(2.4, 1.3, .42), smoothstep(.3, 1., k)) * k * f, 1.); }' });
for (const [x, z, r] of [[0, 0, 0], [-0.06, 0.05, 0.6], [0.08, 0.03, -0.7]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), fogoMat); m.position.set(x, 0.24, z); m.rotation.y = Math.PI + r; fogo.add(m); }

// ==== vestíbulo ====
const capaDrip = chao(world, P.poca, 1.0, 0.75, 11.25, 0.016, 2.15); soltos.push(capaDrip); capaDrip.visible = false;
poe(capa, 'capa', 1.5, { fora: (m) => madeira(m) || m === M.puddle, y: 0.22 }); chao(capa, P.poca, 0.7, 0.5, 0, 0.016, 0.1);
poe(chapeu, 'chapeu', 0.5, { rz: 0.12 }); poe(jornal, 'quadro', 0.74, { ry: Math.PI / 2 });
const leafJ = new THREE.Group(); leafJ.position.set(-0.58, 0, -0.05); leafJ.rotation.y = 1.2; portaJardim.add(leafJ); folhaPorta(leafJ, 1.15, 2.14);
chao(portaJardim, P.poca, 1.1, 0.9, 0.05, 0.016, 0.5); for (let i = 0; i < 6; i++) chao(portaJardim, P.pegada, 0.12, 0.28, (i % 2 ? 0.14 : -0.14), 0.018, 0.55 + i * 0.42, 0.1);

// ==== jantar, escritório e copa ====
{ const maior = (n) => (m, x) => { const t = new THREE.Box3().setFromObject(x).getSize(new THREE.Vector3()); return Math.max(t.x, t.z) > n; };
  poe(toalha, 'toalha', 0.55, { fora: maior(1.4) }); poe(cartas, 'cartas', 0.62, { fora: maior(1.4) }); poe(telefone, 'telefone', 0.42, { ry: -Math.PI / 2, fora: madeira }); }
poe(mataborrao, 'mataborrao', 0.56); poe(bandeja, 'bandeja', 0.56, { ry: 0.3 }); poe(pedidos, 'pedidos', 0.3, { deita: true, ry: -0.25, y: 0.018 }); em(pedidos, gBox(0.25, 0.018, 0.32), std({ color: 0x4a2a1a, roughness: 0.6 }), 0, 0.009, 0, 0, -0.25);
{ const g = grp(gaveta, 0, 0, -0.02), m = P.porta; em(g, gBox(0.46, 0.012, 0.36), m, 0, 0.012, 0); for (const s of [-1, 1]) em(g, gBox(0.014, 0.12, 0.36), m, s * 0.225, 0.07, 0); em(g, gBox(0.5, 0.17, 0.022), P.painel, 0, 0.085, 0.19); em(g, gBall(0.018, 10), P.latao, 0, 0.09, 0.215); poe(g, 'promissoria', 0.3, { deita: true, y: 0.03, ry: 0.15 }); }
poe(cofre, 'testamento', 0.34, { deita: true, y: 0.45, z: 0.06, ry: 0.25 });
/** Vaso com folhas arqueadas, como as plantas do cenário. */
function planta(pai, r, alt, n, comp) {
  const g = new THREE.Group(); em(g, gTurn([[0, 0], [r * 0.7, 0], [r, alt * 0.8], [r * 1.12, alt * 0.84], [r * 1.12, alt], [r * 0.95, alt], [r * 0.9, alt * 0.9], [0, alt * 0.88]], 18), std({ color: 0x8e5a40, roughness: 0.9 }));
  const mat = std({ color: 0x55734a, roughness: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const p = new THREE.PlaneGeometry(0.1, 1, 2, 6), a = p.attributes.position, c = comp * (0.75 + rng() * 0.5), s = 0.9 + rng() * 0.7; for (let k = 0; k < a.count; k++) { const t = a.getY(k) + 0.5, x = a.getX(k); a.setXYZ(k, x * Math.sin(Math.PI * Math.min(1, t * 0.88 + 0.1)) * 1.1, c * (s * t - 1.05 * t * t) + Math.abs(x) * 0.25, c * 0.85 * t); } p.computeVertexNormals(); em(g, p, mat, 0, alt * 0.88, 0, 0, i / n * 6.283 + rng() * 0.4); }
  pai.add(funde(g));
}
planta(samambaia, 0.2, 0.42, 20, 0.5); poe(samambaia, 'frasco', 0.1, { x: 0.1, y: 0.36, z: -0.09, rz: 0.5 });
{ const g = new THREE.Group(); em(g, gBox(0.025, 0.5, 0.64), P.painel, 0, 0.25, 0); for (const s of [-1, 1]) { em(g, gBox(0.04, 0.5, 0.03), P.porta, -0.005, 0.25, s * 0.32); em(g, gBox(0.04, 0.03, 0.67), P.porta, -0.005, 0.25 + s * 0.25, 0); } for (let i = 0; i < 5; i++) { const z = -0.22 + i * 0.11; em(g, gCyl(0.006, 0.006, 0.05, 6), P.ferro, -0.03, 0.4, z, 0, 0, Math.PI / 2); if (i !== 2) { em(g, new THREE.TorusGeometry(0.018, 0.005, 6, 14), P.latao, -0.03, 0.37, z, 0, Math.PI / 2); em(g, gBox(0.006, 0.09, 0.008), P.latao, -0.03, 0.305, z); em(g, gBox(0.006, 0.012, 0.03), P.latao, -0.03, 0.27, z + 0.012); } } chaves.add(funde(g)); poe(chaves, 'chave', 0.21, { ry: -Math.PI / 2, x: -0.035, y: 0.2 }); }
poe(cesto, 'garrafas', 0.52);

// ==== ala dos quartos ====
folhaPorta(portaQuartos, 1.18, 2.16);
for (const [, cx] of BED) { const g = new THREE.Group(); g.position.set(cx - 0.48, 0, 19.0); g.rotation.y = -1.6; world.add(g); soltos.push(g); folhaPorta(g, 0.95, 2.14); }
poe(sapatos, 'sapatos', 0.32, { ry: -Math.PI / 2, x: -0.1 }); chao(sapatos, P.lama, 0.42, 0.36, -0.1, 0.014, 0);
poe(pasta, 'plantas', 0.5, { deita: true, ry: Math.PI / 2 + 0.1, y: 0.004 }); poe(colonia, 'colonia', 0.13, { ry: Math.PI + 0.3 });
for (let i = 0; i < 9; i++) em(lareiraQ, gBall(0.03 + 0.012 * (i % 3), 6), P.ferro, -0.06 + 0.05 * Math.cos(i * 2), 0.01, -0.17 + i * 0.042);
const embers = new THREE.Group(); lareiraQ.add(embers); { const m = std({ color: 0x1a0a06, emissive: 0xff4a10, emissiveIntensity: 1.6 }); for (let i = 0; i < 8; i++) em(embers, gBall(0.022 + 0.01 * (i % 3), 6), m, -0.05 + 0.05 * Math.sin(i * 2.4), 0.03, -0.15 + i * 0.042); }
const burnt = poe(lareiraQ, 'carta_queimada', 0.2, { deita: true, rz: 0.12, ry: -Math.PI / 2, y: 0.055, x: -0.06, z: 0.04 }); burnt.visible = embers.visible = false;
poe(enredo, 'enredo', 0.28, { deita: true, ry: Math.PI / 2 - 0.15, y: 0.004 }); poe(livro, 'livro', 0.24, { deita: true, ry: Math.PI - 0.35 }); poe(cobrancas, 'cobrancas', 0.24, { ry: Math.PI - 0.3 });
{ const g = new THREE.Group(), c = std({ color: 0x5a3826, roughness: 0.45 }); em(g, gBox(0.42, 0.2, 0.2), c, 0, 0.1, 0); for (const s of [-1, 1]) em(g, gBox(0.42, 0.012, 0.13), c, 0, 0.235, s * 0.068, s * 0.6); em(g, gBox(0.44, 0.02, 0.03), P.latao, 0, 0.205, 0.1); em(g, gBox(0.44, 0.02, 0.03), P.latao, 0, 0.205, -0.1); for (const s of [-1, 1]) em(g, new THREE.TorusGeometry(0.06, 0.009, 6, 16, Math.PI), c, 0, 0.19, s * 0.115, s * 0.5); maleta.add(funde(g)); poe(maleta, 'sedativo', 0.13, { x: 0.02, y: 0.13, z: 0, rz: 0.12 }); }
{ // cadeira simples de Vicente, com a joelheira no assento
  const g = new THREE.Group(), m = P.painel; em(g, gBox(0.42, 0.035, 0.4), m, 0, 0.44, 0); for (const x of [-1, 1]) { em(g, gCyl(0.018, 0.014, 0.43, 8), m, x * 0.18, 0.215, 0.17); em(g, gCyl(0.018, 0.016, 0.95, 8), m, x * 0.18, 0.475, -0.18, -0.06); em(g, gBox(0.02, 0.02, 0.34), m, x * 0.18, 0.18, 0); } for (const y of [0.62, 0.76, 0.9]) em(g, gBox(0.37, 0.055, 0.016), m, 0, y, -0.2, -0.06);
  cadeiraV.add(funde(g)); poe(cadeiraV, 'joelheira', 0.34, { y: 0.458, deita: true, ry: 0.3 });
}

// ==== jardim e adega ====
{ const g = grp(adegaDoor, 0, 0, 0.5); g.rotation.y = Math.PI / 2; folhaPorta(g, 1.0, 1.92, { tabuas: true }); const d = grp(portaAdegaDentro, 0, 0, 0.5); d.rotation.y = Math.PI / 2; folhaPorta(d, 1.0, 1.92, { tabuas: true }); }
{ const g = grp(world, 42.6, 0, -1.6); for (let i = 0; i < 9; i++) chao(g, P.pegada, 0.13, 0.29, i * 0.34 + (i % 2) * 0.1, 0.006, -i * 0.42 + (i % 2) * 0.2, 0.7 + 0.1 * (i % 2)); soltos.push(g); }
{ const g = grp(world, 44, 0.8, -4); em(g, gCyl(0.055, 0.065, 0.02, 16), P.latao, 0, 0.01, 0); em(g, gCyl(0.045, 0.045, 0.13, 12, true), std({ color: 0xffd9a0, emissive: 0xffb060, emissiveIntensity: 2.2, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), 0, 0.09, 0); em(g, gCyl(0.02, 0.05, 0.04, 12), P.latao, 0, 0.175, 0); soltos.push(g); }

// sombra de contato sob as pessoas; e tudo o que se mexe passa a respeitar o cômodo em vista
for (const p of [...Object.values(people), tonico]) chao(p, P.sombra, 0.95, 0.8, 0, 0.015, 0);
corpo.traverse(m => { m.castShadow = m.receiveShadow = true; });
for (const o of interactables) if (o !== estante) soltos.push(o); soltos.push(portaQuartos, estantePivot);
