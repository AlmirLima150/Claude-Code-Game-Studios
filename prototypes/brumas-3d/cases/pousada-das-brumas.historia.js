// PROTOTYPE - NOT FOR PRODUCTION
// "Peraí, Tonico!" (motor em historia.js). Uma regra só, do começo ao fim: alguém conta uma coisa,
// e o jogador mostra a pista que prova ou desmente. Primeiro Tonico conta a noite como história de
// fantasma; depois cada suspeito diz onde estava às 23h15, a hora em que Marina viu o Coronel no
// jardim. Essa hora não depende do relógio parado, e os álibis cobrem justamente ela.
// "> " é Gaspar, "@id " é um suspeito, o resto é Tonico. certas: idDaPista -> { l: falas, fato }.
'use strict';
CASE.historia = {
  pistas: ['barro', 'relogio', 'lenda', 'capa', 'chapeu', 'janela', 'taca', 'contrato'],
  abertura: ['> O Augusto morreu aqui, nesta sala trancada. O que estão dizendo por aí, Tonico?', 'Que foi o fantasma do Coronel, ué! Eu te conto como foi.'],
  regra: 'Mas se eu falar besteira, você me para, hein?',
  regraNota: 'Quando algo não puder ter sido assim, aperte "Peraí!" e mostre a pista que prova. As pistas já estão com você, e dá para pensar sem pressa.',
  meta: ['Derrube a história do fantasma: {n} de {t}', 'Descubra quem era o Coronel', 'O Coronel era o Rafael'],
  partes: [
    { id: 'poltrona', diz: 'O Seu Augusto tava aí na poltrona, sozinho. Porta trancada, janela trancada.',
      verdade: ['Essa parte é verdade, Gaspar! Eu tava lá quando arrombaram a porta.', '> Certo. Continua.'] },
    { id: 'entra', diz: 'Aí o Coronel atravessou a porta. Assim, ó! Fantasma não precisa de chave.',
      pergunta: 'Tonico disse que o Coronel atravessou a porta. O que mostra que não foi assim?',
      dica: 'Se ele veio pela porta, o chão perto da porta devia ter alguma marca, né? Eu não vi nenhuma.',
      certas: { barro: { l: ['> Fantasma não suja tapete. E o barro está do lado da estante. Perto da porta não tem nada.'], fato: 'Entrou pelo lado da estante, com barro nos pés' } },
      quase: { janela: ['A janela tava trancada mesmo. Por ali não foi. Mas e a porta?'], capa: ['Capa molhada... tá, alguém tomou chuva. Mas por onde ele entrou AQUI?'] },
      deNovo: 'Mas a porta tava trancada, Gaspar! Ele só pode ter atravessado.', volta: 'Tá, ele veio andando. Mas escuta o resto!' },
    { id: 'relogio', diz: 'Quando ele chegou perto, o relógio parou sozinho. 23h20! De susto!',
      pergunta: 'Tonico disse que o relógio parou sozinho. O que mostra que não foi assim?',
      dica: 'Parar sozinho, bem na hora da lenda? Que coincidência esquisita.',
      certas: {
        relogio: { l: ['> Os ponteiros se mexem com um dedo só. E pararam justo na hora da lenda? Alguém escolheu essa hora. Ela é falsa.'], fato: 'Pôs o relógio em 23h20 com a mão' },
        lenda: { l: ['> 23h20 é a hora da lenda. Está emoldurada no vestíbulo, qualquer um leu. Alguém escolheu essa hora. Ela é falsa.'], fato: 'Escolheu 23h20 para parecer a lenda' } },
      quase: {}, deNovo: 'Mas e o relógio? Parou sozinho, bem em 23h20! Eu vi ele no chão.', volta: 'Tá, mexeram no relógio. Mas o final você vai ter que acreditar!' },
    { id: 'some', diz: 'E aí ele sumiu no ar. Puf! Não deixou nada para trás.',
      pergunta: 'Tonico disse que ele sumiu sem deixar nada. O que mostra que não foi assim?',
      dica: 'Puf! Nem uma roupinha molhada. Ué...',
      certas: {
        capa: { l: ['> Deixou, sim. A capa do cabideiro está encharcada, pingando no piso.', 'O Coronel pendura a capa?', '> Gente pendura.'], fato: 'Usou a capa da casa e pendurou de volta, molhada' },
        chapeu: { l: ['> Deixou o chapéu no cabideiro, úmido por dentro. E cheirando a colônia.', 'Fantasma cheiroso?', '> Gente cheirosa.'], fato: 'Usou o chapéu da casa e deixou nele cheiro de colônia' },
        barro: { l: ['> Deixou barro no tapete. Quem some no ar não deixa pegada.'], fato: 'Foi embora andando, pelo mesmo lado' } },
      quase: {}, deNovo: 'Mas depois ele sumiu no ar! Me diz o que ele deixou para trás. Nada!' },
  ],
  nada: ['Hmm. E o que isso tem a ver com o que eu falei?', 'Bonito. Mas o Coronel continua de pé na minha história.'],
  deNovo: ['Fim! E aí, acreditou?', '> Quase. Tem um pedaço que não me desce. Conta de novo.'],
  resto: 'Tá, nisso você tem razão. Mas e o resto?', acabou: 'Tá bom, tá bom. Fantasma não era.',
  tudo: ['Alguém veio do lado daqueles livros, com barro nos pés.', 'Foi até o relógio e voltou o ponteiro para 23h20, a hora da lenda.', 'E voltou por onde veio, pingando.'],
  gente: ['Então era gente, Gaspar! Mas quem?', '> Alguém desta casa. A ponte caiu, ninguém entrou nem saiu.', 'E às 23h15 a Marina viu o Coronel correndo no jardim, pela janela!'],

  // ---- quem mentiu ----
  palpite: ['> Eu já desconfio de alguém.', 'Já? Então pergunta onde a pessoa estava às 23h15. Foi quando a Marina viu o Coronel correndo no jardim!'],
  quem: '> Onde você estava às 23h15?', quemNota: 'Escolha quem você quer ouvir. Nem todo mundo vai contar a verdade.',
  achados: '> Antes de ouvir todo mundo, olha o que a gente achou pela casa.', achadosNota: 'Toque numa pista para ler. Elas vão ajudar a pegar mentira.',
  pistasNovas: ['telefone', 'cartas', 'joelho', 'sapatos'],
  pistasQuem: ['telefone', 'cartas', 'joelho', 'sapatos', 'chapeu', 'capa', 'barro', 'contrato'],
  // nota: o que Gaspar repara na pessoa; é ali que está a ligação com o chapéu
  pessoas: {
    // Clarice também mente, por outro motivo: quem pega a primeira mentira ainda não pegou o Coronel
    clarice: { papel: 'sobrinha', diz: '@clarice No meu quarto. Deitei às onze em ponto e dormi feito pedra.', nota: 'Gaspar repara: ela respondeu depressa demais.',
      pergunta: 'Clarice disse que estava dormindo. O que mostra se é verdade?', dica: 'O aparelho do escritório anota toda ligação, sabia?',
      certas: { telefone: { l: ['> Alguém falou no telefone do escritório das 23h12 às 23h44. Era a senhora?', '@clarice Tá bom! Era eu. Liguei para um agiota. Satisfeito?', 'Ela mentiu, Gaspar! Mas quem tá no telefone não corre no jardim.'], limpa: ['clarice'] } } },
    otavio: { papel: 'médico', diz: '@otavio Na sala de jantar, jogando buraco com a Sra. Sales. E eu estava ganhando.', nota: 'Gaspar repara: o paletó dele cheira a remédio.',
      pergunta: 'Otávio disse que estava jogando buraco. O que mostra se é verdade?', dica: 'Quem joga buraco anota os pontos, né?',
      certas: { cartas: { l: ['> O placar tem os dois nomes, das 23h às 23h40. É verdade.', 'Então não era ele. Nem a Marina!'], limpa: ['otavio', 'marina'] } } },
    marina: { papel: 'escritora', diz: '@marina Jogando buraco com o doutor. Foi da janela ao lado da mesa que eu vi aquela figura correr.', nota: 'Gaspar repara: ela presta atenção em tudo o que os outros dizem.',
      pergunta: 'Marina disse que estava jogando buraco. O que mostra se é verdade?', dica: 'Quem joga buraco anota os pontos, né?',
      certas: { cartas: { l: ['> O placar tem os dois nomes, das 23h às 23h40. É verdade.', 'Então não era ela. Nem o doutor!'], limpa: ['otavio', 'marina'] } } },
    vicente: { papel: 'mordomo', diz: '@vicente Na copa, senhor. E com este joelho eu não corro nem de chuva.', nota: 'Gaspar repara: ele cheira a café e poupa uma das pernas.',
      pergunta: 'Vicente disse que não consegue correr. O que mostra se é verdade?', dica: 'Ele manca mesmo. Deve ter alguma coisa de médico por aí.',
      certas: { joelho: { l: ['> A joelheira e a receita do Dr. Otávio. É verdade.', 'E quem a Marina viu ia correndo. Não era ele.'], limpa: ['vicente'] } } },
    rafael: { papel: 'advogado', diz: '@rafael No meu quarto, detetive. Não pisei fora desta casa a noite inteira.', nota: 'Gaspar repara: um perfume forte de madeira chega antes dele.',
      pergunta: 'Rafael disse que não saiu de casa. O que mostra se é verdade?', dica: 'O Coronel pisou no barro e usou o chapéu da casa. Lê de novo essas duas coisas.',
      pergunta2: 'Rafael deu uma desculpa. O que mais liga ele ao Coronel?',
      precisa: ['sapatos', 'chapeu'], certas: {
        sapatos: { dica: 'Quem correu no jardim voltou com o pé sujo, né?', l: ['> Alguém correu no barro com estes sapatos. São do senhor?', '@rafael Sapato social, detetive? O mordomo também usa. O doutor também.'],
          fim: ['> E estes sapatos, com barro do jardim? Calce, por favor.', '@rafael Isso é ridículo.', '> Serviram.'] },
        chapeu: { dica: 'O Coronel deixou um cheiro no chapéu. Cheirou alguma coisa parecida por aqui?', l: ['> O chapéu do Coronel cheira a colônia de madeira. Como o senhor.', '@rafael Muita gente usa colônia. Isso não quer dizer que eu saí na chuva.'],
          fim: ['> E este chapéu, molhado de chuva? Cheira a colônia de madeira por dentro. Como o senhor.', '@rafael Qualquer um pode ter usado esse chapéu.', '> Com o seu perfume e com os seus sapatos?'] } },
      quase: { barro: ['O barro diz que veio alguém de fora. Mas não diz que foi ele.'], capa: ['A capa tá molhada, mas ela é da casa. Qualquer um pega.'], contrato: ['Isso pode ser motivo. Mas não prova que ele vestiu a capa.'] } },
  },
  falta: 'Ih, ele tem resposta para tudo. Falta mais uma prova, Gaspar.',
  jaMostrou: 'Essa você já mostrou, e ele escapou.',
  acredito: 'Anotado. Quem mais?',
  sobrou: 'Gaspar... só sobrou um.',
  faltaComo: ['Foi ele! Mas pera. Como é que ele fez aquilo tudo sem ser fantasma?', '> Boa pergunta. Conta de novo, e eu te mostro.'],
  eraAssim: ['Então foi assim que o Rafael fez!', '> De capa, chapéu e barro nos pés. Agora, como ele passou por aquela estante, e o que tinha naquela taça, ainda falta descobrir.'],
  eraEsse: ['Então o Coronel era o Rafael!', '> De capa, chapéu e barro nos pés. Agora, como ele passou por aquela estante, e o que tinha naquela taça, ainda falta descobrir.'],
  fim: 'Mas fantasma, a gente já sabe que não era. Né, Gaspar?',
  fimNota: 'Fim da cena de teste. No jogo inteiro, você acha essas pistas andando pela casa e prova tudo na frente de todo mundo.',
  // pista mostrada na hora errada
  erradas: {
    taca: ['A taça tava lá, sim. Mas ela não conta nada sobre isso.'], contrato: ['Contrato não espanta fantasma, Gaspar. Eu já tentei com boleto.'],
    telefone: ['Isso fala de quem estava no telefone. Não é o caso.'], cartas: ['Isso fala de quem estava jogando buraco. Não é o caso.'], joelho: ['Joelheira? Essa pessoa anda muito bem.'],
    sapatos: ['Olha o tamanho desse sapato, Gaspar. Não é desse pé, não.'],
  },
  erradasQuem: { chapeu: ['Cheirei de longe. Essa pessoa não usa essa colônia, não.'], capa: ['A capa é da casa. Qualquer um pega.'], barro: ['O barro diz que veio alguém de fora. Mas não diz quem.'], contrato: ['Isso é papel de negócio. Não diz onde ninguém estava.'] },
};
