// PROTOTYPE - NOT FOR PRODUCTION
// As conversas (ver conversa.js). Cada fala é uma linha:
//   'texto'            quem está sendo ouvido fala
//   '> texto'          Gaspar fala
//   '*pose* texto'     gesto; pose = calmo, recua, inclina, nervoso ou vira
// falas[idDoDepoimento] = { p: pergunta de Gaspar, l: linhas } troca as linhas cruas do caso.
// papo = perguntas que não viram ficha; "depois" exige um id do caderno.
// liga[idDaLigacao] = o que se diz quando a pista na mão explica o que a pessoa contou.
// mostra[idDaPista] = reação ao ver aquela pista. nada = reação às outras.
window.CASE.conversas = {
  rafael: {
    voz: 118,
    oi: ['*calmo* Rafael olha o relógio de pulso antes de olhar para você.', 'Detetive. Espero que seja rápido. Eu cobro por hora.'],
    volta: ['De novo? Muito bem. Pergunte.'],
    tchau: 'Se precisar de mim, detetive, mande por escrito.',
    papo: [
      { id: 'r_augusto', p: 'Como era a sua relação com Augusto?', l: ['Profissional. Ele tinha uma casa caindo aos pedaços e eu tinha um comprador.', '> E ele queria vender?', '*nervoso* Rafael alisa a gravata.', 'Queria. As pessoas mudam de humor à noite. De manhã, assinam.'] },
      { id: 'r_fantasma', p: 'Acredita no Coronel de Capa?', l: ['Acredito em contratos.', 'Mas é uma lenda útil. Uma casa mal-assombrada vale trinta por cento menos.'] },
      { id: 'r_quarto', depois: 'dep_rafael', p: 'Alguém viu o senhor no quarto?', l: ['Eu estava sozinho. É o que se espera de um homem no próprio quarto.', '*recua* Ele dá meio passo para trás.', 'Isso não é um crime, é?'] },
      { id: 'r_gelo', depois: 'pedidos', p: 'O senhor pediu gelo às 22h35. Para quê?', l: ['Para um uísque. Trouxe a garrafa na mala.', '> E foi buscar na copa em pessoa?', '*nervoso* Um segundo de silêncio.', 'O mordomo é lento. O senhor já reparou no joelho dele.'] },
      { id: 'r_escuro', depois: 'dep_rafael4', p: 'O que fazia no corredor depois do apagão?', l: ['Procurava uma vela, como todo mundo.', '*vira* Ele olha para a porta do próprio quarto, e logo desvia o olhar.'] },
    ],
    falas: {
      dep_rafael: { p: 'Onde o senhor estava esta noite?', l: ['Vim comprar uma pousada, não um fantasma. Isso entra como passivo?', '> Onde, Dr. Torres?', 'Subi para o quarto às 22h50 e não saí mais. Ouvi a tempestade, só isso.', '*calmo* Ele responde rápido, como quem já tinha a frase pronta.'] },
      dep_rafael2: { p: 'Augusto escreveu que as escrituras são falsas.', l: ['*recua* O sorriso some por um instante.', 'Fraude? O Sr. Brandão era um homem idoso e confuso.', 'Ele só precisava de tempo. Meu cliente tem paciência. E orçamento.'] },
      dep_rafael3: { p: 'Há barro vermelho nos seus sapatos.', l: ['Barro? Pisei no canteiro quando cheguei, à tarde.', '> A chuva só começou às nove.', '*nervoso* Ele olha para os próprios pés.', 'Então o canteiro já estava molhado. Uma pousada destas devia ter calçada.'] },
      dep_rafael4: { p: 'O que o senhor queimou na lareira?', l: ['Senti frio quando a luz caiu, detetive. Acendi a lareira com o que tinha à mão.', '> Com o quê?', '*vira* Ele vira o rosto.', 'Papel velho. Não li.'] },
    },
    mostra: {
      chapeu: ['*recua* Ele não chega perto do chapéu.', 'Não é meu. Eu não uso chapéu.', '> Eu não perguntei se era seu.'],
      capa: ['Uma capa molhada numa noite de chuva. Brilhante, detetive.', '> Disseram que ninguém saiu.', 'Então pergunte a quem disse.'],
      colonia: ['Ébano. Tem bom gosto quem reconhece.', '*nervoso* Ele fecha um botão do paletó que já estava fechado.', 'Muita gente usa.'],
      plantas: ['Documentação do imóvel. Faz parte do meu trabalho.', '> E a linha a lápis?', '*nervoso* A mão dele procura o bolso.', 'Encanamento. Imagino.'],
      frasco: ['Nunca vi isso.', '*recua* Ele respondeu antes de você terminar de mostrar.'],
      contrato: ['Falta só a assinatura. Uma pena.', 'Agora vou ter de falar com a herdeira.'],
      livro: ['Leitura de viagem. A autora escreve bem, até.', '> O senhor marcou o capítulo do veneno.', '*recua* Ele abre as mãos.', 'Marquei onde parei. Só isso.'],
      passagem: ['*recua* Rafael fica muito quieto.', 'Uma escada atrás da estante. Que coisa pitoresca.', '> O senhor não parece surpreso.'],
      relogio: ['Parado na hora da lenda. Os empregados vão adorar.', '> Ou alguém quis que adorassem.'],
    },
    nada: [['E o que eu tenho com isso?'], ['*calmo* Ele mal olha.', 'Não me diz nada, detetive.'], ['O senhor está pescando. Tente outro lago.']],
  },
  clarice: {
    voz: 205,
    oi: ['*calmo* Clarice está de braços cruzados, longe da escrivaninha.', 'Você é o detetive. Ótimo. Pode começar pelo advogado.'],
    volta: ['Achou alguma coisa? Ou veio olhar para mim de novo?'],
    tchau: 'Feche a porta quando sair. Esta casa range.',
    papo: [
      { id: 'c_augusto', p: 'Você gostava do seu tio?', l: ['*vira* Ela olha para o retrato na parede.', 'Ele me ensinou a jogar xadrez. E depois passou dez anos sem me deixar ganhar.', 'Gostava. Dá para gostar de alguém e querer esganar no mesmo jantar.', '*nervoso* Ela percebe o que disse.', 'É jeito de falar.'] },
      { id: 'c_rafael', p: 'O que acha do Dr. Torres?', l: ['Sorri demais. Meu tio dizia que advogado que sorri já cobrou.', 'Ele andava pela casa como se fosse dele. Batia nas paredes, media coisas.'] },
      { id: 'c_fantasma', p: 'E o Coronel de Capa?', l: ['É meu tataravô, sabia? Se for ele, ao menos é de família.', 'Quando eu era criança, a gente ouvia passos atrás dos livros. Meu tio dizia que eram ratos.'] },
      { id: 'c_heranca', depois: 'testamento', p: 'Você herda tudo.', l: ['Herdo goteiras, dois processos e um mordomo.', '*inclina* Ela se aproxima.', 'Quer saber quem queria mesmo esta casa? Não era eu.'] },
    ],
    falas: {
      dep_clarice: { p: 'Soube que você discutiu com Augusto.', l: ['Discuti com ele, sim. Nesta família a gente discute. É tradição, não crime.', '> E depois?', 'Fui deitar cedo, lá pelas onze.', '*vira* Ela diz isso olhando para o telefone.'] },
      dep_clarice2: { p: 'O telefone foi usado das 23h12 às 23h44.', l: ['*nervoso* Ela morde o lábio.', 'Tá bom. Eu estava aqui, no telefone, das onze e pouco até quase meia-noite.', 'Daqui eu ouvia o Vicente assobiando na copa o tempo todo. Insuportável.'] },
      dep_clarice4: { p: 'O caderno diz que você e Rafael passaram pela copa.', l: ['*inclina* Ela fecha a porta com o pé.', 'Eu fui buscar água às 22h38. E o Rafael estava lá, com a mão na bandeja.', '> Fazendo o quê?', 'Disse que procurava o gelo. O gelo fica do outro lado.', '*nervoso* Só agora ela entende o que viu.'] },
      dep_clarice3: { p: 'Para quem você ligou, Clarice?', l: ['*recua* Ela descruza os braços.', 'Um agiota. Satisfeito, detetive? Liguei para pedir mais prazo.', 'Matar meu tio não paga dívida nenhuma antes de um inventário de dois anos.'] },
    },
    mostra: {
      testamento: ['Eu sei o que está escrito. Ele me contou no Natal passado, para me obrigar a ser educada.'],
      contrato: ['Ele nunca ia assinar isso. Meu tio desconfiava até do carteiro.'],
      mataborrao: ['*inclina* Ela lê duas vezes.', 'Falsas... Ele sabia. Ele sabia e não me contou.', '*nervoso* Os olhos dela ficam molhados. Ela disfarça.'],
      pedidos: ['Água, sim. Eu tomo água. E olha quem está na linha de cima.'],
      bandeja: ['Estava na copa quando fui buscar água.', '*vira* Ela para no meio da frase.', 'Pergunte ao Vicente quem mais passou por lá. Ele anota tudo.'],
      passagem: ['*recua* Ela põe a mão na boca.', 'Os passos atrás dos livros. Não eram ratos.'],
      lenda: ['Esse recorte me dava pesadelos. Meu tio mostrava para todo hóspede, no primeiro dia.'],
    },
    nada: [['Isso não é meu. E, se fosse, eu mentiria melhor.'], ['Não sei. Pergunte ao Vicente, ele sabe até quantas colheres temos.'], ['*vira* Ela dá de ombros.', 'Não me diz nada.']],
  },
  otavio: {
    voz: 98,
    oi: ['*calmo* O doutor limpa os óculos devagar, com a mão pouco firme.', 'Detetive. Perdão, hoje perdi um amigo.'],
    volta: ['Diga, detetive. Estou às ordens.'],
    tchau: 'Vá com cuidado. E durma, se puder.',
    papo: [
      { id: 'o_augusto', p: 'Augusto tinha inimigos?', l: ['Tinha opiniões. Dá quase no mesmo.', 'Nas últimas semanas andava inquieto. Pediu o telefone do cartório duas vezes.'] },
      { id: 'o_veneno', depois: 'taca', p: 'O senhor sentiu o amargo no conhaque?', l: ['*inclina* Ele baixa a voz.', 'Senti. E não era do meu sedativo, que não tem gosto.', 'Quem fez isso não entende de dose, detetive. Entende de pressa.'] },
      { id: 'o_marina', p: 'Joga sempre com a Sra. Sales?', l: ['Desde ontem. Ela trapaceia, mas confessa. Acho encantador.', 'Não saiu da mesa. Só foi até a janela, uma vez, e voltou branca.'] },
      { id: 'o_hora', depois: 'dep_otavio', p: 'Tem certeza da hora da morte?', l: ['Trinta anos de profissão, detetive. A temperatura do corpo não acredita em fantasma.', 'Quem parou aquele relógio queria que o senhor pensasse em 23h20.'] },
    ],
    falas: {
      dep_otavio: { p: 'Conte como foi a sua noite.', l: ['Trinta anos cuidando do Augusto. Conheço o coração dele melhor que a família.', 'Dei o sedativo às dez. Das onze até quase meia-noite fiquei aqui, jogando buraco com a Sra. Sales.', '*inclina* Ele se inclina na sua direção.', 'E pelo estado do corpo, ele morreu antes das 23h15. Não às 23h20 daquele relógio.'] },
      dep_otavio2: { p: 'O senhor devia 80 mil reais a ele.', l: ['*nervoso* Os óculos quase caem da mão.', 'Sim, eu devia. E ele ia perdoar a dívida no Natal: me disse isso hoje, no jantar.', 'Pergunte a Vicente. Ele estava servindo.'] },
    },
    mostra: {
      sedativo: ['É meu. Uma dose às dez, como toda noite. Pode medir o frasco.'],
      relogio: ['Bonita encenação. O corpo dizia outra hora.'],
      frasco: ['*inclina* Ele segura o vidro contra a luz.', 'Isto não saiu da minha maleta. Eu rotulo tudo.', 'Mande analisar. Mas aposto que o senhor já sabe onde foi parar o resto.'],
      decantador: ['Então estava aqui, e não na taça. Foi posto antes de servirem.'],
      joelho: ['O joelho do Vicente é um caso perdido. Escada, para ele, é tortura.'],
      cartas: ['Perdi por trezentos pontos. Preferia que não constasse nos autos.'],
      taca: ['Pobre Augusto. Bebeu o suficiente para não sentir o gosto a tempo.'],
    },
    nada: [['Não é da minha área, detetive.'], ['*calmo* Ele ajeita os óculos e balança a cabeça.', 'Nunca vi.'], ['Pergunte à Sra. Sales. Ela repara em tudo.']],
  },
  marina: {
    voz: 182,
    oi: ['*inclina* Marina fecha o caderno assim que você chega.', 'Detetive Nogueira! Diga que posso usar o seu nome no livro.'],
    volta: ['Voltou! Nos meus livros, o detetive sempre volta.'],
    tchau: 'Boa sorte lá fora. E cuidado com o segundo ato, é sempre pior.',
    papo: [
      { id: 'm_quem', p: 'Quem você acha que foi?', l: ['Num romance? O mordomo, para o leitor desconfiar. E depois o mais educado.', '> E na vida real?', '*calmo* Ela pensa um pouco.', 'Na vida real é quem tem mais pressa.'] },
      { id: 'm_veneno', p: 'Você entende de veneno.', l: ['Entendo de biblioteca pública e de farmacêutico paciente.', 'O segredo é o gosto. Precisa de uma bebida forte para esconder. Conhaque, por exemplo.', '*nervoso* Ela para.', 'Ah. Era conhaque, não era?'] },
      { id: 'm_figura', depois: 'dep_marina', p: 'Descreva de novo a figura no jardim.', l: ['Capa comprida, chapéu de aba larga. Andava curvado, por causa da chuva.', 'Mas sabia o caminho. Não hesitou em pedra nenhuma.', '> E a volta?', 'Não vi voltar. Isso me incomoda até agora.'] },
      { id: 'm_medo', depois: 'capa2', p: 'Está com medo?', l: ['*recua* Ela olha para a janela escura.', 'Estou tomando nota. É o que eu faço quando estou com medo.'] },
    ],
    falas: {
      dep_marina: { p: 'Alguém parou aquele relógio de propósito. O que a senhora viu?', l: ['Eu sei descrever um fantasma, detetive. E aquele estava lá fora.', '> Lá fora?', 'Às 23h15, pela janela, vi uma figura de capa e chapéu cruzando o jardim rumo à adega.', '*inclina* Ela desenha os ombros no ar.', 'Alta, ombros quadrados... e com pressa. Fantasma não tem pressa.'] },
      dep_marina2: { p: 'Seu livro novo se passa aqui. Com veneno.', l: ['*recua* Ela abraça o caderno.', 'Sim, vim escrever sobre esta casa.', 'Mas no meu livro eu ainda não sei como o assassino sai do quarto. Se soubesse, já tinha terminado.'] },
      dep_marina3: { p: 'Quem mais leu "O Veneno da Serra"?', l: ['Emprestei esse livro ontem no café a um hóspede de terno que queria "algo para ler".', 'Devolveu hoje à tarde.', '> Leu em um dia?', 'Fiquei lisonjeada. Agora fiquei com frio.'] },
    },
    mostra: {
      capa: ['*recua* Ela dá um passo para trás.', 'Onde o senhor achou isso?', '*vira* Ela olha para a janela, e muda de assunto.', 'Primeiro me explique aquele relógio parado, detetive. Depois eu conto uma coisa.'],
      chapeu: ['A aba era larga assim. Posso cheirar?', '*calmo* Ela fecha os olhos.', 'Madeira. Caro. Já senti isso hoje, no jantar.'],
      lenda: ['Li isso no primeiro dia. É por causa desse recorte que eu vim.', 'E não fui a única que leu com atenção.'],
      passagem: ['*inclina* Os olhos dela brilham.', 'Uma passagem! Claro! Detetive, o senhor acaba de terminar o meu livro.'],
      relogio: ['Um relógio parado na hora do crime. Eu cortaria isso na segunda versão. É óbvio demais.'],
      cartas: ['Ganhei. Trapaceei um pouco, mas ganhei.'],
      sapatos: ['Barro vermelho. Então o meu fantasma calça sapato social.'],
    },
    liga: { l_capa: ['> A senhora viu isto?', '*recua* Ela dá um passo para trás.', 'É o que eu vi. Está pingando.', '> Fica no cabideiro da casa. Qualquer um pode vestir.', '*inclina* Ela solta o ar.', 'Então ele tinha pés. Fantasma de cabideiro. Que alívio horrível.'] },
    nada: [['Interessante. Não sei o que é, mas vou anotar.'], ['*calmo* Ela gira o lápis entre os dedos.', 'Isso não estava no meu enredo.'], ['Pergunte ao doutor. Eu só invento, ele examina.']],
  },
  vicente: {
    voz: 132,
    oi: ['*calmo* Vicente se endireita o quanto as costas deixam.', 'Senhor. Posso oferecer um chá? Perdão. É o hábito.'],
    volta: ['Pois não, senhor.'],
    tchau: 'Com licença, senhor.',
    papo: [
      { id: 'v_augusto', p: 'Trinta anos nesta casa.', l: ['Trinta e um em março, senhor.', '*vira* Ele olha para a bandeja vazia.', 'Ainda pus o chá dele hoje. Só percebi quando a água ferveu.'] },
      { id: 'v_coronel', p: 'Acredita no Coronel?', l: ['Eu varro esta casa toda manhã, senhor. Nunca varri pegada de fantasma.', 'Mas depois das onze eu não entro na biblioteca. Isso, não.'] },
      { id: 'v_bandeja', depois: 'dep_vicente', p: 'Quem passou pela copa enquanto a bandeja estava aqui?', l: ['Eu fechava as janelas, senhor. Pediam da porta, eu respondia do corredor e anotava depois, no caderno de pedidos.', '*inclina* Ele aponta para a bancada.', 'O caderno não mente. Às vezes eu queria que mentisse.'] },
      { id: 'v_rafael', p: 'O que acha do Sr. Torres?', l: ['Não me cabe achar, senhor.', '> Ache assim mesmo.', '*inclina* Ele baixa a voz.', 'Na primeira noite perguntou se a adega dava para a casa. Achei curioso, para um advogado.'] },
    ],
    falas: {
      dep_vicente: { p: 'Conte a noite do começo.', l: ['O senhor Augusto não gostava de ser incomodado depois das onze, senhor.', 'A chuva começou às nove. Deixei a bandeja aqui na copa das 22h30 às 22h45, enquanto fechava as janelas, e depois levei o decantador.', '*nervoso* As mãos enluvadas se apertam.', 'Às 23h05 ouvi um baque na biblioteca. Bati, ninguém respondeu.', 'Às 23h45, com o chá, arrombamos a porta.'] },
      dep_vicente2: { p: 'E essas garrafas escondidas no cesto?', l: ['*recua* Ele fecha os olhos.', 'Está bem... vendo umas garrafas velhas da adega para pagar a escola da minha neta.', 'Eu entro pela porta do jardim, e nessas noites deixo a porta da adega só no trinco, para voltar sem passar pela casa.', '> E a escada do Coronel?', 'Com este joelho? O doutor me proibiu escadas há um ano.', '*nervoso* Ele para, com a mão no peito.', 'Meu Deus... então fui eu que deixei o caminho aberto para ele?'] },
      dep_vicente3: { p: 'O que aconteceu no jantar?', l: ['O vinho? Foi no jantar, senhor.', 'O patrão bateu na mesa e disse ao Sr. Torres: "Amanhã cedo, o senhor e eu vamos juntos ao cartório."', '*inclina* Ele se aproxima um pouco.', 'O Sr. Torres sorriu. Não gostei daquele sorriso.'] },
    },
    mostra: {
      chaveadega: ['Só existe essa, senhor. Mas confesso que a porta nem sempre precisa dela.', '*nervoso* Ele se arrepende na hora.'],
      pedidos: ['Minha letra, senhor. Anoto até o gelo.'],
      bandeja: ['É a minha bandeja, senhor. Sirvo nela há trinta anos.'],
      relogio: ['O relógio da biblioteca, senhor. Dou corda nele todo domingo.'],
      capa: ['É a capa da casa, fica no cabideiro para quem precisar. Estava seca às nove, senhor. Eu mesmo pendurei.'],
      frasco: ['No meu vaso? Na minha samambaia?', '*nervoso* Ele parece mais ofendido do que assustado.'],
      decantador: ['Eu o enchi às dez e meia, senhor. Conhaque limpo. Eu juro.'],
      promissoria: ['O patrão ia rasgar esse papel no Natal. Eu ouvi, servindo a sobremesa.'],
      joelho: ['*vira* Ele fica sem graça.', 'Um mordomo que não sobe escadas, senhor. Por favor, não conte aos hóspedes.'],
      passagem: ['*recua* Vicente se apoia na bancada.', 'O meu avô falava dela. A escada do Coronel. Eu pensei que tivessem murado.'],
    },
    nada: [['*calmo* Vicente olha, sem pressa.', 'Sobre isso, senhor, não tenho nada a dizer.'], ['*calmo* Ele examina com cuidado e devolve.', 'Lamento, senhor.'], ['Devo pôr de volta no lugar, senhor?']],
  },
  tonico: {
    voz: 160,
    oi: ['*nervoso* Tonico pula quando você chega perto.', 'AI! Gaspar! Avisa!'],
    volta: ['Fala, Gaspar. Já podemos ir embora?'],
    tchau: 'Tô aqui. Bem aqui. Não vou a lugar nenhum. Infelizmente.',
    papo: [
      { id: 't_quem', p: 'Quem você acha que foi?', l: ['O Coronel, ué. Capa, chapéu, 23h20. Tá na cara.', '> Que cara, Tonico?', '*nervoso* Ele pensa.', 'Boa pergunta.'] },
      { id: 't_medo', p: 'Está com medo?', l: ['Medo? Eu? Eu tô com frio. É um frio que dá tremedeira e vontade de chamar a minha mãe.'] },
      { id: 't_escuro', depois: 'capa2', p: 'Você ouviu alguma coisa no escuro?', l: ['*inclina* Ele cochicha.', 'Passo. Porta. E a capa pingando: ploc, ploc.', 'Fantasma não pinga, né, Gaspar? Diz que não pinga.'] },
    ],
    falas: {}, mostra: {},
    nada: [['Isso aí tá com cara de coisa de fantasma.'], ['Bota isso pra lá, Gaspar!'], ['*calmo* Ele olha de perto, com um olho só.', 'Hmm. Não entendi nada. Mas achei importante.']],
  },
};
