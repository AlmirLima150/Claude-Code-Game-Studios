// PROTOTYPE - NOT FOR PRODUCTION
// A história do Tonico (motor em historia.js). Ele conta a noite como história de fantasma; o
// jogador para nas partes que não podem ter sido assim e mostra a pista que prova.
// "> " é Gaspar, "* " é a narração, o resto é Tonico. certas/quase: idDaPista -> falas.
'use strict';
CASE.historia = {
  pistas: ['barro', 'relogio', 'lenda', 'capa', 'chapeu', 'janela', 'taca', 'contrato'],
  abertura: ['> Tonico, me conta de novo o que aconteceu aqui.', 'Tudo de novo? Tá. Mas eu conto do meu jeito.'],
  partes: [
    { id: 'poltrona', diz: 'O Seu Augusto tava aí na poltrona, sozinho, com o conhaque do lado. Porta trancada, janela trancada.',
      verdade: ['Essa parte é verdade, Gaspar! Eu vi o Vicente arrombar a porta.', '> Certo. Continua.'] },
    { id: 'entra', diz: 'Aí o Coronel atravessou a porta. Assim, ó! Fantasma não precisa de chave.',
      pergunta: 'Tonico disse que o Coronel atravessou a porta. O que mostra que não foi assim?',
      dica: 'Se ele veio pela porta, o chão perto da porta devia ter alguma marca, né? Eu não vi nenhuma.',
      certas: { barro: ['> Fantasma não suja tapete. E o barro está aqui, junto da estante. Perto da porta não tem nada.', 'Então ele não veio pela porta?', '> Veio daquele lado. E veio andando.'] },
      quase: { janela: ['A janela tava trancada mesmo. Por ali não foi. Mas e a porta?'], capa: ['Capa molhada... tá, alguém tomou chuva. Mas por onde ele entrou AQUI?'] },
      fato: 'Entrou pelo lado da estante, andando, com barro nos pés' },
    { id: 'relogio', diz: 'Quando ele chegou perto, o relógio parou sozinho. 23h20! De susto!',
      pergunta: 'Tonico disse que o relógio parou sozinho. O que mostra que não foi assim?',
      dica: 'Parar sozinho, bem na hora da lenda? Que coincidência esquisita.',
      certas: {
        relogio: ['> O pêndulo está inteiro, e os ponteiros se mexem com um dedo. Ninguém se assustou. Alguém empurrou o ponteiro.', 'Quem ia querer parar um relógio?', '> Quem queria que todo mundo pensasse no Coronel.'],
        lenda: ['> 23h20 é a hora da lenda. Está emoldurada no vestíbulo, qualquer hóspede leu.', 'Então escolheram a hora?', '> Escolheram, e empurraram o ponteiro até ela.'] },
      quase: {}, fato: 'Leu a lenda e parou o relógio em 23h20 de propósito' },
    { id: 'some', diz: 'E aí ele sumiu no ar. Puf! Não deixou nada para trás.',
      pergunta: 'Tonico disse que ele sumiu sem deixar nada. O que mostra que não foi assim?',
      dica: 'Puf! Nem uma roupinha molhada. Ué...',
      certas: {
        capa: ['> Deixou, sim. A capa do cabideiro está encharcada, pingando no piso.', 'O Coronel pendura a capa?', '> Gente pendura.'],
        chapeu: ['> Deixou o chapéu no cabideiro, úmido por dentro. E cheirando a colônia.', 'Fantasma cheiroso?', '> Gente cheirosa.'],
        barro: ['> Deixou barro no tapete, indo e voltando da estante.', 'Então ele foi embora andando também?', '> Andando. E pendurou a capa molhada no lugar.'] },
      quase: {}, fato: 'Usou a capa e o chapéu da casa e pendurou de volta, molhados' },
  ],
  erradas: { taca: ['A taça tava lá, sim. Mas ela não conta nada sobre isso.'], contrato: ['Contrato não espanta fantasma, Gaspar. Eu já tentei com boleto.'] },
  nada: ['Hmm. E o que isso tem a ver com o que eu falei?', 'Bonito. Mas o Coronel continua de pé na minha história.'],
  deNovo: ['Fim! E aí, acreditou?', '> Quase. Tem um pedaço que não me desce. Conta de novo.'],
  tudo: ['> Agora do jeito certo, Tonico. Sem fantasma.', 'Alguém saiu do lado daqueles livros, com barro nos pés.', 'Foi até o relógio e empurrou o ponteiro para a hora da lenda.', 'E voltou por onde veio, pingando.'],
  gente: ['Então era gente. Gente daqui de dentro!', '> Era. Vamos ver em quem essa capa serve.'],
  palpite: ['> Eu já desconfio de alguém.', 'Já? Mas a história nem acabou! Tá, em quem a capa serve?'],
  nadaAinda: '> Ainda não sei nada dessa pessoa. Só tenho um palpite.',
  naoSei: ['Eu também não. Melhor do que chutar.', '> A resposta está na casa. É só conferir um por um.'],
  faltaComo: ['Mas pera. Se foi essa pessoa, como é que ela fez aquilo tudo?', '> Boa pergunta. Conta de novo, e eu te mostro.'],
  eraEsse: ['Era gente mesmo. E a capa serve em {nome}!', '> Serve. E agora a gente sabe como foi. Falta provar na frente de todo mundo.'],
  fim: 'E é assim que se pega um fantasma, né, Gaspar?',
  fimNota: 'Fim da cena de teste. No jogo inteiro, você anda pela casa para achar as pistas e conferir cada suspeito. Aqui elas já vieram prontas.',
  quem: 'Em quem a capa serve? Escolha alguém para experimentar. Pode trocar quando quiser.',
  provas: { // conferir a suspeita: a pista que responde por cada um
    otavio: { pista: 'cartas', serve: false, diz: ['O doutor? Às 23h20 ele estava jogando buraco com a Marina. O placar vai das 23h às 23h40.', '> Então nele a capa não serve.'] },
    marina: { pista: 'cartas', serve: false, diz: ['A escritora? Às 23h20 ela estava jogando buraco com o doutor. O placar vai das 23h às 23h40.', '> Então nela a capa não serve.'] },
    clarice: { pista: 'telefone', serve: false, diz: ['A sobrinha? O telefone do escritório ficou ocupado das 23h12 às 23h44. Era ela.', '> Quem está no telefone não para relógio. Nela a capa não serve.'] },
    vicente: { pista: 'joelho', serve: false, diz: ['O Vicente? A Marina viu o Coronel correr pelo jardim. E ele não corre há um ano, por causa do joelho.', '> Então nele a capa não serve.'] },
    rafael: { pista: 'sapatos', serve: true, diz: ['O advogado? Ele jurou que não saiu do quarto. Mas os sapatos dele estão secando, cheios de barro vermelho.', '> O mesmo barro do tapete.', 'Gaspar... nele serve.', '> Serve. Pelo menos nenhuma pista diz que não.'] },
  },
};
