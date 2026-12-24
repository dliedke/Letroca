// Conteúdo do jogo: mundos, títulos, missões, medalhas e lojinha.
(function () {
  const L = Letroca;

  // musica: estilo, tom e andamento tocados por js/som.js
  L.MUNDOS = [
    { id: 'praia', nome: 'Praia', fala: 'Pé na areia e letra na mão!', musica: { estilo: 'bossa', tom: 0, bpm: 118 } },
    { id: 'floresta', nome: 'Floresta', fala: 'Minha casa! Cuidado com a onça.', musica: { estilo: 'mata', tom: -3, bpm: 96 } },
    { id: 'sertao', nome: 'Sertão', fala: 'Oxente, que calor bom pra pensar.', musica: { estilo: 'baiao', tom: 2, bpm: 104 } },
    { id: 'ladeira', nome: 'Ladeira', fala: 'Sobe devagar que tem café lá em cima.', musica: { estilo: 'bossa', tom: 5, bpm: 108 } },
    { id: 'arraial', nome: 'Arraial', fala: 'Olha a cobra! É mentira!', musica: { estilo: 'baiao', tom: -2, bpm: 120 } },
    { id: 'pantanal', nome: 'Pantanal', fala: 'Silêncio… tem jacaré ouvindo.', musica: { estilo: 'mata', tom: 4, bpm: 88 } },
    { id: 'carnaval', nome: 'Carnaval', fala: 'Abre alas que lá vem letra!', musica: { estilo: 'samba', tom: 0, bpm: 100 } },
    { id: 'espaco', nome: 'Espaço', fala: 'Papagaio em órbita. Câmbio!', musica: { estilo: 'mata', tom: 7, bpm: 80 } },
  ];
  L.FASES_POR_MUNDO = 12;
  L.mundo = (id) => L.MUNDOS.find((m) => m.id === id);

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
  L.PRECO_DICA = { letra: 5, palavra: 15, tempo: 15 };
})();
