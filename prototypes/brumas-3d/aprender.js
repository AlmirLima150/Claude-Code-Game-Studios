// PROTOTYPE - NOT FOR PRODUCTION
// Aprender jogando: uma instrução curta por vez, na hora em que ela serve. Cada uma some quando o
// jogador faz o que ela pede. Quem já sabe jogar dispensa todas de uma vez.
'use strict';

const naCasa = () => scene === 'play' && !state.panel && !state.mode && !state.box;
// quando = já faz sentido ensinar; mostra = a tela em que a instrução aparece; feito = o jogador fez
const LICOES = [
  { tecla: 'Olhe em volta com o mouse, ou com as setas.', toque: 'Arraste o lado direito da tela para olhar em volta.', mostra: naCasa, feito: a => a.olhou > 0.9 },
  { tecla: 'Ande com W, A, S e D. Shift corre.', toque: 'Arraste o lado esquerdo da tela para andar.', mostra: naCasa, feito: a => a.andou > 1.6 },
  { tecla: 'Chegue perto de um brilho âmbar, mire nele e aperte E.', toque: 'Chegue perto de um brilho âmbar e toque nele.', mostra: naCasa, feito: () => state.mode === 'exame' || state.found.length > 0 },
  { tecla: 'Arraste para girar. Clique em cada ponto âmbar até ver tudo. No teclado: setas e E.', toque: 'Arraste para girar. Toque em cada ponto âmbar até ver tudo.', mostra: () => state.mode === 'exame', feito: () => state.found.length > 0 },
  { tecla: 'A pista já está anotada. Aperte C para abrir o caderno.', toque: 'A pista já está anotada. Toque em Caderno, no alto da tela.', mostra: naCasa, feito: () => state.panel === 'notes' },
  { tecla: 'Para falar com alguém, mire na pessoa e aperte E.', toque: 'Para falar com alguém, chegue perto e toque na pessoa.', quando: () => unlocked('vestibulo'), mostra: naCasa, feito: () => state.mode === 'conversa' && cv.sid !== 'tonico' },
  { tecla: 'Uma pista explica outra. No caderno (C), Comparar só mostra lado a lado. Para responder, escolha Levar na mão.', toque: 'Uma pista explica outra. No Caderno, Comparar só mostra lado a lado. Para responder, escolha Levar na mão.', quando: () => !!ligacaoDaVez() || !!state.levando, mostra: naCasa, feito: () => !!state.levando },
  { tecla: 'Vá até a pista que combina com ela, mire e aperte E para Juntar. G guarda.', toque: 'Vá até a pista que combina com ela e toque para Juntar. Para guardar, toque no nome dela.', quando: () => !!state.levando, mostra: naCasa, feito: () => state.ligadas.length > 0 },
];
const licaoAcabou = () => state.licao >= LICOES.length;
const aprendiz = { yaw: null, pitch: 0, x: 0, z: 0, olhou: 0, andou: 0 };
let licaoNaTela = -1;

function licaoTick() {
  const a = aprendiz;
  if (a.yaw !== null && naCasa()) { a.olhou += Math.min(0.2, Math.abs(player.yaw - a.yaw) + Math.abs(player.pitch - a.pitch)); a.andou += Math.min(0.3, Math.hypot(player.x - a.x, player.z - a.z)); }
  a.yaw = player.yaw; a.pitch = player.pitch; a.x = player.x; a.z = player.z;
  // o que o jogador já fez por conta própria não precisa ser ensinado
  while (!licaoAcabou() && LICOES[state.licao].feito(a)) { state.licao++; if (state.licao === 1) a.andou = 0; }
  const l = LICOES[state.licao], vale = !!l && scene === 'play' && l.mostra() && (!l.quando || l.quando()) && fadeT <= 0, n = vale ? state.licao : -1;
  if (n === licaoNaTela) return; licaoNaTela = n; show('licao', vale);
  if (vale) $('licaoTexto').textContent = TOQUE ? l.toque : l.tecla;
}
function pulaLicoes() { state.licao = LICOES.length; licaoTick(); SFX.page(); }
$('licaoPula').textContent = semTeclas('Já sei jogar (J)'); $('licaoPula').onclick = () => pulaLicoes();
