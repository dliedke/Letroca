// Rode com: node --test testes/*.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const guardado = {};
globalThis.localStorage = { getItem: (k) => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = v; } };
for (const f of ['dados/palavras.js', 'dados/fases.js', 'js/nucleo.js', 'js/conteudo.js', 'js/desafios.js', 'js/estado.js'])
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), f);
const L = globalThis.Letroca, E = L.estado;
const zerar = () => E.trocar({});

test('dicionário: linhas separadas por tamanho, sem repetição nem palavrão', () => {
  const vistos = new Set(), feias = new Set(LETROCA_PALAVRAS.palavroes.split(' '));
  for (const lista of [LETROCA_PALAVRAS.alvos, LETROCA_PALAVRAS.bonus]) lista.forEach((linha, i) => {
    for (const p of linha.split(' ')) {
      const n = L.normalizar(p);
      assert.match(n, /^[a-z]+$/, p);
      assert.equal(n.length, i + 3, p);
      assert.ok(!vistos.has(n), 'repetida: ' + p);
      assert.ok(!feias.has(n), 'palavrão: ' + p);
      vistos.add(n);
    }
  });
  assert.ok(vistos.size > 20000);
});

test('dicionário: verbo só no infinitivo', () => {
  const tem = (p) => LETROCA_PALAVRAS.alvos.concat(LETROCA_PALAVRAS.bonus).some((l) => l.split(' ').includes(p));
  for (const p of 'cantou cantam cantava fizeram comeu comem correu dormiu falei falou andas treina troque escolho recordo discordo faça está fazendo'.split(' ')) assert.ok(!tem(p), p);
  for (const p of 'cantar fazer comer correr dormir falar ser ter ir canto casa cansado porto janela feliz sabiá'.split(' ').filter((p) => p.length > 2)) assert.ok(tem(p), p);
});

test('tabuleiro: só palavras possíveis, incluindo a palavra-chave', () => {
  const t = L.montarTabuleiro('porto');
  assert.deepEqual(t.palavras, ['por', 'pro', 'opor', 'topo', 'porto', 'potro']);
  assert.deepEqual(t.grupos.map((g) => [g.tamanho, g.palavras.length]), [[3, 2], [4, 2], [5, 2]]);
  assert.ok(!L.cabe('pororo', 'porto'));
  assert.ok(!L.cabe('topoo', 'porto'));
});

test('jornada: 8 mundos de 12 fases jogáveis, sem conjunto de letras repetido', () => {
  const chaves = new Set();
  for (const m of L.MUNDOS) {
    assert.equal(L.jornada[m.id].length, L.FASES_POR_MUNDO, m.id);
    for (const w of L.jornada[m.id]) {
      const t = L.montarTabuleiro(w);
      assert.ok(t.conjunto.has(w), w);
      assert.ok(t.palavras.length >= 6 && t.palavras.length <= 75, `${w}: ${t.palavras.length}`);
      chaves.add([...w].sort().join(''));
    }
  }
  assert.equal(chaves.size, 96);
});

test('desafios: um por fase, sempre igual, possível e sem repetir em seguida', () => {
  let anterior = '';
  const vistos = new Set();
  for (const m of L.MUNDOS) {
    assert.equal(LETROCA_FASES.desafios[m.id].split(' ').length, L.FASES_POR_MUNDO, m.id);
    for (let i = 0; i < L.FASES_POR_MUNDO; i++) {
      const { tab, desafio: d } = L.montarFase(m.id, i), onde = `${m.id} ${i + 1} ${d.tipo}`;
      assert.ok(L.DESAFIOS[d.tipo], onde);
      assert.notEqual(d.tipo, anterior, onde);
      assert.deepEqual(L.montarFase(m.id, i).desafio.palavras, d.palavras, onde);
      assert.ok(tab.palavras.length >= 6 && tab.conjunto.has(L.jornada[m.id][i]), onde);
      if (d.tipo === 'grandes') assert.ok(tab.palavras.every((n) => n.length >= 4), onde);
      if (d.tipo === 'ouro') assert.equal(new Set(d.palavras.filter((n) => tab.conjunto.has(n))).size, 3, onde);
      if (d.tipo === 'misterio') { const com = tab.palavras.filter((n) => n.includes(d.letra)).length; assert.ok(com > 0, onde); }
      if (d.tipo === 'adivinha') assert.ok(d.charada?.length > 20 && !L.normalizar(d.charada).includes(d.chave), onde);
      assert.equal(d.tipo === 'chefao', i === L.FASES_POR_MUNDO - 1, onde);
      if (d.tipo === 'chefao') assert.ok(d.rival.nome && d.meta > 10 && L.cumpriuDesafio(d, { a: tab.palavras, b: [] }, {}) && !L.cumpriuDesafio(d, { a: [], b: [] }, {}), onde);
      if (d.tipo === 'corrente') {
        // Existe folga: dá para fazer uma corrente maior que a pedida.
        const maior = (fim, usadas) => (usadas.length > d.meta ? usadas.length : Math.max(usadas.length, ...tab.palavras.filter((n) => (!fim || n[0] === fim) && !usadas.includes(n)).map((n) => maior(n.at(-1), [...usadas, n]))));
        assert.ok(maior('', []) > d.meta, onde);
      }
      if (d.tipo === 'tropeco') assert.ok(d.meta < tab.palavras.length, onde);
      if (d.tipo === 'pedido') assert.ok(d.meta >= 3, onde);
      if (d.tipo === 'corrida' || d.tipo === 'embalo') assert.ok(d.meta >= 4 && d.meta <= tab.palavras.length, onde);
      vistos.add(anterior = d.tipo);
    }
  }
  assert.equal(vistos.size, Object.keys(L.DESAFIOS).length);
});

