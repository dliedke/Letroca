// Regras do jogo, sem DOM: dicionário, tabuleiro, pontos, níveis e sorteios.
(function () {
  const L = (globalThis.Letroca = globalThis.Letroca || {});

  L.normalizar = (p) => p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // ---------- Dicionário ----------
  const alvos = new Map(); // forma sem acento -> forma escrita
  const bonus = new Map();
  for (const linha of LETROCA_PALAVRAS.alvos) for (const p of linha.split(' ')) alvos.set(L.normalizar(p), p);
  for (const linha of LETROCA_PALAVRAS.bonus) for (const p of linha.split(' ')) bonus.set(L.normalizar(p), p);
  const palavroes = new Set(LETROCA_PALAVRAS.palavroes.split(' '));

  L.escrever = (n) => alvos.get(n) || bonus.get(n) || n;
  // O que o Lero diz da palavra na dica Charada; vazio quando ela não tem descrição.
  let descricoes = null;
  L.descrever = (n) => {
    descricoes ||= new Map(LETROCA_DESCRICOES.trim().split(/\r?\n/).map((x) => { const [p, texto] = x.split('|'); return [L.normalizar(p), texto]; }));
    return descricoes.get(n) || '';
  };
  L.ehPalavrao = (n) => palavroes.has(n);

  const contar = (palavra) => {
    const c = {};
    for (const l of palavra) c[l] = (c[l] || 0) + 1;
    return c;
  };
  // Posições da palavra que as letras dadas não cobrem.
  L.descobertas = (palavra, letras) => {
    const c = contar(letras), fora = [];
    [...palavra].forEach((l, i) => { if (c[l] > 0) c[l]--; else fora.push(i); });
    return fora;
  };
  L.cabe = (palavra, letras) => !L.descobertas(palavra, letras).length;
  // Palavras-alvo que só precisam de uma letra a mais: as que o curinga completa.
  L.quaseCabem = (letras, de, ate) => [...alvos.keys()].filter((n) => n.length >= de && n.length <= ate && L.descobertas(n, letras).length === 1);

  // As de 3 e 4 letras, que cabem em muitos quadros.
  L.curtas = [...alvos.keys()].filter((n) => n.length < 5);

  // Todas as palavras-alvo que dá para formar, das curtas às longas, em ordem alfabética.
  L.montarTabuleiro = (letras, minimo = 3) => {
    const c = contar(letras);
    const palavras = [];
    busca: for (const n of alvos.keys()) {
      if (n.length > letras.length || n.length < minimo) continue;
      const usado = {};
      for (const l of n) if ((usado[l] = (usado[l] || 0) + 1) > (c[l] || 0)) continue busca;
      palavras.push(n);
    }
    return L.montarQuadro(letras, palavras, minimo);
  };
  // tamanho é quantas letras fazem uma letroca. Só muda nas fases que trazem peças a mais.
  L.montarQuadro = (letras, lista, minimo = 3, tamanho = letras.length) => {
    const palavras = [...lista].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
    const grupos = [];
    for (const n of palavras) {
      const g = grupos[grupos.length - 1];
      if (g && g.tamanho === n.length) g.palavras.push(n);
      else grupos.push({ tamanho: n.length, palavras: [n] });
    }
    return { letras, minimo, tamanho, palavras, grupos, conjunto: new Set(palavras) };
  };

  // O que acontece quando alguém envia uma palavra.
  L.avaliar = (tab, n, achadas, bonusAchados) => {
    if (n.length < tab.minimo) return 'curta';
    const fora = L.descobertas(n, tab.letras).length;
    if (fora > (tab.curinga ? 1 : 0)) return 'letras';
    if (achadas.includes(n) || bonusAchados.includes(n)) return 'repetida';
    if (tab.conjunto.has(n)) return n.length === tab.tamanho ? 'letroca' : 'alvo';
    if (bonus.has(n) || alvos.has(n)) return fora ? 'fora' : 'bonus'; // com curinga caberia meio dicionário: não paga
    if (palavroes.has(n)) return 'palavrao';
    return 'desconhecida';
  };

  // Troca o * da palavra escrita pela letra que mais ajuda: primeiro o que falta no quadro.
  const ORDEM = ['letroca', 'alvo', 'bonus', 'repetida', 'fora', 'palavrao'];
  L.resolverCuringa = (tab, escrito, achadas, bonusAchados, letra = '') => {
    let melhor = escrito.replace('*', letra || 'a'), nota = ORDEM.length;
    for (const l of letra || 'abcdefghijklmnopqrstuvwxyz') {
      const n = escrito.replace('*', l), i = ORDEM.indexOf(L.avaliar(tab, n, achadas, bonusAchados));
      if (i >= 0 && i < nota) { melhor = n; nota = i; }
    }
    return melhor;
  };

  // Dica das letras: casas fechadas ao acaso, em palavras diferentes enquanto der, sem nunca completar uma.
  // abertas(n) diz quais posições da palavra já aparecem. Devolve pares [palavra, posição].
  L.sortearLetras = (faltando, abertas, quantas, rng = Math.random) => {
    const casas = {};
    for (const n of faltando) {
      const fechadas = [...n].map((_, i) => i).filter((i) => !abertas(n).includes(i));
      if (fechadas.length > 1) casas[n] = L.embaralhar(fechadas, rng).slice(1); // uma fica sempre fechada
    }
    const saem = [];
    while (saem.length < quantas) {
      const volta = L.embaralhar(Object.keys(casas).filter((n) => casas[n].length), rng).slice(0, quantas - saem.length);
      if (!volta.length) break;
      for (const n of volta) saem.push([n, casas[n].pop()]);
    }
    return saem;
  };
  // Quadro maior, dica maior, pelo mesmo preço.
  L.letrasDaDica = (palavras) => (palavras < 12 ? 3 : palavras < 18 ? 5 : palavras < 30 ? 7 : 9);

  // ---------- Pontos ----------
  const PONTOS = { 3: 30, 4: 60, 5: 100, 6: 160, 7: 240, 8: 340, 9: 460, 10: 600 };
  L.JANELA_COMBO = 15000;
  L.multiplicador = (combo) => 1 + Math.min(Math.max(combo - 1, 0), 8) * 0.25;
  L.pontuar = (n, tipo, combo) => {
    if (tipo === 'bonus') return 50;
    return Math.round((PONTOS[n.length] + (tipo === 'letroca' ? 200 : 0)) * L.multiplicador(combo));
  };

  // Toda palavra do quadro rende semente, para dica nunca faltar.
  L.sementesDaPalavra = (n, tipo) => (tipo === 'letroca' ? 5 : tipo === 'bonus' ? 2 : n.length < 5 ? 1 : n.length < 7 ? 2 : 3);

  L.METAS_ESTRELAS = [0.4, 0.7, 1];
  L.estrelas = (achadas, total) => L.METAS_ESTRELAS.filter((m) => achadas >= Math.ceil(total * m)).length;
  L.faltamPara = (estrela, achadas, total) => Math.max(0, Math.ceil(total * L.METAS_ESTRELAS[estrela - 1]) - achadas);

  // ---------- Níveis ----------
  L.xpDoNivel = (nivel) => 120 + (nivel - 1) * 60; // quanto falta do nível n ao n+1
  L.nivelDe = (xp) => {
    let nivel = 1;
    while (xp >= L.xpDoNivel(nivel)) xp -= L.xpDoNivel(nivel++);
    return { nivel, atual: xp, meta: L.xpDoNivel(nivel) };
  };

  // ---------- Sorteio repetível ----------
  L.sorteador = (texto) => {
    let h = 1779033703;
    for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  L.embaralhar = (lista, rng = Math.random) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Embaralha sem nunca entregar de bandeja uma palavra pronta com todas as letras.
  L.embaralharLetras = (letras, evitar = '', rng = Math.random) => {
    let r = letras.split('');
    for (let i = 0; i < 40; i++) {
      r = L.embaralhar(r, rng);
      const s = r.join('');
      if (s !== evitar && !alvos.has(s) && !bonus.has(s)) break;
    }
    return r.join('');
  };

  // ---------- Datas (sempre no fuso de quem joga) ----------
  const dois = (n) => String(n).padStart(2, '0');
  L.diaDe = (d = new Date()) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  L.lerDia = (dia) => { const [a, m, d] = dia.split('-').map(Number); return new Date(a, m - 1, d, 12); };
  L.somarDias = (dia, n) => { const d = L.lerDia(dia); d.setDate(d.getDate() + n); return L.diaDe(d); };
  // A semana é identificada pela segunda-feira em que começa.
  L.semanaDe = (dia) => L.somarDias(dia, -((L.lerDia(dia).getDay() + 6) % 7));

  // ---------- Escolha das letras ----------
  const sorteio = {};
  for (const k in LETROCA_FASES.sorteio) sorteio[k] = LETROCA_FASES.sorteio[k].split(' ');
  L.TAMANHOS_TREINO = Object.keys(sorteio).map(Number);
  L.jornada = {};
  for (const k in LETROCA_FASES.jornada) L.jornada[k] = LETROCA_FASES.jornada[k].split(' ');

  L.palavraDoDia = (dia) => {
    const n = Math.round(L.lerDia(dia).getTime() / 864e5);
    return sorteio[7][((n * 7) % sorteio[7].length + sorteio[7].length) % sorteio[7].length];
  };
  L.sortearPalavra = (tamanho, evitar = [], rng = Math.random) => {
    const livres = sorteio[tamanho].filter((p) => !evitar.includes(p));
    return livres[Math.floor(rng() * livres.length)];
  };
  L.tamanhoDaRodada = (rodada) => (rodada <= 1 ? 5 : rodada <= 3 ? 6 : rodada <= 6 ? 7 : 8);

  // Contra o relógio: passa quem acha a palavra-chave (ou outra com todas as letras) ou metade do tabuleiro.
  L.passouRodada = (tab, achadas) =>
    achadas.length >= Math.ceil(tab.palavras.length / 2) || achadas.some((n) => n.length === tab.letras.length);
  L.segundosPorPalavra = (n) => n.length - 1;
  L.TEMPO_RODADA = 100;
})();
