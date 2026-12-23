// PROTOTYPE - NOT FOR PRODUCTION
// Acabamento da imagem: a cena é desenhada numa tela com antisserrilhado, as luzes fortes ganham
// um halo e a cor final é puxada para azul nas sombras e âmbar nas luzes, com vinheta e grão.
'use strict';
const tela = (() => {
  const meio = { type: THREE.HalfFloatType }, cena = new THREE.WebGLRenderTarget(4, 4, { ...meio, samples: CHEAP ? 0 : TOQUE ? 2 : 4 });
  const a = new THREE.WebGLRenderTarget(4, 4, { ...meio, depthBuffer: false }), b = a.clone(), c = a.clone(), d = a.clone();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), s = new THREE.Scene(); q.frustumCulled = false; s.add(q);
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v; ' + fs, uniforms: u, depthTest: false, depthWrite: false });
  const claro = mat('uniform sampler2D t; uniform vec2 px; uniform float lim; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += min(texture2D(t, v + px * vec2(i < 2 ? -1. : 1., mod(float(i), 2.) < .5 ? -1. : 1.)).rgb, vec3(6.)); c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(lim * .7, lim * 1.6, l), 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, lim: { value: 0.85 } });
  const borra = mat('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + px * 1.385).rgb + texture2D(t, v - px * 1.385).rgb) * .316; c += (texture2D(t, v + px * 3.231).rgb + texture2D(t, v - px * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  const fim = mat(`uniform sampler2D t, h1, h2; uniform float halo, grao, vinheta, tempo;
    void main(){ gl_FragColor = vec4(texture2D(t, v).rgb + (texture2D(h1, v).rgb * .55 + texture2D(h2, v).rgb) * halo, 1.);
      #include <tonemapping_fragment>
      vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(c, c + vec3(.0022, .0045, .0085), 1. - smoothstep(0., .12, l)); c = mix(c, c * vec3(1.05, 1., .9), smoothstep(.12, .7, l)); c = mix(vec3(l), c, .94);
      vec2 p = v - .5; c *= 1. - vinheta * smoothstep(.12, .62, dot(p, p) * 1.5);
      gl_FragColor.rgb = c;
      #include <colorspace_fragment>
      float g = fract(sin(dot(gl_FragCoord.xy + fract(tempo) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5; gl_FragColor.rgb += g * grao * (1. - .5 * l); }`,
    { t: { value: cena.texture }, h1: { value: b.texture }, h2: { value: d.texture }, halo: { value: 0 }, grao: { value: 0 }, vinheta: { value: 0 }, tempo: { value: 0 } }); fim.toneMapped = true;
  const passa = (m, alvo) => { q.material = m; renderer.setRenderTarget(alvo); renderer.render(s, cam); };
  let W = 0, H = 0;
  return {
    desenha(mundo, camera, brilho = 1) {
      const t = renderer.getDrawingBufferSize(new THREE.Vector2()); if (t.x !== W || t.y !== H) { W = t.x; H = t.y; cena.setSize(W, H); a.setSize(W >> 2, H >> 2); b.setSize(W >> 2, H >> 2); c.setSize(W >> 3, H >> 3); d.setSize(W >> 3, H >> 3); }
      renderer.setRenderTarget(cena); renderer.render(mundo, camera);
      if (tune.bloom > 0 && !CHEAP) {
        claro.uniforms.t.value = cena.texture; claro.uniforms.px.value.set(1 / W, 1 / H); passa(claro, a);
        const f = (de, para, x, y) => { borra.uniforms.t.value = de.texture; borra.uniforms.px.value.set(x, y); passa(borra, para); };
        const w4 = 1 / (W >> 2), h4 = 1 / (H >> 2), w8 = 1 / (W >> 3), h8 = 1 / (H >> 3); f(a, b, w4, 0); f(b, a, 0, h4); f(a, b, 0, 0); f(a, c, w8, 0); f(c, d, 0, h8); f(d, c, w8 * 2.2, 0); f(c, d, 0, h8 * 2.2);
      }
      const u = fim.uniforms; u.halo.value = CHEAP ? 0 : tune.bloom * brilho ** 3; u.grao.value = tune.grain; u.vinheta.value = tune.vignette; u.tempo.value = state.t; renderer.toneMappingExposure = tune.exposure * opc.brilho * brilho; passa(fim, null);
    },
  };
})();

/** Marca de que lado um texto com rolagem está cortado, para o CSS esmaecer a borda. */
function marcaCorte(el) {
  requestAnimationFrame(() => aplicaCorte(el)); aplicaCorte(el);
}
function aplicaCorte(el) { el.classList.toggle('acima', el.scrollTop > 4); el.classList.toggle('abaixo', el.scrollHeight - el.scrollTop - el.clientHeight > 4); }