test('desafios com meta: contam só o que vale', () => {
  const g = (a, t = 0) => ({ a, t, b: [] });
  assert.ok(L.cumpriuDesafio({ tipo: 'corrida', meta: 2 }, g(['por', 'pro'], 30), {}));
  assert.ok(!L.cumpriuDesafio({ tipo: 'corrida', meta: 2 }, g(['por', 'pro'], L.TEMPO_CORRIDA), {}));
  assert.ok(L.cumpriuDesafio({ tipo: 'embalo', meta: 4 }, g([]), { combo: 4 }) && !L.cumpriuDesafio({ tipo: 'embalo', meta: 4 }, g([]), { combo: 3 }));
  assert.ok(L.cumpriuDesafio({ tipo: 'pedido', meta: 2, letra: 'p' }, g(['por', 'topo', 'pro']), {}));
  assert.ok(!L.cumpriuDesafio({ tipo: 'pedido', meta: 2, letra: 'p' }, g(['por', 'topo']), {}));
  assert.ok(!L.cumpriuDesafio({ tipo: 'classica' }, g(['por']), { combo: 9 }));
  assert.ok(L.cumpriuDesafio({ tipo: 'tropeco', meta: 5 }, g([]), { certas: 5 }));
  assert.ok(L.cumpriuDesafio({ tipo: 'adivinha', meta: 1, chave: 'porto' }, g(['porto']), {}));
  assert.deepEqual([[], ['rua'], ['rua', 'amor', 'rato'], ['rua', 'amor', 'lua']].map(L.elos), [0, 1, 3, 1]);
});

test('neblina, golpes e baú', () => {
  const t = L.montarTabuleiro('canoa'), g = { a: [], r: [], d: {} };
  assert.equal(L.semNeblina(t, g).size, 0);
  assert.equal(L.semNeblina(t, { ...g, a: [t.palavras[0]] }).size, 3);
  assert.deepEqual([...L.semNeblina(t, { ...g, d: { canoa: [1] } })], ['canoa']);
  assert.equal(L.semNeblina(t, { ...g, a: t.palavras }).size, t.palavras.length);
  assert.ok(L.golpe('siri', 8) > L.golpe('sol', 8) && L.golpe('siri', 4) > L.golpe('siri', 5));
  for (let i = 0; i < 50; i++) assert.notEqual(L.abrirBau(true), 'sementes');
});

test('dica de três letras: espalha, não repete e nunca completa uma palavra', () => {
  for (let v = 0; v < 200; v++) {
    const d = {}, abertas = (n) => d[n] || [], faltam = ['por', 'opor', 'porto', 'potro'];
    const primeira = L.sortearLetras(faltam, abertas, 3);
    assert.equal(new Set(primeira.map(([n]) => n)).size, 3);
    let saem = primeira, total = 0;
    while (saem.length) {
      for (const [n, i] of saem) { assert.ok(!abertas(n).includes(i) && i < n.length); (d[n] ||= []).push(i); total++; }
      saem = L.sortearLetras(faltam, abertas, 3);
    }
    assert.equal(total, 2 + 3 + 4 + 4);
  }
  assert.equal(L.sortearLetras(['por'], () => [], 3).length, 2);
  assert.deepEqual(L.sortearLetras([], () => [], 3), []);
});

