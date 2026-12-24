// Variações das fases da Jornada, sem DOM: o que cada uma pede, como monta e quando paga.
// Nenhuma trava o avanço: as estrelas continuam vindo das palavras do quadro.
// As que têm meta pagam um prêmio uma vez por fase (campo m da partida salva).
(function () {
  const L = Letroca;

  L.PREMIO_DESAFIO = { xp: 20, sementes: 10 };
  L.PREMIO_CHEFAO = { xp: 80, sementes: 30 };
  L.SEMENTES_OURO = 5;
  L.SEMENTES_BAU = 5;
  L.TEMPO_CORRIDA = 90;
  L.TEMPO_MARE = 25;
  L.MACACO = { chega: 15, fica: 12 }; // segundos até roubar e até devolver
  L.PONTOS_ELO = 25;

  L.DESAFIOS = {
    classica: { nome: 'Clássica' },
    iniciais: { nome: 'Primeira letra', icone: 'lapis', texto: () => 'Toda palavra já vem com a primeira letra.' },
    finais: { nome: 'Última letra', icone: 'regua', texto: () => 'Toda palavra já vem com a última letra.' },
    misterio: { nome: 'Letra misteriosa', icone: 'lua', texto: () => 'Uma peça está escondida. Que letra será?' },
    ouro: { nome: 'Palavras de ouro', icone: 'diamante', texto: () => `As três douradas valem +${L.SEMENTES_OURO} sementes cada.` },
    corrida: { nome: 'Corrida', icone: 'raio', texto: (d) => `Ache ${d.meta} palavras em ${L.TEMPO_CORRIDA} segundos.` },
    embalo: { nome: 'Embalo', icone: 'fogo', texto: (d) => `Chegue ao combo ${d.meta}.` },
    pedido: { nome: 'Pedido do Lero', icone: 'balao', texto: (d) => `Ache ${d.meta} palavras que começam com ${d.letra.toUpperCase()}.` },
    grandes: { nome: 'Só as grandes', icone: 'coroa', texto: () => 'Aqui só valem palavras de 4 letras ou mais.' },
    macaco: { nome: 'Macaco ladrão', icone: 'macaco', texto: () => 'Ele rouba uma letra! Ache uma palavra que ele devolve.' },
    mare: { nome: 'Maré', icone: 'onda', texto: () => 'De tempos em tempos vem uma onda e mistura tudo.' },
    neblina: { nome: 'Neblina', icone: 'nevoa', texto: () => 'Cada palavra achada abre um pedaço do quadro.' },
    corrente: { nome: 'Corrente', icone: 'corrente', texto: (d) => `Comece com a última letra da anterior. Faça ${d.meta} seguidas!` },
    adivinha: { nome: 'Adivinha', icone: 'duvida', texto: (d) => d.charada },
    premiada: { nome: 'Letra premiada', icone: 'brilho', texto: () => 'Palavra com a letra que brilha vale o dobro.' },
    tropeco: { nome: 'Sem tropeço', icone: 'escudo', texto: (d) => `Acerte ${d.meta} seguidas sem errar nenhuma.` },
    bau: { nome: 'Baú surpresa', icone: 'bau', texto: () => 'A cada 3 palavras abre um baú. O que será que tem?' },
    chefao: { nome: 'Chefão', icone: 'chefe', texto: () => 'Cada palavra é um golpe. As longas batem mais forte!' },
  };
  L.CHEFOES = {
    praia: { nome: 'Siri Valentão', entrada: 'Desta areia ninguém passa sem levar um beliscão!', derrota: 'O siri saiu andando de lado!' },
    floresta: { nome: 'Onça-Pintada', entrada: 'Papagaio falante? Adoro lanchinho com conversa.', derrota: 'A onça virou gatinha!' },
    sertao: { nome: 'Carcará', entrada: 'Pego, mato e como. Letra, inclusive!', derrota: 'O carcará bateu asas!' },
    ladeira: { nome: 'Gato do Telhado', entrada: 'Miau. Este telhado já tem dono.', derrota: 'O gato foi tirar uma soneca!' },
    arraial: { nome: 'Boi Bravo', entrada: 'Muuu! Quem mexeu na minha fogueira?', derrota: 'O boi entrou na quadrilha!' },
    pantanal: { nome: 'Jacaré', entrada: 'Pode chegar perto. Eu só mordo consoante.', derrota: 'O jacaré voltou para a lagoa!' },
    carnaval: { nome: 'Rei Momo', entrada: 'A chave da cidade é minha, e a das palavras também!', derrota: 'O Rei Momo caiu no samba!' },
    espaco: { nome: 'ET Tagarela', entrada: 'Bip bop! Vim levar todas as palavras do planeta.', derrota: 'O ET pediu carona para casa!' },
  };
  L.tipoDaFase = (mundo, fase) => LETROCA_FASES.desafios[mundo].split(' ')[fase];

  // Golpe no chefão: palavra curta faz cócegas, longa derruba, e a letroca é golpe especial.
  const GOLPE = { 3: 1, 4: 2, 5: 4, 6: 6, 7: 9, 8: 12 };
  L.golpe = (n, tamanho) => GOLPE[n.length] + (n.length === tamanho ? 5 : 0);

  // Quantas palavras seguidas, contando do fim, começam com a última letra da anterior.
  L.elos = (a) => {
    let k = a.length ? 1 : 0;
    for (let i = a.length - 1; i > 0 && a[i][0] === a[i - 1].at(-1); i--) k++;
    return k;
  };

  // Neblina: aparece o que já foi achado, os vizinhos no quadro e o que recebeu dica.
  L.semNeblina = (tab, g) => {
    const achadas = tab.palavras.map((n) => g.a.includes(n) || g.r.includes(n));
    return new Set(tab.palavras.filter((n, i) => g.d[n]?.length || achadas.slice(Math.max(0, i - 2), i + 3).some(Boolean)));
  };

  // Quem repete a fase não ganha sementes, então o baú traz outra coisa.
  L.abrirBau = (repetindo, rng = Math.random) => {
    const tem = repetindo ? ['letra', 'dobro'] : ['sementes', 'letra', 'dobro'];
    return tem[Math.floor(rng() * tem.length)];
  };

  // Tabuleiro e desafio de uma fase. Sempre iguais: o que é sorteado sai da própria fase.
  L.montarFase = (mundo, fase) => {
    const chave = L.jornada[mundo][fase], tipo = L.tipoDaFase(mundo, fase), rng = L.sorteador(`fase ${mundo} ${fase}`);
    const tab = L.montarTabuleiro(chave, tipo === 'grandes' ? 4 : 3), t = tab.palavras.length;
    const d = { tipo, ...L.DESAFIOS[tipo] };
    if (tipo === 'ouro') {
      const longas = tab.palavras.filter((n) => n.length > 3);
      d.palavras = L.embaralhar(longas.length >= 3 ? longas : tab.palavras, rng).slice(0, 3);
    }
    if (tipo === 'corrida') d.meta = Math.min(8, Math.max(4, Math.ceil(t * 0.3)));
    if (tipo === 'embalo') d.meta = t < 15 ? 4 : t < 25 ? 5 : 6;
    if (tipo === 'corrente') d.meta = t < 15 ? 3 : 4;
    if (tipo === 'tropeco') d.meta = t < 20 ? 5 : 7;
    if (tipo === 'adivinha') Object.assign(d, { chave, charada: LETROCA_FASES.charadas[chave], meta: 1 });
    if (tipo === 'chefao') {
      // Metade da força do quadro inteiro derruba o rival.
      const forca = tab.palavras.reduce((s, n) => s + L.golpe(n, chave.length), 0);
      Object.assign(d, { mundo, tamanho: chave.length, rival: L.CHEFOES[mundo], meta: Math.ceil(forca / 2), premio: L.PREMIO_CHEFAO });
    }
    if (tipo === 'pedido') {
      // A inicial com mais palavras, para o pedido nunca ser impossível.
      const com = (l) => tab.palavras.filter((n) => n[0] === l).length;
      d.letra = [...new Set(chave)].sort((a, b) => com(b) - com(a) || (a < b ? -1 : 1))[0];
      d.meta = Math.min(4, com(d.letra));
    }
    if (tipo === 'misterio') {
      // Uma letra que não se repete e que aparece em cerca de metade do quadro.
      const longe = (l) => Math.abs(tab.palavras.filter((n) => n.includes(l)).length - t / 2);
      d.letra = [...chave].filter((l) => chave.split(l).length === 2).sort((a, b) => longe(a) - longe(b) || (a < b ? -1 : 1))[0];
    }
    return { tab, desafio: d };
  };

  // Quanto já foi feito da meta. g é a partida salva; vez é o momento: { combo, certas }.
  const PROGRESSO = {
    corrida: (d, g) => g.a.length,
    embalo: (d, g, vez) => vez.combo || 0,
    pedido: (d, g) => g.a.filter((n) => n[0] === d.letra).length,
    corrente: (d, g) => L.elos(g.a),
    tropeco: (d, g, vez) => vez.certas || 0,
    adivinha: (d, g) => (g.a.includes(d.chave) ? 1 : 0),
    chefao: (d, g) => g.a.reduce((s, n) => s + L.golpe(n, d.tamanho), 0) + g.b.length,
  };
  L.progressoDoDesafio = (d, g, vez = {}) => PROGRESSO[d.tipo]?.(d, g, vez) || 0;
  L.cumpriuDesafio = (d, g, vez) =>
    !!d.meta && L.progressoDoDesafio(d, g, vez) >= d.meta && (d.tipo !== 'corrida' || g.t < L.TEMPO_CORRIDA);
})();
