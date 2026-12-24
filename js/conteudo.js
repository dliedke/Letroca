// Conteúdo do jogo: mundos, títulos, missões, medalhas e lojinha.
(function () {
  const L = Letroca;

  L.MUNDOS = [
    { id: 'praia', nome: 'Praia', fala: 'Pé na areia e letra na mão!' },
    { id: 'floresta', nome: 'Floresta', fala: 'Minha casa! Cuidado com a onça.' },
    { id: 'sertao', nome: 'Sertão', fala: 'Oxente, que calor bom pra pensar.' },
    { id: 'ladeira', nome: 'Ladeira', fala: 'Sobe devagar que tem café lá em cima.' },
    { id: 'arraial', nome: 'Arraial', fala: 'Olha a cobra! É mentira!' },
    { id: 'pantanal', nome: 'Pantanal', fala: 'Silêncio… tem jacaré ouvindo.' },
    { id: 'carnaval', nome: 'Carnaval', fala: 'Abre alas que lá vem letra!' },
    { id: 'espaco', nome: 'Espaço', fala: 'Papagaio em órbita. Câmbio!' },
  ];
  L.FASES_POR_MUNDO = 12;
  L.mundo = (id) => L.MUNDOS.find((m) => m.id === id);

  // ---------- Desafios das fases ----------
  // Cada fase da Jornada tem uma variação (LETROCA_FASES.desafios). Nenhuma trava o avanço: as estrelas
  // continuam vindo das palavras do quadro. Os três com meta pagam L.PREMIO_DESAFIO uma vez por fase.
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
  };
  L.PREMIO_DESAFIO = { xp: 20, sementes: 10 };
  L.SEMENTES_OURO = 5;
  L.TEMPO_CORRIDA = 90;
  L.tipoDaFase = (mundo, fase) => LETROCA_FASES.desafios[mundo].split(' ')[fase];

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
  // Quanto já foi feito da meta. g é a partida salva; combo é o de agora.
  L.progressoDoDesafio = (d, g, combo = 0) =>
    d.tipo === 'corrida' ? g.a.length : d.tipo === 'embalo' ? combo : d.tipo === 'pedido' ? g.a.filter((n) => n[0] === d.letra).length : 0;
  L.cumpriuDesafio = (d, g, combo) =>
    !!d.meta && L.progressoDoDesafio(d, g, combo) >= d.meta && (d.tipo !== 'corrida' || g.t < L.TEMPO_CORRIDA);

  L.TITULOS = [
    [1, 'Filhote de papagaio'], [3, 'Tagarela'], [6, 'Bom de papo'], [10, 'Contador de causos'], [15, 'Repentista'],
    [20, 'Cordelista'], [27, 'Cronista'], [35, 'Poeta'], [45, 'Romancista'], [60, 'Imortal das letras'],
  ];
  L.tituloDe = (nivel) => L.TITULOS.filter(([n]) => n <= nivel).pop()[1];

  // ---------- Missões ----------
  // filtro recebe os dados do evento; valor diz quanto o evento soma (padrão 1); modo 'max' guarda o maior.
  L.MISSOES = [
    { id: 'palavras', evento: 'palavra', texto: (n) => `Ache ${n} palavras`, metas: [25, 35, 45], semana: 250 },
    { id: 'cinco', evento: 'palavra', filtro: (e) => e.n.length >= 5, texto: (n) => `Ache ${n} palavras de 5 letras ou mais`, metas: [6, 9, 12], semana: 70 },
    { id: 'quatro', evento: 'palavra', filtro: (e) => e.n.length === 4, texto: (n) => `Ache ${n} palavras de 4 letras`, metas: [12, 16, 20], semana: 110 },
    { id: 'letroca', evento: 'letroca', texto: (n) => `Faça ${n} ${n > 1 ? 'letrocas' : 'letroca'} (use todas as letras)`, metas: [2, 3, 4], semana: 18 },
    { id: 'combo', evento: 'combo', modo: 'max', valor: (e) => e.combo, texto: (n) => `Chegue ao combo ${n}`, metas: [5, 6, 8] },
    { id: 'bonus', evento: 'bonus', texto: (n) => `Descubra ${n} palavras bônus`, metas: [3, 4, 6], semana: 25 },
    { id: 'estrelas', evento: 'estrela', texto: (n) => `Ganhe ${n} estrelas na Jornada`, metas: [2, 3, 4], semana: 15, jornada: true },
    { id: 'pontos', evento: 'pontos', valor: (e) => e.pontos, texto: (n) => `Some ${n.toLocaleString('pt-BR')} pontos`, metas: [2000, 3000, 4500], semana: 25000 },
    { id: 'rodadas', evento: 'rodada', texto: (n) => `Passe ${n} rodadas no Contra o relógio`, metas: [2, 3, 4], semana: 12 },
    { id: 'diario', evento: 'diario', texto: (n) => (n > 1 ? `Ganhe estrela em ${n} desafios do dia` : 'Ganhe uma estrela no Desafio do dia'), metas: [1], semana: 4 },
    { id: 'inicial', evento: 'palavra', filtro: (e, alvo) => e.n[0] === alvo, texto: (n, x) => `Ache ${n} palavras que começam com ${x.toUpperCase()}`, metas: [4, 5, 6], letras: 'acmprst' },
  ];
  L.missao = (id) => L.MISSOES.find((m) => m.id === id);
  L.RECOMPENSA_DIA = { xp: 60, sementes: 15 };
  L.RECOMPENSA_BAU = { xp: 120, sementes: 40 };
  L.RECOMPENSA_SEMANA = { xp: 250, sementes: 80 };

  // As mesmas missões para todo mundo no mesmo dia.
  L.missoesDoDia = (dia) => {
    const rng = L.sorteador('dia ' + dia);
    return L.embaralhar(L.MISSOES, rng).slice(0, 3).map((m) => ({
      id: m.id,
      meta: m.metas[Math.floor(rng() * m.metas.length)],
      extra: m.letras ? m.letras[Math.floor(rng() * m.letras.length)] : undefined,
    }));
  };
  L.missoesDaSemana = (semana) =>
    L.embaralhar(L.MISSOES.filter((m) => m.semana), L.sorteador('semana ' + semana)).slice(0, 2).map((m) => ({ id: m.id, meta: m.semana }));

  // ---------- Medalhas ----------
  // valor lê o que já foi feito; metas = bronze, prata e ouro. As secretas têm uma meta só.
  L.MEDALHAS = [
    { id: 'palavras', nome: 'Vocabulário', desenho: 'livro', texto: (n) => `Ache ${n} palavras`, metas: [50, 500, 2500], valor: (s) => s.stats.palavras },
    { id: 'letrocas', nome: 'Letroca!', desenho: 'pecas', texto: (n) => `Use todas as letras ${n} vezes`, metas: [5, 40, 150], valor: (s) => s.stats.letrocas },
    { id: 'estrelas', nome: 'Céu estrelado', desenho: 'estrela', texto: (n) => `Junte ${n} estrelas na Jornada`, metas: [20, 100, 288], valor: (s, x) => x.estrelas },
    { id: 'mundos', nome: 'Mochileiro', desenho: 'mapa', texto: (n) => (n > 1 ? `Complete ${n} mundos` : 'Complete um mundo'), metas: [1, 4, 8], valor: (s, x) => x.mundos },
    { id: 'perfeitas', nome: 'Pente-fino', desenho: 'pente', texto: (n) => `Ache tudo em ${n} tabuleiros`, metas: [3, 20, 60], valor: (s) => s.stats.perfeitas },
    { id: 'semdica', nome: 'De cabeça', desenho: 'cabeca', texto: (n) => `Três estrelas sem dica ${n} vezes`, metas: [1, 10, 40], valor: (s) => s.stats.semDica },
    { id: 'combo', nome: 'Embalado', desenho: 'fogo', texto: (n) => `Chegue ao combo ${n}`, metas: [5, 10, 20], valor: (s) => s.stats.comboMax },
    { id: 'bonus', nome: 'Garimpeiro', desenho: 'diamante', texto: (n) => `Descubra ${n} palavras bônus`, metas: [10, 75, 300], valor: (s) => s.stats.bonus },
    { id: 'relogio', nome: 'Contra o tempo', desenho: 'relogio', texto: (n) => `Chegue à rodada ${n} no Contra o relógio`, metas: [3, 6, 10], valor: (s) => s.stats.rodadaMax },
    { id: 'diario', nome: 'Pão de cada dia', desenho: 'sol', texto: (n) => (n > 1 ? `Vença ${n} desafios do dia` : 'Vença um desafio do dia'), metas: [1, 10, 50], valor: (s) => s.stats.diarios },
    { id: 'sequencia', nome: 'Assíduo', desenho: 'calendario', texto: (n) => `Jogue ${n} dias seguidos`, metas: [3, 7, 30], valor: (s) => s.stats.sequenciaMax },
    { id: 'missoes', nome: 'Pau pra toda obra', desenho: 'alvo', texto: (n) => `Cumpra ${n} missões`, metas: [5, 40, 150], valor: (s) => s.stats.missoes },
    { id: 'longas', nome: 'Língua comprida', desenho: 'regua', texto: (n) => `Ache ${n} palavras de 7 letras ou mais`, metas: [5, 40, 150], valor: (s) => s.stats.longas },
    { id: 'nivel', nome: 'Gogó de ouro', desenho: 'coroa', texto: (n) => `Chegue ao nível ${n}`, metas: [5, 15, 40], valor: (s, x) => x.nivel },
    { id: 'coruja', nome: 'Coruja', desenho: 'lua', secreta: 'Ache uma palavra entre meia-noite e cinco da manhã', metas: [1], valor: (s) => s.stats.madrugada },
    { id: 'raio', nome: 'Raio', desenho: 'raio', secreta: 'Ache 5 palavras em 10 segundos', metas: [1], valor: (s) => s.stats.raio },
    { id: 'gaiato', nome: 'Boca suja', desenho: 'balao', secreta: 'Fale um palavrão perto do Lero', metas: [1], valor: (s) => s.stats.palavroes },
    { id: 'cafune', nome: 'Cafuné', desenho: 'coracao', secreta: 'Faça carinho no Lero 10 vezes', metas: [10], valor: (s) => s.stats.cafune },
  ];
  L.GRAUS = ['bronze', 'prata', 'ouro'];
  L.PREMIO_MEDALHA = [20, 50, 120];

  // ---------- Lojinha ----------
  L.PECAS = [
    { id: 'marfim', nome: 'Marfim', preco: 0 },
    { id: 'madeira', nome: 'Madeira', preco: 80 },
    { id: 'azulejo', nome: 'Azulejo', preco: 150 },
    { id: 'goiabada', nome: 'Goiabada', preco: 150 },
    { id: 'cordel', nome: 'Cordel', preco: 220 },
    { id: 'chiclete', nome: 'Chiclete', preco: 220 },
    { id: 'ouro', nome: 'Ouro', preco: 500 },
    { id: 'estelar', nome: 'Estelar', preco: 500 },
  ];
  L.ACESSORIOS = [
    { id: 'nada', nome: 'Ao natural', preco: 0 },
    { id: 'palha', nome: 'Chapéu de palha', preco: 60 },
    { id: 'oculos', nome: 'Óculos escuros', preco: 100 },
    { id: 'laco', nome: 'Laço', preco: 100 },
    { id: 'couro', nome: 'Chapéu de couro', preco: 180 },
    { id: 'cartola', nome: 'Cartola', preco: 250 },
    { id: 'coroa', nome: 'Coroa', preco: 450 },
    { id: 'capacete', nome: 'Capacete espacial', preco: 600 },
  ];
  L.PRECO_DICA = { letra: 5, letras: 6, palavra: 15, tempo: 15 };
})();