test('sorteios: toda palavra-chave rende um tabuleiro de tamanho razoável', () => {
  for (const n of L.TAMANHOS_TREINO) for (const w of LETROCA_FASES.sorteio[n].split(' ')) {
    const t = L.montarTabuleiro(w);
    assert.ok(w.length === n && t.conjunto.has(w) && t.palavras.length >= 6 && t.palavras.length <= 58, `${w}: ${t.palavras.length}`);
  }
});

test('avaliação de palavras', () => {
  const t = L.montarTabuleiro('porto');
  assert.equal(L.avaliar(t, 'po', [], []), 'curta');
  assert.equal(L.avaliar(t, 'casa', [], []), 'letras');
  assert.equal(L.avaliar(t, 'por', [], []), 'alvo');
  assert.equal(L.avaliar(t, 'por', ['por'], []), 'repetida');
  assert.equal(L.avaliar(t, 'potro', [], []), 'letroca');
  assert.equal(L.avaliar(t, 'rtp', [], []), 'desconhecida');
  assert.equal(L.avaliar(L.montarTabuleiro('apostas'), L.normalizar('posta'), [], []) === 'desconhecida', false);
  assert.equal(L.avaliar(L.montarTabuleiro('caminho'), 'cao', [], []), 'alvo'); // cão, sem til
  assert.equal(L.escrever('cao'), 'cão');
});

test('estrelas: 40%, 70% e 100%', () => {
  assert.deepEqual([0, 3, 4, 6, 7, 9, 10].map((n) => L.estrelas(n, 10)), [0, 0, 1, 1, 2, 2, 3]);
  assert.equal(L.faltamPara(2, 4, 10), 3);
});

test('pontos sobem com tamanho e combo, com teto', () => {
  assert.ok(L.pontuar('casa', 'alvo', 1) > L.pontuar('asa', 'alvo', 1));
  assert.ok(L.pontuar('casa', 'alvo', 3) > L.pontuar('casa', 'alvo', 1));
  assert.equal(L.multiplicador(9), 3);
  assert.equal(L.multiplicador(50), 3);
});

test('níveis', () => {
  assert.deepEqual(L.nivelDe(0), { nivel: 1, atual: 0, meta: 120 });
  assert.equal(L.nivelDe(119).nivel, 1);
  assert.equal(L.nivelDe(120).nivel, 2);
});

test('embaralhar mantém as letras e não entrega a resposta', () => {
  for (const w of ['praia', 'universo', 'astros']) for (let i = 0; i < 60; i++) {
    const r = L.embaralharLetras(w);
    assert.equal([...r].sort().join(''), [...w].sort().join(''));
    assert.ok(!L.montarTabuleiro(w).conjunto.has(r), r);
  }
});

test('desafio do dia: igual no mesmo dia, sem repetir por mais de um ano', () => {
  const vistas = new Set();
  let dia = '2026-12-24';
  for (let i = 0; i < 500; i++) { vistas.add(L.palavraDoDia(dia)); dia = L.somarDias(dia, 1); }
  assert.equal(vistas.size, 500);
  assert.equal(L.palavraDoDia('2027-03-01'), L.palavraDoDia('2027-03-01'));
});

test('missões: três por dia, todas possíveis, contam e pagam uma vez só', () => {
  zerar();
  let dia = '2026-12-24';
  for (let i = 0; i < 200; i++) {
    const m = L.missoesDoDia(dia);
    assert.equal(new Set(m.map((x) => x.id)).size, 3);
    for (const x of m) assert.ok(L.missao(x.id).texto(x.meta, x.extra).length > 5);
    dia = L.somarDias(dia, 1);
  }
  const { dia: hoje } = E.missoes();
  const palavras = { palavra: { n: 'palavra' }, letroca: {}, combo: { combo: 99 }, bonus: {}, estrela: {}, pontos: { pontos: 9999 }, rodada: {}, diario: {} };
  assert.equal(E.pegarMissao('dia', 0), null);
  hoje.forEach((x) => { for (let i = 0; i < x.meta; i++) E.evento(x.def.evento, { ...palavras[x.def.evento], n: (x.extra || 'p') + (x.id === 'quatro' ? 'ato' : 'alavra') }); });
  assert.equal(E.pegarMissao('bau', 0), null);
  for (let i = 0; i < 3; i++) { assert.ok(E.pegarMissao('dia', i), hoje[i].texto); assert.equal(E.pegarMissao('dia', i), null); }
  const antes = E.s.sementes;
  assert.ok(E.pegarMissao('bau', 0));
  assert.ok(E.s.sementes >= antes + L.RECOMPENSA_BAU.sementes);
  assert.equal(E.pegarMissao('bau', 0), null);
});

