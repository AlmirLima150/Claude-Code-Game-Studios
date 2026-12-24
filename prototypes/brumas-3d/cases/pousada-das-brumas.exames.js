// PROTOTYPE - NOT FOR PRODUCTION
// O que se descobre ao mexer em cada pista com as mãos (ver exame.js).
// Por pista: m = modelo (exame.js > MODELOS), intro = primeira impressão,
// d = detalhes. Cada detalhe: s = ponto do modelo, t = o que Gaspar nota,
// depois = índice do detalhe que precisa vir antes (opcional), fim = frase ao completar.
// A pista só vai para o caderno quando todos os detalhes foram vistos.
window.CASE.exames = {
  // ---- Biblioteca ----
  relogio: { m: 'relogio', intro: 'O relógio de parede, caído no chão. Parado em 23h20.', d: [
    { s: 'vidro', t: 'O vidro rachou de um canto só. Para quem despencou da parede, apanhou pouco.' },
    { s: 'pendulo', t: 'O pêndulo está inteiro e ainda balança solto. Um tombo de verdade teria torcido isto.' },
    { s: 'ponteiros', t: 'Você empurra o ponteiro com um dedo e ele gira, fácil demais. Qualquer um pode ter escolhido estas 23h20.' } ] },
  taca: { m: 'taca', intro: 'A taça de conhaque que estava ao lado da poltrona.', d: [
    { s: 'liquido', t: 'Pela metade. Augusto não chegou a terminar.' },
    { s: 'borda', t: 'Você aproxima o nariz. Conhaque bom e, por baixo, um amargo estranho.' },
    { s: 'fundo', t: 'Contra a luz, uma borra clara assentada no fundo. Conhaque não deixa borra.' } ] },
  decantador: { m: 'decantador', intro: 'O decantador de cristal da casa.', d: [
    { s: 'nivel', t: 'Quase cheio. Saiu daqui uma dose, talvez duas.' },
    { s: 'tampa', t: 'Você ergue a tampa. O cristal range no gargalo.' },
    { s: 'sob', depois: 1, t: 'Na borda da tampa, por baixo, um resíduo turvo e amargo. Cristal limpo não tem isso.' } ] },
  contrato: { m: 'contrato', intro: 'Papéis da Horizonte Hotéis, deixados na escrivaninha.', d: [
    { s: 'titulo', t: 'Contrato de venda da pousada para a Horizonte Hotéis. O advogado é Rafael Torres.' },
    { s: 'assinatura', t: 'A linha da assinatura está vazia. Augusto não assinou.' },
    { s: 'nota', t: 'No verso, na margem, a letra de Augusto: "Escrituras?? Conferir com o cartório."' } ] },
  porta: { m: 'fechadura', intro: 'A fechadura da biblioteca, vista de perto.', d: [
    { s: 'chave', t: 'A chave ainda está na fechadura, do lado de dentro. Gira pesada, com um estalo.' },
    { s: 'batente', t: 'O batente lascou para dentro. Foi Vicente, quando arrombou a porta às 23h45.' },
    { s: 'fora', t: 'Do lado de fora, nenhum arranhão. Ninguém forçou isto com arame.' } ] },
  janela: { m: 'janela', intro: 'O trinco da janela da biblioteca.', d: [
    { s: 'trinco', t: 'Trancada por dentro. O trinco está duro, faz tempo que ninguém mexe.' },
    { s: 'vidro', t: 'Você passa a mão no vidro: seco por dentro. Com essa chuva, ninguém a abriu esta noite.' } ] },
  barro: { m: 'tapete', intro: 'Uma mancha no tapete, junto da estante.', d: [
    { s: 'mancha', t: 'Barro avermelhado. Você esfrega entre os dedos: ainda úmido.' },
    { s: 'marcas', t: 'As marcas começam ao pé da estante e somem em dois passos. Perto da porta, nenhuma.' } ] },
  vela: { m: 'estante', intro: 'A estante de livros antigos. Com a vela na mão, algo parece diferente.', d: [
    { s: 'fresta', t: 'Você aproxima a vela da fresta. A chama deita de lado: um vento sai de trás dos livros.' },
    { s: 'poeira', t: 'Poeira grossa em todas as lombadas, menos em uma: "História da Serra, Tomo III".' } ] },
  passagem: { m: 'estante', intro: 'O Tomo III, limpo de tanto ser puxado.', fim: 'A estante gira. Atrás dela, uma escada em caracol, estreita e úmida, desce até a adega. Há barro vermelho nos degraus.', d: [
    { s: 'tomo', t: 'Você puxa o Tomo III. Ele sai só até a metade e trava.' },
    { s: 'alavanca', depois: 0, t: 'Atrás dele, uma alavanca de ferro. Você empurra. Algo pesado se solta dentro da parede.' } ] },
  // ---- Adega ----
  escada_adega: { m: 'escada', intro: 'Uma escada em caracol sobe pela parede da adega.', d: [
    { s: 'degraus', t: 'Barro vermelho nos degraus de baixo. Alguém subiu por aqui vindo da chuva.' },
    { s: 'topo', t: 'Lá no alto ela termina numa parede de madeira. Pelas frestas passa uma luz quente e o tique da chuva numa janela.' } ] },
  // ---- Vestíbulo ----
  capa: { m: 'capa', intro: 'Uma capa de chuva preta, comprida, no cabideiro.', d: [
    { s: 'tecido', t: 'Você aperta o tecido e a água escorre pela mão. Encharcada.' },
    { s: 'barra', t: 'A barra ainda pinga no piso. E todos dizem que ninguém saiu de casa esta noite.' } ] },
  capa2: { m: 'capa_poca', intro: 'A mesma capa preta. Você já tinha visto ela parar de pingar.', d: [
    { s: 'poca', t: 'Uma poça nova, de minutos atrás. Alguém saiu na chuva depois que a luz caiu.' },
    { s: 'gola', t: 'A gola ainda está morna. Quem usou acabou de tirar.' } ] },
  chapeu: { m: 'chapeu', intro: 'Um chapéu de abas largas, como o do retrato do Coronel.', d: [
    { s: 'aba', t: 'A aba pesa de água. Este também saiu na chuva.' },
    { s: 'forro', t: 'Por dentro, o forro está úmido e cheira a colônia amadeirada, forte e cara. Fantasma não usa colônia.' } ] },
  lenda: { m: 'quadro', intro: 'Um recorte de jornal de 1890, emoldurado.', d: [
    { s: 'manchete', t: '"Coronel Brandão morre na biblioteca às 23h20, em noite de tempestade."' },
    { s: 'rodape', t: '"Dizem que sua capa ainda ronda a casa." É daí que vem o medo dos empregados.' },
    { s: 'costas', t: 'Atrás da moldura, dedos marcados na poeira. Alguém tirou este quadro da parede para ler de perto.' } ] },
  portajardim: { m: 'porta_jardim', intro: 'A porta de serviço que dá para o jardim.', d: [
    { s: 'trinco', t: 'Está só encostada. O trinco nem chegou a fechar.' },
    { s: 'pegadas', t: 'Uma poça e pegadas de barro vermelho, já borradas por quem passou depois.' } ] },
  // ---- Sala de jantar ----
  cartas: { m: 'cartas', intro: 'O que sobrou da partida de buraco.', d: [
    { s: 'placar', t: 'O placar a lápis: "Otávio x Marina, das 23h às 23h40".' },
    { s: 'xicaras', t: 'Duas xícaras de chá, cheias e frias. Os dois ficaram aqui o tempo todo.' } ] },
  janelajardim: { m: 'jardim', intro: 'Pela janela grande, o jardim debaixo de chuva.', d: [
    { s: 'caminho', t: 'Daqui se vê todo o caminho de pedra. Quem cruzou o jardim passou por este vidro.' },
    { s: 'adega', t: 'O caminho termina na porta da adega.' } ] },
  toalha: { m: 'toalha', intro: 'Um canto da mesa do jantar que ninguém arrumou.', d: [
    { s: 'cartoes', t: 'Os cartões de lugar: Augusto sentou ao lado de Rafael.' },
    { s: 'mancha', t: 'Entre os dois, uma taça de vinho tombada. Alguém bateu nesta mesa.' } ] },
  // ---- Copa ----
  bandeja: { m: 'bandeja', intro: 'A bandeja de prata em que o decantador foi servido.', d: [
    { s: 'circulo', t: 'Um círculo limpo no meio, do tamanho do decantador. Ele ficou um bom tempo parado aqui na copa.' },
    { s: 'respingos', t: 'Em volta, respingos de água já secos. Alguém mexeu em alguma coisa bem ao lado.' } ] },
  pedidos: { m: 'pedidos', intro: 'O caderno de pedidos da copa, na letra de Vicente.', d: [
    { s: 'linha1', t: '"22h35, Sr. Torres pediu gelo."' },
    { s: 'linha2', t: '"22h38, Srta. Clarice veio buscar água." Vicente anota até copo d’água.' } ] },
  frasco: { m: 'frasco', intro: 'Um frasquinho enfiado na terra da samambaia.', d: [
    { s: 'vidro', t: 'Vazio e sem rótulo. Ninguém esconde um vidro vazio num vaso à toa.' },
    { s: 'gargalo', t: 'Você cheira o gargalo. Um amargo estranho, que gruda no nariz.' },
    { s: 'fundo', t: 'Virando de cabeça para baixo, um resto turvo escorre no fundo.' } ] },
  chaveadega: { m: 'chave', intro: 'A maior chave do quadro de Vicente.', d: [
    { s: 'dentes', t: 'Ferro antigo e pesado. É a chave da adega.' },
    { s: 'etiqueta', t: 'No verso da etiqueta, a letra de Vicente: "Única cópia".' } ] },
  garrafas: { m: 'garrafas', intro: 'O cesto que Vicente empurrou para baixo da mesa quando a luz caiu.', d: [
    { s: 'rotulo', t: 'Duas garrafas antigas de vinho. Valem mais que um mês de salário.' },
    { s: 'poeira', t: 'A poeira é da adega, com marcas de dedos recentes. Vicente andou tirando vinho de lá.' } ] },
  // ---- Escritório ----
  telefone: { m: 'telefone', intro: 'A única linha que ainda funciona, com o registro ao lado.', d: [
    { s: 'registro', t: 'A última chamada: das 23h12 às 23h44. Meia hora ao telefone.' },
    { s: 'destino', t: 'Para um número de São Paulo. Alguém da casa estava aqui sentado enquanto Augusto morria.' } ] },
  mataborrao: { m: 'mataborrao', intro: 'Um mata-borrão cheio de letras ao contrário.', d: [
    { s: 'tinta', t: 'Tinta fresca, letra de Augusto. Ao contrário não dá para ler. Você ergue o espelho da escrivaninha.' },
    { s: 'espelho', depois: 0, t: '"...as escrituras apresentadas pelo Dr. Torres são falsas. Amanhã cedo cancelo a venda e levo tudo à polícia."' },
    { s: 'canto', depois: 1, t: 'É só o rascunho. A carta passada a limpo não está em lugar nenhum.' } ] },
  promissoria: { m: 'promissoria', intro: 'Um papel dobrado no fundo da gaveta.', d: [
    { s: 'valor', t: 'Nota promissória: o Dr. Otávio Leme deve 80 mil reais a Augusto.' },
    { s: 'data', t: 'Venceu há três meses. Ninguém cobrou, pelo menos por escrito.' } ] },
  testamento: { m: 'testamento', intro: 'Do cofre aberto, uma cópia do testamento.', d: [
    { s: 'herdeira', t: 'Tudo fica para a sobrinha, Clarice Brandão.' },
    { s: 'costas', t: 'No verso, nada. Nenhum outro nome, nenhuma condição.' } ] },
  // ---- Quartos ----
  sapatos: { m: 'sapatos', intro: 'Sapatos sociais secando no aquecedor.', d: [
    { s: 'couro', t: 'Couro fino, bico lustrado. Ninguém passeia no jardim com isto por gosto.' },
    { s: 'sola', t: 'Você vira o par. As solas estão cheias de barro vermelho, ainda úmido.' } ] },
  plantas: { m: 'plantas', intro: 'Plantas da casa, enroladas numa pasta de couro.', d: [
    { s: 'data', t: 'São de 1890. O que um advogado quer com a planta original?' },
    { s: 'lapis', t: 'Uma linha a lápis liga a biblioteca à adega, por dentro da parede. O traço é recente.' } ] },
  colonia: { m: 'colonia', intro: 'Um frasco caro no quarto de Rafael.', d: [
    { s: 'rotulo', t: '"Ébano, amadeirada intensa."' },
    { s: 'tampa', t: 'Você tira a tampa. Madeira, forte, cara. O cheiro toma o quarto.' } ] },
  carta_queimada: { m: 'carta_queimada', intro: 'Um papel que não queimou inteiro. A lareira ainda está morna.', d: [
    { s: 'borda', t: 'A borda esfarela nos dedos, quente. Foi queimado agora há pouco, depois do apagão.' },
    { s: 'letra', t: 'A letra é de Augusto: "...as escrituras são falsas... amanhã cedo levo tudo à polícia."' } ] },
  enredo: { m: 'enredo', intro: 'O caderno em que Marina escreve.', d: [
    { s: 'titulo', t: '"Livro novo: Morte na Pousada das Brumas. Vítima envenenada, quarto trancado..."' },
    { s: 'fim', t: '"...e como o assassino sai? AINDA NÃO SEI." Sublinhado três vezes.' } ] },
  livro: { m: 'livro', intro: '"O Veneno da Serra", o último romance de Marina.', d: [
    { s: 'capa', t: 'Um exemplar bem gasto. Alguma coisa marca o capítulo do veneno.' },
    { s: 'cartao', depois: 0, t: 'O marcador é um cartão de visita da Horizonte Hotéis.' } ] },
  cobrancas: { m: 'cobrancas', intro: 'Uma pilha de envelopes na mesa de cabeceira de Clarice.', d: [
    { s: 'pilha', t: 'Cartas de cobrança. Muitas, e quase todas abertas.' },
    { s: 'ultima', t: 'A de cima: "Última chance. Ligue hoje à noite."' } ] },
  sedativo: { m: 'sedativo', intro: 'O sedativo da maleta do Dr. Otávio.', d: [
    { s: 'rotulo', t: 'Rótulo: "Efeito em cerca de 1 hora; dose leve".' },
    { s: 'dose', t: 'Atrás, a dose das 22h anotada à mão. Falta exatamente uma.' } ] },
  joelho: { m: 'joelheira', intro: 'A joelheira de Vicente, na cadeira ao lado da cama.', d: [
    { s: 'faixa', t: 'Gasta e com cheiro de pomada. Ele usa isto todo dia.' },
    { s: 'receita', t: 'A receita do Dr. Otávio: "Proibido subir e descer escadas."' } ] },
};
