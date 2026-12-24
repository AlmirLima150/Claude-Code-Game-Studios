// PROTOTYPE - NOT FOR PRODUCTION
// A acusação: Gaspar reúne todos, conta o que descobriu, e Rafael contesta cinco vezes.
// Linhas: '> ' = Gaspar · '@pessoa ' troca quem fala (vale até a próxima troca) · '*pose* ' = gesto narrado, '*pose*: ' = fala com a pose
//         { olha: 'nome do objeto' } = a câmera vai até o objeto · { apaga: true } = a luz some.
// Cada rodada: certas (derrubam Rafael), quase (não contam como erro), erradas (resposta própria),
//              dica (Tonico ajuda) e socorro (uma testemunha salva a acusação).
window.CASE.acusacao = {
  acusado: 'rafael',
  lugares: { rafael: [2.1, 4.0], clarice: [2.6, 6.9], otavio: [5.5, 7.0], marina: [6.5, 4.4], vicente: [6.4, 2.6], tonico: [7.3, 5.8] },
  detetive: { x: 4.1, z: 6.0, yaw: 0.9 },
  detetivePerto: { x: 2.75, z: 5.3 }, // Gaspar avança enquanto Rafael recua
  recuo: [1.15, 3.15],  // perto da estante, onde ele termina encurralado
  avanco: [2.95, 4.75], // cara a cara com Gaspar, quando a sala duvida

  abertura: [
    { olha: 'O corpo de Augusto' },
    '> Reuni todos aqui porque o Coronel de Capa não existe. Quem matou o Sr. Augusto está nesta sala.',
    '@clarice *recua* Clarice aperta as mãos e olha para um rosto de cada vez.',
  ],
  // quando Gaspar aponta a pessoa errada
  engano: {
    clarice: ['@clarice *recua* Eu? Gaspar, era o meu tio.', '@tonico A sala inteira olhou torto pra gente.'],
    otavio: ['@otavio *nervoso* Trinta anos cuidando desta família, detetive. Pense outra vez.', '@tonico A sala inteira olhou torto pra gente.'],
    marina: ['@marina *inclina* Que reviravolta. Fraca, mas que reviravolta.', '@tonico A sala inteira olhou torto pra gente.'],
    vicente: ['@vicente *recua* O mordomo, senhor? Francamente.', '@tonico A sala inteira olhou torto pra gente.'],
  },
  avisoErro: '@tonico Ele viu que você errou, Gaspar. Agora duvido que confesse. Mais um e vão dizer que é armação.',
  // um momento para cada bloco da solução
  blocos: {
    quem: { olha: 'rafael', falas: ['> Rafael Torres matou Augusto por causa de uma carta. A carta que ia entregar a fraude à polícia.', '@rafael *calmo* Rafael não se mexe. Só ajeita o punho da camisa.', '@clarice Você apertou a minha mão no jantar.'] },
    como: { olha: 'Decantador de cristal', falas: ['> O veneno foi posto no decantador de conhaque, enquanto a bandeja esperava sozinha na copa.', '@vicente *nervoso* Vicente leva a mão à boca.', 'Fui eu que servi, senhor. Com estas mãos.'] },
    quarto: { olha: 'Estante de livros antigos', falas: ['> Depois da morte, o assassino entrou pela passagem atrás daquela estante. E parou o relógio em 23h20, a hora da lenda.', '@marina *inclina* Marina se vira para a estante aberta.', 'Então era assim. Eu procurei essa saída por três capítulos.'] },
    fantasma: { olha: 'rafael', falas: ['> O Coronel de Capa que a Sra. Sales viu às 23h15 era o senhor, Dr. Torres. Com a capa e o chapéu do cabideiro.', '@otavio Trinta anos de medicina, detetive, e quase assinei um laudo por susto.'] },
  },
  virada: [
    '@rafael *calmo* Rafael bate palmas. Devagar. Três vezes.',
    'Bela história. A Sra. Sales devia comprar os direitos.',
    '*inclina*: Mas eu sou advogado, detetive. E isto não é um tribunal, é uma sala cheia de gente com medo.',
    'Vamos por partes. E o senhor me mostra uma prova para cada uma.',
  ],

  rodadas: [
    { id: 'motivo', titulo: 'O motivo',
      fala: ['@rafael Eu vim comprar esta casa. Augusto vivo assinava de manhã. Augusto morto me dá um inventário de dois anos.', '*calmo* Ele abre as mãos para a sala.', 'Digam vocês: por que eu mataria o homem que ia me vender a pousada?'],
      certas: {
        mataborrao: ['> Porque ele não ia vender. Está no mata-borrão da mesa dele, ao contrário: "As escrituras do Dr. Torres são falsas. Amanhã cedo levo tudo à polícia."', '@rafael *recua* O sorriso continua no lugar. Os olhos, não.', '@clarice Falsas? Você ia roubar a nossa casa.'],
        carta_queimada: ['> Porque ele ia à polícia. Esta carta sobrou da lareira do seu quarto. A letra é de Augusto: "As escrituras são falsas."', '@rafael *recua* O sorriso continua no lugar. Os olhos, não.', '@clarice Você queimou a carta do meu tio?'],
        dep_vicente3: ['> No jantar, ele bateu na mesa e disse: "Amanhã cedo, o senhor e eu vamos juntos ao cartório."', '@vicente *inclina*: Disse, senhor. Eu servia o vinho.', 'O patrão tinha descoberto alguma coisa nos papéis.', '@rafael *recua* O sorriso continua no lugar. Os olhos, não.'],
      },
      quase: {
        contrato: ['> Augusto escreveu na margem: "Escrituras?? Conferir com o cartório."', '@rafael Um ponto de interrogação. Dois, até. Dúvida não é acusação.', '*calmo* Mas ele olhou para o contrato por tempo demais.'],
        toalha: ['> O senhor e ele brigaram no jantar. A taça tombou entre os dois.', '@rafael Uma taça de vinho. O senhor sabe o que foi dito, ou só o que foi derramado?'],
        dep_rafael2: ['> O senhor já me negou a fraude antes de eu usar essa palavra em voz alta.', '@rafael O senhor leu alguma coisa para me perguntar isso. Então mostre o que leu.'],
      },
      erradas: {
        testamento: ['> O testamento...', '@rafael ...deixa tudo para Clarice. Obrigado, detetive. O senhor acaba de dar um motivo a ela.', '@clarice *recua*: Gaspar?'],
        promissoria: ['> A nota promissória...', '@rafael Essa dívida é do Dr. Otávio. Quer trocar de culpado? Eu espero.', '@otavio *nervoso*: Isso já foi explicado!'],
        cobrancas: ['> As cartas de cobrança...', '@rafael ...estão no quarto da herdeira. Que curioso o senhor me acusar.', '@clarice *vira* Clarice olha para o chão.'],
      },
      iscas: ['testamento', 'promissoria', 'cobrancas', 'dep_clarice3', 'enredo', 'lenda'],
      dica: 'Motivo, Gaspar! O que o Sr. Augusto ESCREVEU sobre ele? Papel. Procura papel!',
      socorro: ['@vicente *inclina*: Com licença, senhor. Eu servia o vinho.', 'O patrão disse ao Sr. Torres: "Amanhã cedo, o senhor e eu vamos juntos ao cartório." E o Sr. Torres sorriu.', 'Ninguém sorri assim para uma boa notícia.', '@rafael *recua*: O mordomo ouve demais.'] },

    { id: 'veneno', titulo: 'O veneno',
      fala: ['@rafael Muito bem, um desentendimento sobre papéis. Isso eu resolvo com papéis.', 'O conhaque passou pela copa, pelo mordomo, pela biblioteca. Por mim, não.', '*inclina*: Eu nem cheguei perto daquela bandeja.'],
      certas: {
        pedidos: ['> Chegou às 22h35. Está no caderno da copa, na letra de Vicente: "Sr. Torres pediu gelo." A bandeja estava lá, sozinha, até 22h45.', '@vicente Eu anoto até o gelo, senhor.', '@rafael *nervoso* Rafael procura uma resposta no bolso do paletó.'],
        dep_clarice4: ['> Clarice foi buscar água às 22h38. E o senhor estava lá, mexendo na bandeja.', '@clarice *inclina*: Você disse que procurava o gelo. O gelo fica do outro lado da copa.', '@rafael *nervoso* Rafael procura uma resposta no bolso do paletó.'],
      },
      quase: {
        bandeja: ['> A bandeja ficou na copa das 22h30 às 22h45, sem ninguém por perto.', '@rafael Sem ninguém por perto. O senhor mesmo disse.', '*calmo*: Ponha alguém ao lado dela, detetive. Um nome.'],
        frasco: ['> O frasco vazio estava na samambaia da copa.', '@rafael Um frasco sem rótulo, num vaso que não é meu.', '*calmo*: E quem estava na copa? Isso o frasco conta?'],
        livro: ['> O senhor marcou o capítulo do veneno com o seu cartão.', '@rafael Ler não é crime. Senão a Sra. Sales pegava prisão perpétua.', '@marina *vira*: Eu só escrevo, Dr. Torres. Quem marcou a página foi o senhor.'],
        dep_marina3: ['> O senhor pegou emprestado um livro sobre veneno.', '@rafael E devolvi. Falta me pôr perto do copo.'],
      },
      erradas: {
        sedativo: ['> O sedativo do Dr. Otávio...', '@rafael Dose leve, prescrita, anotada. O senhor quer acusar o médico agora?', '@otavio *recua*: Eu medi aquela dose, Gaspar.'],
        dep_vicente: ['> Vicente levou o decantador...', '@rafael Exato. Vicente. Obrigado.', '@vicente *nervoso*: Senhor... eu jamais...'],
        taca: ['> A taça tem um cheiro amargo...', '@rafael Então sabemos que ele bebeu. Quem serviu?', '@vicente *nervoso* Vicente fecha os olhos.'],
      },
      iscas: ['sedativo', 'taca', 'dep_vicente', 'garrafas', 'dep_otavio', 'telefone'],
      dica: 'A bandeja ficou sozinha na copa. Alguém ANOTOU quem passou lá. Ou viu!',
      socorro: ['@clarice *inclina* Clarice dá um passo à frente.', 'Eu vi. Fui buscar água, e você estava com a mão na bandeja.', 'Achei que era só falta de educação.', '@rafael *nervoso* Rafael procura uma resposta no bolso do paletó.'] },

    { id: 'alibi', titulo: 'O álibi',
      fala: ['@rafael *calmo* Rafael olha para a janela. A chuva bate no vidro.', 'Eu pedi gelo. Subi às 22h50. E não saí mais.', 'Enquanto choveu nesta serra, eu não pus um pé fora desta casa.'],
      certas: {
        sapatos: ['> Os seus sapatos saíram sem o senhor? Estão secando no aquecedor do seu quarto, com barro vermelho. Ainda úmido.', '@tonico O mesmo barro do tapete. Do lado da estante!', '@rafael *recua* Rafael esconde um pé atrás do outro. É sem querer, e todo mundo vê.'],
        dep_rafael3: ['> O senhor me disse que pisou no canteiro à tarde. A chuva só começou às nove. À tarde não havia barro.', '@vicente O canteiro estava seco, senhor. Eu ia regar.', '@rafael *recua* Rafael esconde um pé atrás do outro. É sem querer, e todo mundo vê.'],
      },
      quase: {
        dep_marina: ['> Às 23h15 a Sra. Sales viu alguém alto, de ombros quadrados, cruzando o jardim.', '@rafael Uma capa, no escuro, através de um vidro molhado. Ela viu um rosto?', '@marina Não. Só a pressa.', '@rafael Traga alguma coisa que esteve lá fora, detetive.'],
        barro: ['> Há barro vermelho neste tapete, ao lado da estante.', '@rafael Barro no tapete. E o meu nome está escrito nele?', '*calmo* Ele olha para o tapete, e não para os próprios pés.'],
        portajardim: ['> A porta do jardim estava encostada, com pegadas de barro.', '@rafael Pegadas borradas. De quem?'],
        escada_adega: ['> Há barro vermelho nos degraus da adega.', '@rafael Então alguém pisou lá. Alguém.'],
        passagem: ['> Há barro vermelho na escada atrás desta estante.', '@rafael Então alguém pisou lá. Alguém.'],
      },
      erradas: {
        cartas: ['> O placar do buraco...', '@rafael ...prova onde estavam Otávio e Marina. Eu não jogo cartas.', '@otavio Ele tem razão, Gaspar. Isso é o nosso álibi, não o dele.'],
        telefone: ['> O registro do telefone...', '@rafael É a ligação da Clarice. O senhor está cansado, detetive?', '@clarice *vira* Clarice suspira.'],
        relogio: ['> O relógio parado em 23h20...', '@rafael Às 23h20 eu dormia. O relógio diz a hora, não diz quem.', '@marina *recua* Marina anota alguma coisa, e risca.'],
      },
      iscas: ['cartas', 'telefone', 'relogio', 'janela', 'chaveadega', 'janelajardim'],
      dica: 'Ele jura que não pisou lá fora. PISOU, Gaspar. Pisou! Olha pra baixo!',
      socorro: ['@marina *inclina*: Eu vivo de descrever pessoas, Dr. Torres.', 'Altura, ombro, o jeito de olhar para trás antes da porta. Eu descrevi o senhor sem saber.', '@tonico E tem barro na barra da calça dele! Vermelho! Olha ali!', '@rafael *recua* Rafael olha para baixo antes de conseguir se controlar.'] },

    { id: 'capa', titulo: 'A capa',
      fala: ['@rafael *nervoso* A voz dele sobe meio tom.', 'Está bem. Saí. Fui fumar, tomei chuva. Desde quando isso é assassinato?', 'A capa fica no cabideiro, qualquer um veste. Prove que era eu debaixo daquele chapéu.'],
      certas: {
        chapeu: ['> O chapéu ficou úmido por dentro, e guardou o cheiro. Colônia amadeirada, forte e cara. Dr. Otávio, o senhor está ao lado dele.', '@otavio *inclina* O médico se aproxima do paletó de Rafael e respira fundo.', 'É a mesma. Santo Deus, é a mesma.', '@rafael *recua* Rafael leva a mão ao pescoço.'],
        colonia: ['> "Ébano, amadeirada intensa." Está no seu quarto. E está dentro do chapéu do Coronel.', '@marina Fantasma perfumado. Isso eu nunca teria coragem de escrever.', '@rafael *recua* Rafael leva a mão ao pescoço.'],
      },
      quase: {
        capa: ['> A capa estava encharcada, pingando no vestíbulo.', '@rafael A capa da casa. De todos. Já disse.', '*nervoso*: Só não diga que ela tem o meu nome na gola.'],
        capa2: ['> Depois do apagão, a capa voltou a pingar. O fantasma saiu duas vezes.', '@rafael Então procure quem saiu duas vezes.', '*nervoso* Ele abotoa o paletó.'],
        dep_marina: ['> Alta, ombros quadrados. A Sra. Sales descreveu bem.', '@rafael Descreveu metade dos homens do estado.'],
      },
      erradas: {
        lenda: ['> A lenda diz que a capa do Coronel...', '@rafael A lenda! O senhor começou dizendo que fantasma não existe.', '@tonico *nervoso*: Não existe, né? Gaspar? Né?'],
        joelho: ['> Vicente não consegue...', '@rafael Isso livra o mordomo. Não me veste.', '@vicente *vira* Vicente disfarça o joelho.'],
        garrafas: ['> Vicente também saía pelo jardim...', '@rafael Ora! Então o mordomo passeia à noite, e o acusado sou eu?', '@vicente *nervoso*: Senhor, eu já expliquei...'],
      },
      iscas: ['lenda', 'garrafas', 'joelho', 'dep_vicente2', 'janelajardim', 'dep_otavio2'],
      dica: 'Quem veste chapéu deixa um pouco de si dentro dele. Usa o nariz, Gaspar!',
      socorro: ['@otavio *inclina* O Dr. Otávio franze o nariz.', 'Com licença. Eu entrei no vestíbulo atrás do senhor. Esse perfume estava no cabideiro inteiro.', 'Capa, chapéu, tudo.', '@rafael *recua* Rafael leva a mão ao pescoço.'] },

    { id: 'passagem', titulo: 'A passagem',
      fala: ['@rafael *nervoso* Ele já está quase encostado na estante.', 'Eu cheguei há dois dias! Nem o mordomo sabia dessa escada.', 'Como é que um estranho ia saber que existe um caminho dentro da parede?'],
      certas: {
        plantas: ['> Porque o senhor trouxe o mapa. As plantas de 1890, na sua pasta de couro. A linha a lápis vai da adega até aqui.', '@clarice *inclina*: Era isso que você media nas paredes.', '@rafael *vira* Rafael olha para a escada. Só por um segundo. Foi o segundo errado.'],
      },
      quase: {
        passagem: ['> A escada está aí, aberta, atrás do senhor.', '@rafael Foi o senhor que abriu! Hoje! Eu perguntei como EU saberia dela.'],
        vela: ['> A vela mostrou o vento atrás dos livros.', '@rafael Mostrou ao senhor. Eu perguntei como EU saberia dela.'],
        escada_adega: ['> A escada sobe da adega até esta parede.', '@rafael E quem me contou? O barril?', '*nervoso* O riso dele sai curto demais.'],
      },
      erradas: {
        chaveadega: ['> A chave da adega...', '@rafael ...fica com Vicente. Sempre ficou.', '@vicente *nervoso*: A porta estava no trinco, senhor. A culpa foi minha.'],
        enredo: ['> O caderno de Marina fala de um quarto trancado...', '@marina *recua*: E diz com todas as letras que eu não sabia a saída!', '@rafael Está vendo? O senhor acusa um por noite.'],
        porta: ['> A porta estava trancada por dentro...', '@rafael Eu sei. O senhor já resolveu essa parte. Fale de mim.'],
      },
      iscas: ['enredo', 'chaveadega', 'porta', 'janela', 'dep_marina2', 'lenda'],
      dica: 'Ninguém contou pra ele. Ele trouxe o caminho DESENHADO, Gaspar. Na bagagem!',
      socorro: ['@vicente *inclina*: Na primeira noite, senhor, o Sr. Torres me perguntou se a adega dava para dentro da casa.', 'Achei curioso, para um advogado.', '@clarice E eu vi você batendo nas paredes. Com um papel velho na mão.', '@rafael *vira* Rafael olha para a escada. Só por um segundo.'] },
  ],

  // prova que não tem nada a ver com a pergunta
  nada: [
    ['@rafael *calmo* Rafael inclina a cabeça.', 'E isso responde a minha pergunta como?', '@clarice *vira* Clarice olha para você, e depois para ele.'],
    ['@rafael Interessante. Para outro caso.', '@otavio *recua* O médico tosse. Alguém se mexe na cadeira.'],
    ['@rafael *inclina*: O senhor está folheando, detetive. Eu ouço as páginas.', '@marina *vira* Marina para de anotar.'],
  ],
  semProva: ['*calmo* Você folheia o caderno. A prova para isto não está ali.', '@rafael Silêncio. É a sua melhor resposta até agora.'],

  // com tudo respondido: a última cartada
  queda: [
    '@rafael *nervoso* Rafael abre a boca. Não sai nada.',
    { olha: 'O corpo de Augusto' },
    '> Augusto confiou no senhor. Serviu conhaque, trancou a porta e bebeu sozinho. O senhor nem precisou olhar.',
    '@rafael *inclina*: Eram só papéis! Papéis! Ele ia acabar com a minha vida por causa de uma ruína cheia de goteiras...',
    '@clarice Era a nossa casa.',
    { apaga: true },
    '@tonico *inclina* A vela volta. Rafael correu para a escada. E Tonico está plantado na frente dela, tremendo inteiro.',
    'Não. Por aqui não. Fantasma nenhum passa por mim hoje.',
    '@rafael *recua* Rafael para. Não tem mais para onde recuar.',
    '@tonico Então... não era fantasma? Quer dizer... eu sabia. Eu sempre soube.',
  ],
  fuga: { rafael: [1.65, 2.75], tonico: [0.55, 3.05] },
  // O peso dos erros: o final muda conforme quantas vezes uma testemunha teve de falar por Gaspar.
  avisoAjuda: '@tonico Salvaram a gente, Gaspar. Mas ele viu que você hesitou.',
  avisoContestado: '@tonico Isso tá mais com cara de vaquinha que de acusação. Vão dizer que a casa toda armou pra ele.',
  finais: {
    confessa: { epilogo: 'Rafael confessou diante de todos, e a carta queimada só confirmou.', outro: 'Você chegou ao melhor final.' },
    calado: {
      queda: [
        '@rafael *nervoso* Rafael abre a boca. Não sai nada.',
        { olha: 'O corpo de Augusto' },
        '> Augusto confiou no senhor. Serviu conhaque, trancou a porta e bebeu sozinho. O senhor nem precisou olhar.',
        '@rafael *calmo* Rafael fecha a boca e ajeita o paletó. Daqui em diante, só falo com um advogado.',
        '@clarice Nem isso o senhor vai dizer?',
        { apaga: true },
        '@tonico *inclina* A vela volta. Rafael correu para a escada. E Tonico está plantado na frente dela, tremendo inteiro.',
        'Não. Por aqui não. Fantasma nenhum passa por mim hoje.',
        '@rafael *recua* Rafael para. Não tem mais para onde recuar.',
        '@tonico Então... não era fantasma? Quer dizer... eu sabia. Eu sempre soube.',
      ],
      linha: 'As brumas baixaram. Rafael Torres foi levado sem dizer uma palavra.',
      epilogo: 'Sem confissão, o processo vai se arrastar por anos, e ele aposta nisso.',
      outro: 'Há um final em que ele confessa.',
    },
    contestado: {
      queda: [
        '@rafael *nervoso* Rafael abre a boca. Não sai nada.',
        { olha: 'O corpo de Augusto' },
        '> Augusto confiou no senhor. Serviu conhaque, trancou a porta e bebeu sozinho. O senhor nem precisou olhar.',
        '@rafael *calmo* Rafael fecha a boca e ajeita o paletó. Daqui em diante, só falo com um advogado.',
        '@clarice Nem isso o senhor vai dizer?',
        { apaga: true },
        '@tonico *inclina* A vela volta. Rafael correu para a escada. E Tonico está plantado na frente dela, tremendo inteiro.',
        'Não. Por aqui não. Fantasma nenhum passa por mim hoje.',
        '@rafael *recua* Rafael para. Não tem mais para onde recuar.',
        '@tonico Então... não era fantasma? Quer dizer... eu sabia. Eu sempre soube.',
      ],
      linha: 'As brumas não baixaram de todo. Rafael Torres foi preso, e jura que armaram contra ele.',
      epilogo: 'Os jornais falam em complô de hóspedes e empregados.',
      outro: 'Há um final em que ele confessa.',
    },
  },
  custo: {
    vicente: 'Vicente, que falou pelo detetive, é acusado de inventar o que ouviu e perde o emprego.',
    clarice: 'Clarice, que falou pelo detetive, vai parar nas manchetes como suspeita da morte do próprio tio.',
    marina: 'Marina, que falou pelo detetive, tem os cadernos apreendidos como prova de que inventa histórias.',
    otavio: 'O Dr. Otávio, que falou pelo detetive, vê o próprio laudo posto em dúvida.',
  },
  resumo: {
    todas: 'Rafael contestou cinco vezes e você derrubou todas de primeira.',
    varias: 'Rafael contestou cinco vezes. Você derrubou {n} de primeira, sem erro, dica nem prova pela metade.',
    nenhuma: 'Rafael contestou cinco vezes. Foi por pouco, mas a sala inteira ajudou.',
  },
};