test('jornada destrava em ordem', () => {
  zerar();
  assert.ok(E.faseAberta('praia', 0) && !E.faseAberta('praia', 1) && !E.faseAberta('floresta', 0));
  for (let i = 0; i < 12; i++) E.s.fases['praia-' + i] = { e: 1 };
  assert.ok(E.faseAberta('floresta', 0));
  assert.deepEqual(E.proximaFase(), { mundo: 'floresta', fase: 0 });
  assert.equal(E.resumo().mundos, 1);
});

test('sequência de dias', () => {
  zerar();
  E.s.sequencia = { dias: 4, ultimo: L.somarDias(L.diaDe(), -1) };
  E.marcarDia(); E.marcarDia();
  assert.equal(E.sequenciaAtual(), 5);
  E.s.sequencia.ultimo = L.somarDias(L.diaDe(), -2);
  assert.equal(E.sequenciaAtual(), 0);
});

test('medalhas pagam uma vez por grau', () => {
  zerar();
  E.s.stats.palavras = 600;
  const antes = E.s.sementes;
  E.conferirMedalhas();
  assert.equal(E.s.medalhas.palavras, 2);
  assert.equal(E.s.sementes, antes + 20 + 50);
  E.conferirMedalhas();
  assert.equal(E.s.sementes, antes + 70);
});

test('código de progresso vai e volta, e recusa lixo', () => {
  zerar();
  E.s.nome = 'João da Conceição'; E.s.xp = 777;
  const c = E.exportar();
  zerar();
  assert.equal(E.importar('qualquer coisa'), false);
  assert.equal(E.importar('LETROCA1.!!!'), false);
  assert.equal(E.s.xp, 0);
  assert.ok(E.importar(c.slice(0, 20) + '\n' + c.slice(20)));
  assert.equal(E.s.nome, 'João da Conceição');
  assert.equal(E.s.xp, 777);
});

test('progresso salvo com dados estranhos não derruba o jogo', () => {
  E.trocar({ xp: 'muito', stats: null, loja: { peca: 'ouro' }, ajustes: 3 });
  assert.equal(E.s.xp, 0);
  assert.equal(E.s.loja.peca, 'ouro');
  assert.equal(E.s.stats.palavras, 0);
  assert.equal(E.s.ajustes.sons, 0.8);
});

test('progresso adulterado não carrega HTML para as telas', () => {
  const mau = '"><img src=x onerror=alert(1)>';
  const p = { e: mau, a: [mau, 'por'], b: [mau], r: mau, d: { [mau]: [0], por: [mau, 1] }, p: mau, palavra: mau, tempo: mau };
  zerar();
  const c = 'LETROCA1.' + btoa(JSON.stringify({ v: 1, xp: 5, sementes: mau, fases: { 'praia-0': p, [mau]: p }, diarios: { [mau]: p }, andamento: { relogio: p, treino: { ...p, palavra: 'praia' } }, recordes: { relogio: mau }, stats: { palavras: mau }, sequencia: { dias: mau, ultimo: mau }, missoes: { dia: mau, prog: [mau], semana: mau }, medalhas: { [mau]: 1, palavras: mau }, loja: { pecas: [mau], peca: mau, acessorio: mau }, ajustes: { sons: mau, musica: 0.6 }, ultima: { modo: 'jornada', mundo: mau, fase: mau } }));
  assert.ok(E.importar(c));
  assert.ok(!JSON.stringify(E.s).includes('<'));
  assert.deepEqual(E.s.fases['praia-0'].a, ['por']);
  assert.deepEqual(E.s.fases['praia-0'].d, { por: [1] });
  assert.deepEqual(Object.keys(E.s.andamento), ['treino']);
  assert.equal(E.s.ultima, null);
});

test('salvar e reler não perde nada', () => {
  zerar();
  E.s.fases['praia-0'] = { e: 2, a: ['por'], b: ['tro'], r: ['pro'], d: { opor: [0, 2] }, p: 90, dicas: 1, rep: 2, m: 1, t: 33.5 };
  E.s.andamento.relogio = { e: 1, a: [], b: [], r: [], d: {}, p: 3, dicas: 0, rep: 0, m: 0, t: 0, palavra: 'praia', usadas: ['praia'], tamanho: 5, rodada: 3, total: 700, tempo: 41.5, xp: 12, sementes: 4 };
  E.s.ultima = { modo: 'jornada', mundo: 'praia', fase: 0 };
  E.s.missoes.prog = [4, 0, 1];
  const antes = JSON.parse(JSON.stringify({ ...E.s, em: 0 }));
  assert.ok(E.importar(E.exportar()));
  assert.deepEqual({ ...E.s, em: 0 }, antes);
});
