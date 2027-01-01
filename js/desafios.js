// Variações das fases da Jornada, sem DOM: o que cada uma pede, como monta e quando paga.
// Nenhuma trava o avanço: as estrelas continuam vindo das palavras do quadro.
// As que têm meta pagam um prêmio uma vez por fase (campo m da partida salva).
(function () {
  const L = Letroca;

  L.PREMIO_DESAFIO = { xp: 20, sementes: 10 };
  L.PREMIO_CHEFAO = { xp: 80, sementes: 30 };
  L.SEMENTES_OURO = 5;
  L.SEMENTES_SURPRESA = 5; // no baú, no balão e na raspadinha
  L.TEMPO_CORRIDA = 90;
  L.TEMPO_MARE = 25;
  L.MACACO = { chega: 15, fica: 12 }; // segundos até roubar e até devolver
  L.TEMPO_GELO = 20; // derrete sozinho, para ninguém ficar preso
  L.PONTOS_ELO = 25;
  L.PEDRAS_DOMINO = 2; // letras que cada palavra achada derruba
  L.RASPADAS = 3; // para começar; cada palavra achada dá mais uma
  L.BALOES_A_CADA = 2; // palavras

  L.DESAFIOS = {
    classica: { nome: 'Clássica' },
    iniciais: { nome: 'Primeira letra', icone: 'lapis', texto: () => 'Toda palavra já vem com a primeira letra.' },
    finais: { nome: 'Última letra', icone: 'regua', texto: () => 'Toda palavra já vem com a última letra.' },
    domino: { nome: 'Dominó', icone: 'domino', texto: () => `Cada palavra achada derruba ${L.PEDRAS_DOMINO} letras em outras palavras!` },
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
    curinga: { nome: 'Curinga', icone: 'curinga', texto: () => 'A peça ★ vale qualquer letra! As casas com ★ precisam dela.' },
    cores: { nome: 'Pista de cores', icone: 'paleta', texto: () => 'A cor de cada casa é a cor da letra que mora nela.' },
    vogais: { nome: 'Vogais de graça', icone: 'boca', texto: () => 'As vogais já estão no quadro. Só faltam as consoantes!' },
    visita: { nome: 'Letra visitante', icone: 'mala', texto: (d) => `Com ${d.chega} palavras no quadro, chega uma letra nova!` },
    intrusa: { nome: 'Letra intrusa', icone: 'lupa', texto: () => 'Uma destas letras não entra em nenhuma palavra do quadro. Qual?' },
    faxina: { nome: 'Faxina', icone: 'vassoura', texto: () => 'Letra que não serve mais para nada vai embora da mesa.' },
    cofre: { nome: 'Cofre', icone: 'cofre', texto: (d) => `Letra no mesmo lugar abre o segredo de ${d.chave.length} letras. Descubra!` },
    gemeas: { nome: 'Gêmeas', icone: 'gemeas', texto: (d) => `Mesmo símbolo, mesmas letras em outra ordem. Complete ${d.meta} famílias!` },
    bingo: { nome: 'Bingo', icone: 'bingo', texto: () => 'Ache uma palavra de cada tamanho e grite bingo!' },
    raspadinha: { nome: 'Raspadinha', icone: 'moeda', texto: () => 'Toque numa casa prateada e raspe! Cada palavra achada dá mais uma.' },
    baloes: { nome: 'Balões', icone: 'festa', texto: () => `A cada ${L.BALOES_A_CADA} palavras sobem 3 balões. Estoure um e fique com o prêmio!` },
    gelo: { nome: 'Geada', icone: 'floco', texto: () => 'Cada palavra congela uma letra sua até a próxima.' },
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
  const GOLPE = { 3: 1, 4: 2, 5: 4, 6: 6, 7: 9, 8: 12, 9: 15, 10: 19 };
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
    return new Set(tab.palavras.filter((n, i) => g.d[n]?.length || g.c?.includes(n) || achadas.slice(Math.max(0, i - 2), i + 3).some(Boolean)));
  };

  // Quadro grande já começa com letras à vista: quanto mais palavras, mais letras. Devolve { palavra: [posições] }.
  // Sai sempre igual para as mesmas letras, então não precisa ser salvo e o Desafio do dia fica igual para todos.
  L.presentear = (tab, d) => {
    const t = tab.palavras.length, presentes = {}, rng = L.sorteador('presente ' + tab.letras);
    if (t < 12 || ['iniciais', 'finais', 'vogais'].includes(d.tipo)) return presentes; // estas já dão letra
    for (const n of t < 18 ? tab.palavras.slice(-Math.floor(t / 2)) : tab.palavras) {
      if (d.tipo === 'cofre' && n === d.chave) continue; // esse abre com as palavras achadas
      const reservadas = [d.prata?.[n], ...(d.curingas?.includes(n) ? L.descobertas(n, tab.letras) : [])];
      const casas = L.embaralhar([...n].map((_, i) => i).filter((i) => !reservadas.includes(i)), rng);
      presentes[n] = casas.slice(0, t >= 30 && n.length >= 5 ? 2 : 1);
    }
    return presentes;
  };

  // Posições que a fase entrega de graça na palavra. Nunca todas, a não ser no segredo do cofre.
  L.entregues = (d, n, g) => {
    const dadas = d.presentes?.[n];
    // Quem já tinha dicas nesta palavra podia ficar com ela inteira aberta: aí o presente não entra.
    if (dadas) return new Set([...dadas, ...(g.d[n] || [])]).size < n.length ? dadas : [];
    if (d.tipo === 'iniciais') return [0];
    if (d.tipo === 'finais') return [n.length - 1];
    if (d.tipo === 'vogais') return [...n].map((_, i) => i).filter((i) => 'aeiou'.includes(n[i])).slice(0, n.length - 1);
    return d.tipo === 'cofre' && n === d.chave ? L.abertasDoCofre(n, g.a) : [];
  };
  // Cofre: abre a casa em que alguma palavra achada tem a mesma letra no mesmo lugar.
  L.abertasDoCofre = (chave, achadas) => [...chave].map((_, i) => i).filter((i) => achadas.some((n) => n[i] === chave[i]));

  // As letras que devem estar na mesa agora; * é o curinga. Vazio quando não falta nenhuma palavra.
  L.mesa = (d, tab, g) => {
    const feitas = g.a.length + g.r.length;
    if (d.tipo === 'curinga') return tab.letras + '*';
    if (d.tipo === 'visita') return feitas >= d.chega ? tab.letras : d.base;
    if (d.tipo === 'intrusa') return feitas >= d.sai ? d.base : tab.letras;
    if (d.tipo !== 'faxina') return tab.letras;
    const falta = tab.palavras.filter((n) => !g.a.includes(n) && !g.r.includes(n));
    return [...new Set(tab.letras)].map((l) => l.repeat(Math.max(0, ...falta.map((n) => n.split(l).length - 1)))).join('');
  };
  // Tira e põe peças sem mexer na ordem das que ficam. As novas entram no fim.
  L.arrumarMesa = (ordem, mesa) => {
    const novas = [...mesa];
    const ficam = [...ordem].filter((l) => { const i = novas.indexOf(l); if (i >= 0) novas.splice(i, 1); return i >= 0; });
    return ficam.join('') + novas.join('');
  };

  // Raspadinha: a casa prateada da palavra, ou -1 se já foi raspada ou se completaria a palavra.
  L.prataDe = (d, n, abertas) => (d.prata && !abertas.includes(d.prata[n]) && abertas.length < n.length - 1 ? d.prata[n] : -1);
  L.raspadas = (d, g) => Math.max(0, L.RASPADAS + g.a.length - Object.keys(d.prata).filter((n) => g.d[n]?.includes(d.prata[n])).length);

  // O que vem no baú e no balão. Quem repete a fase não ganha sementes, então vem outra coisa.
  L.sortearSurpresa = (repetindo, rng = Math.random) => {
    const tem = repetindo ? ['letras', 'dobro'] : ['sementes', 'letras', 'dobro'];
    return tem[Math.floor(rng() * tem.length)];
  };

  // Tabuleiro e desafio de uma fase. Sempre iguais: o que é sorteado sai da própria fase.
  // ---------- Revezamento ----------
  // Palavra curta cabe em muito quadro: sem isto, "ira" e "ana" voltavam toda hora. Quem acabou de sair em uma fase descansa
  // nas seguintes, e ali vale como bônus. Pelo menos metade das que cabem fica, para o quadro não esvaziar.
  const DESCANSO = 12; // fases
  const revezar = (palavras, cansaco) => {
    const saem = new Set();
    for (const k of [3, 4]) {
      const grupo = palavras.filter((n) => n.length === k).map((n) => [n, cansaco(n)]).sort((a, b) => a[1] - b[1]);
      for (const [n, c] of grupo.slice(Math.max(4, Math.ceil(grupo.length / 2)))) if (c > 0) saem.add(n);
    }
    return palavras.filter((n) => !saem.has(n));
  };
  // Percorre a Jornada uma vez só e guarda quem está cansado em cada fase e em quantas fases cada palavra cabe.
  let agenda = null;
  const fazerAgenda = () => {
    const mascara = (p) => [...p].reduce((m, l) => m | (1 << (l.charCodeAt(0) - 97)), 0); // só para descartar depressa
    const curtas = L.curtas.map((n) => [n, mascara(n)]), ultima = {}, usos = {}, cabem = {}, cansadas = {};
    let i = 0;
    for (const mundo in L.jornada) cansadas[mundo] = L.jornada[mundo].map((chave) => {
      const c = {}, m = mascara(chave);
      for (const n in ultima) if (i - ultima[n] < DESCANSO) c[n] = DESCANSO - (i - ultima[n]) + usos[n];
      const servem = curtas.filter(([n, x]) => !(x & ~m) && L.cabe(n, chave)).map(([n]) => n);
      for (const n of servem) cabem[n] = (cabem[n] || 0) + 1;
      for (const n of revezar(servem, (x) => c[x] || 0)) { ultima[n] = i; usos[n] = (usos[n] || 0) + 1; }
      i++;
      return c;
    });
    return { cansadas, cabem };
  };

  L.montarFase = (mundo, fase) => {
    const chave = L.jornada[mundo][fase], tipo = L.tipoDaFase(mundo, fase), rng = L.sorteador(`fase ${mundo} ${fase}`);
    let tab = L.montarTabuleiro(chave, tipo === 'grandes' ? 4 : 3);
    const inteiro = tab.palavras.length, cansadas = (agenda ||= fazerAgenda()).cansadas[mundo][fase], cansaco = (n) => cansadas[n] || 0;
    if (tipo !== 'gemeas') tab = L.montarQuadro(chave, revezar(tab.palavras, cansaco), tab.minimo); // as gêmeas precisam das famílias inteiras
    const t = tab.palavras.length, d = { tipo, ...L.DESAFIOS[tipo] };
    if (tipo === 'curinga') {
      // Cinco palavras a mais, cada uma pedindo ao curinga uma letra diferente.
      const letras = new Set();
      d.curingas = L.embaralhar(L.quaseCabem(chave, 4, Math.min(6, chave.length - 1)), rng).filter((n) => {
        const l = n[L.descobertas(n, chave)[0]];
        return letras.size < 5 && !letras.has(l) && letras.add(l);
      });
      tab = Object.assign(L.montarQuadro(chave, [...tab.palavras, ...d.curingas]), { curinga: true });
    }
    if (tipo === 'visita') {
      // A letra que traz umas oito palavras: nem visita à toa, nem multidão.
      const ganho = (l) => L.montarTabuleiro(chave + l).palavras.length - inteiro;
      const [[letra]] = [...'abcdefghijlmnopqrstuvxz'].map((l) => [l, Math.abs(ganho(l) - 8)]).sort((a, b) => a[1] - b[1]);
      Object.assign(d, { base: chave, letra, chega: Math.max(3, Math.ceil(t * 0.4)) });
      const novas = L.montarTabuleiro(chave + letra).palavras.filter((n) => !L.cabe(n, chave));
      tab = L.montarQuadro(chave + letra, [...tab.palavras, ...revezar(novas, cansaco)], 3, chave.length);
    }
    if (tipo === 'intrusa') {
      // Uma consoante que forma pouca coisa com as outras, sem ser sempre a mais esquisita.
      const forma = (l) => L.montarTabuleiro(chave + l).palavras.length;
      const letra = L.embaralhar([...'bcdfgjlmnprstv'].filter((l) => !chave.includes(l)).sort((a, b) => forma(a) - forma(b)).slice(0, 4), rng)[0];
      Object.assign(d, { base: chave, letra, sai: Math.ceil(t / 2) });
      tab = L.montarQuadro(chave + letra, tab.palavras, 3, chave.length);
    }
    if (tipo === 'cores') d.cores = Object.fromEntries(L.embaralhar(new Set(chave), rng).map((l, i) => [l, i % 3]));
    if (tipo === 'cofre') Object.assign(d, { chave, meta: 1 });
    if (tipo === 'bingo') d.meta = tab.grupos.length;
    if (tipo === 'gemeas') {
      const familias = {};
      for (const n of tab.palavras) (familias[[...n].sort().join('')] ||= []).push(n);
      d.familias = Object.values(familias).filter((f) => f.length > 1).slice(-6);
      d.meta = Math.min(3, d.familias.length);
    }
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
    if (tipo === 'raspadinha') {
      d.prata = Object.fromEntries(tab.palavras.map((n) => [n, Math.floor(rng() * n.length)]));
      d.premiadas = L.embaralhar(tab.palavras, rng).slice(0, 3); // debaixo destas tem sementes
    }
    d.presentes = L.presentear(tab, d);
    return { tab, desafio: d };
  };
  // Os outros modos: só as letras, sem variação. Ali não há fase anterior: as curtas que cabem em muito quadro entram em uns e
  // em outros não, por sorteio fixo das letras, para o Desafio do dia sair igual para todos.
  const CABE_MUITO = 10; // das 96 fases
  L.montarLivre = (palavra) => {
    const { cabem } = (agenda ||= fazerAgenda());
    const cansaco = (n) => { const sorte = L.sorteador(`reveza ${palavra} ${n}`)(); return sorte * (cabem[n] || 0) > CABE_MUITO ? sorte : 0; };
    const tab = L.montarQuadro(palavra, revezar(L.montarTabuleiro(palavra).palavras, cansaco)), desafio = { tipo: 'classica' };
    return { tab, desafio: { ...desafio, presentes: L.presentear(tab, desafio) } };
  };

  // Quanto já foi feito da meta. g é a partida salva; vez é o momento: { combo, certas }.
  const PROGRESSO = {
    corrida: (d, g) => g.a.length,
    embalo: (d, g, vez) => vez.combo || 0,
    pedido: (d, g) => g.a.filter((n) => n[0] === d.letra).length,
    corrente: (d, g) => L.elos(g.a),
    tropeco: (d, g, vez) => vez.certas || 0,
    adivinha: (d, g) => (g.a.includes(d.chave) ? 1 : 0),
    cofre: (d, g) => (g.a.includes(d.chave) ? 1 : 0),
    gemeas: (d, g) => d.familias.filter((f) => f.every((n) => g.a.includes(n))).length,
    bingo: (d, g) => new Set(g.a.map((n) => n.length)).size,
    chefao: (d, g) => g.a.reduce((s, n) => s + L.golpe(n, d.tamanho), 0) + g.b.length,
  };
  L.progressoDoDesafio = (d, g, vez = {}) => PROGRESSO[d.tipo]?.(d, g, vez) || 0;
  L.cumpriuDesafio = (d, g, vez) =>
    !!d.meta && L.progressoDoDesafio(d, g, vez) >= d.meta && (d.tipo !== 'corrida' || g.t < L.TEMPO_CORRIDA);
})();
