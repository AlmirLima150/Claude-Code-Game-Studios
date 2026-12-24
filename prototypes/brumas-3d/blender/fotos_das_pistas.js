// PROTOTYPE - NOT FOR PRODUCTION
// Fotografa as pistas do exame de perto (exame.js > MODELOS) e grava assets/fotos.js, que o caderno
// e as perguntas do caso usam. Rode de novo quando mudar um modelo. Precisa do Playwright.
//   node blender/fotos_das_pistas.js
'use strict';
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const raiz = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 720 } });
  await p.goto('file://' + path.join(raiz, 'index.html')); await p.waitForTimeout(2500);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ids = await p.evaluate(() => CASE.clues.map(c => c.id)), fotos = {};
  for (const id of ids) fotos[id] = await p.evaluate((id) => {
    // quanto do detalhe já aparece mexido, só onde a pose inicial não conta a história
    const POSE = { passagem: { ao: 1 }, sapatos: { inc: [-0.95, -0.55] } };
    const def = CASE.exames[id], mod = MODELOS[def.m](), q = POSE[id] || {}, inc = q.inc || mod.inc;
    if (q.ao && mod.ao) for (const k in mod.ao) mod.ao[k](q.ao);
    exPivot.clear(); exPivot.add(mod.g); exPivot.rotation.set(inc[0], inc[1], 0, 'XYZ'); exPivot.updateMatrixWorld(true);
    const fundo = document.createElement('canvas'); fundo.width = 320; fundo.height = 240; const f = fundo.getContext('2d');
    const g = f.createRadialGradient(150, 100, 10, 160, 120, 210); g.addColorStop(0, '#6b6a66'); g.addColorStop(1, '#1b1f29'); f.fillStyle = g; f.fillRect(0, 0, 320, 240);
    const antes = [exScene.background, exScene.backgroundIntensity]; exScene.background = new THREE.CanvasTexture(fundo); exScene.background.colorSpace = THREE.SRGBColorSpace; exScene.backgroundIntensity = 0.7;
    exCam.clearViewOffset(); exCam.aspect = 4 / 3; exCam.updateProjectionMatrix(); exKey.intensity = 46; exKey.color.setHex(0xffd2a0);
    // chega perto até a pista encher a foto
    const c = new THREE.Box3().setFromObject(mod.g), v = new THREE.Vector3(), m = c.getCenter(new THREE.Vector3());
    let d = 1.2; for (; d < 9; d += 0.05) {
      exCam.position.set(m.x, m.y, m.z + d); exCam.updateMatrixWorld(); let cabe = true;
      mod.g.traverse(o => { if (!cabe || !o.isMesh || !o.visible) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).project(exCam); if (Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.9 || v.z > 1) { cabe = false; return; } } });
      if (cabe) break;
    }
    renderer.setRenderTarget(null); renderer.toneMappingExposure = 1.15; renderer.render(exScene, exCam);
    const foto = document.createElement('canvas'); foto.width = 280; foto.height = 210; const x = foto.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(renderer.domElement, 0, 0, 280, 210);
    [exScene.background, exScene.backgroundIntensity] = antes; exPivot.clear();
    return foto.toDataURL('image/jpeg', 0.82);
  }, id);
  await b.close();
  fs.writeFileSync(path.join(raiz, 'assets/fotos.js'), '// PROTOTYPE - NOT FOR PRODUCTION\n// Fotos das pistas. Gerado por blender/fotos_das_pistas.js; nao edite a mao.\nconst FOTOS=' + JSON.stringify(fotos) + ';\n');
  console.log(ids.length + ' fotos, ' + Math.round(fs.statSync(path.join(raiz, 'assets/fotos.js')).size / 1024) + ' KB');
})();
