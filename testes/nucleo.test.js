// Rode com: node --test testes/*.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const guardado = {};
globalThis.localStorage = { getItem: (k) => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = v; } };
for (const f of ['dados/palavras.js', 'dados/fases.js', 'dados/descricoes.js', 'js/nucleo.js', 'js/conteudo.js', 'js/desafios.js', 'js/musicas.js', 'js/estado.js'])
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
  assert.deepEqual(t.palavras, ['por', 'pro', 'top', 'opor', 'topo', 'toro', 'porto', 'potro']);
  assert.deepEqual(t.grupos.map((g) => [g.tamanho, g.palavras.length]), [[3, 3], [4, 3], [5, 2]]);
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

test('jornada: as palavras crescem ao longo de cada mundo, até 10 letras', () => {
  let chefao = 0;
  for (const m of L.MUNDOS) {
    const t = L.jornada[m.id].map((w) => w.length);
    assert.ok(t.every((n, i) => !i || (n >= t[i - 1] && n <= t[i - 1] + 1)), `encolheu ou pulou um tamanho em ${m.id}: ${t}`);
    assert.ok(t.every((n, i) => i < 4 || n > t[i - 4]), `mais de 4 fases seguidas do mesmo tamanho em ${m.id}: ${t}`);
    assert.ok(t[11] > t[10], `${m.id}: ${t}`);
    assert.ok(t[11] >= chefao && t[11] <= 10, `${m.id}: ${t}`);
    chefao = t[11];
  }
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

test('revezamento: as palavras curtas variam de uma fase para outra, sem esvaziar o quadro', () => {
  const fases = L.MUNDOS.flatMap((m) => L.jornada[m.id].map((chave, i) => ({ chave, onde: `${m.id} ${i + 1}`, ...L.montarFase(m.id, i) })));
  const vezes = {};
  for (const { tab, desafio: d, chave, onde } of fases) {
    const inteiro = L.montarTabuleiro(chave, tab.minimo);
    for (const k of [3, 4]) {
      const cabem = inteiro.palavras.filter((n) => n.length === k), ficaram = cabem.filter((n) => tab.conjunto.has(n));
      assert.ok(ficaram.length >= Math.min(cabem.length, Math.max(4, cabem.length / 2)), `${onde} ${k}`);
      if (k === 3) for (const n of ficaram) vezes[n] = (vezes[n] || 0) + 1;
    }
    // Só descansa palavra curta, e quem descansa vale como bônus.
    for (const n of inteiro.palavras.filter((n) => !tab.conjunto.has(n))) {
      assert.ok(n.length < 5 && d.tipo !== 'gemeas', `${onde} ${n}`);
      assert.equal(L.avaliar(tab, n, [], []), 'bonus', `${onde} ${n}`);
    }
  }
  assert.ok(Math.max(...Object.values(vezes)) <= 10, JSON.stringify(vezes)); // já houve palavra em 21 das 96
  assert.ok(Object.keys(vezes).length >= 150);
  // Nos outros modos o quadro sai sempre igual para as mesmas letras.
  for (const p of ['porto', 'jacare', 'semente', 'universo']) assert.deepEqual(L.montarLivre(p).tab.palavras, L.montarLivre(p).tab.palavras);
});

// Todas as fases de um tipo, já montadas.
const fasesDe = (tipo) => L.MUNDOS.flatMap((m) => L.jornada[m.id].map((chave, i) => ({ chave, onde: `${m.id} ${i + 1}`, ...L.montarFase(m.id, i) }))).filter((f) => f.desafio.tipo === tipo);
const vazia = (a = [], r = []) => ({ a, r, b: [], d: {}, t: 0 });
const emOrdem = (letras) => [...letras].sort().join('');

test('curinga: cada palavra a mais pede uma letra só, e o resto não paga', () => {
  for (const { tab, desafio: d, chave, onde } of fasesDe('curinga')) {
    assert.equal(d.curingas.length, 5, onde);
    assert.ok(chave.length < 8, onde); // com a peça a mais, a mesa vai até 8
    assert.equal(L.mesa(d, tab, vazia()), chave + '*', onde);
    for (const n of tab.palavras) assert.equal(L.descobertas(n, chave).length, d.curingas.includes(n) ? 1 : 0, `${onde} ${n}`);
    for (const n of d.curingas) {
      const [i] = L.descobertas(n, chave), escrito = n.slice(0, i) + '*' + n.slice(i + 1);
      assert.equal(L.avaliar(tab, n, [], []), 'alvo', n);
      assert.ok(tab.conjunto.has(L.resolverCuringa(tab, escrito, [], [])), escrito);
    }
    const fora = L.quaseCabem(chave, 3, 6).find((n) => !tab.conjunto.has(n));
    if (fora) assert.equal(L.avaliar(tab, fora, [], []), 'fora', fora);
  }
});

test('visita e intrusa: a letra chega ou sai na hora, sem prender ninguém', () => {
  for (const { tab, desafio: d, chave, onde } of fasesDe('visita')) {
    assert.ok(chave.length < 8, onde);
    const antes = tab.palavras.filter((n) => L.cabe(n, chave));
    assert.ok(antes.length >= d.chega && antes.length < tab.palavras.length, onde);
    assert.equal(emOrdem(L.mesa(d, tab, vazia(antes.slice(0, d.chega - 1)))), emOrdem(chave), onde);
    assert.equal(emOrdem(L.mesa(d, tab, vazia(antes.slice(1, d.chega), antes.slice(0, 1)))), emOrdem(chave + d.letra), onde);
    assert.equal(L.avaliar(tab, chave, [], []), 'letroca', onde);
  }
  for (const { tab, desafio: d, chave, onde } of fasesDe('intrusa')) {
    assert.ok(chave.length < 8 && tab.palavras.every((n) => !n.includes(d.letra) && L.cabe(n, chave)), onde);
    assert.equal(emOrdem(L.mesa(d, tab, vazia())), emOrdem(chave + d.letra), onde);
    assert.equal(emOrdem(L.mesa(d, tab, vazia(tab.palavras.slice(0, d.sai)))), emOrdem(chave), onde);
  }
});

test('faxina: só sai letra que não serve para o que falta', () => {
  for (const { tab, desafio: d, onde } of fasesDe('faxina')) {
    let saiu = false;
    for (let k = 0; k < tab.palavras.length; k++) {
      const achadas = tab.palavras.slice(-k || tab.palavras.length), mesa = L.mesa(d, tab, vazia(achadas));
      for (const n of tab.palavras) if (!achadas.includes(n)) assert.ok(L.cabe(n, mesa), `${onde} ${n}`);
      saiu ||= mesa.length < tab.letras.length;
    }
    assert.ok(saiu, onde);
    assert.equal(L.mesa(d, tab, vazia(tab.palavras)), '', onde);
  }
  assert.equal(L.arrumarMesa('rapia', 'praiad'), 'rapiad');
  assert.equal(L.arrumarMesa('rapia', 'pia'), 'api');
});

test('pistas: vogais, cores, cofre, gêmeas e bingo', () => {
  for (const { tab, desafio: d, onde } of fasesDe('vogais')) for (const n of tab.palavras) assert.ok(L.entregues(d, n, vazia()).length < n.length, `${onde} ${n}`);
  for (const { tab, desafio: d, onde } of fasesDe('cores')) {
    assert.ok([...tab.letras].every((l) => [0, 1, 2].includes(d.cores[l])), onde);
    assert.equal(new Set(Object.values(d.cores)).size, 3, onde);
  }
  for (const { tab, desafio: d, chave, onde } of fasesDe('cofre')) {
    assert.equal(L.entregues(d, chave, vazia()).length, 0, onde);
    assert.ok(L.abertasDoCofre(chave, tab.palavras.filter((n) => n !== chave)).length >= 3, onde);
    assert.ok(!L.cumpriuDesafio(d, vazia(), {}) && L.cumpriuDesafio(d, vazia([chave]), {}), onde);
  }
  for (const { desafio: d, onde } of fasesDe('gemeas')) {
    assert.ok(d.meta === 3 && d.familias.every((f) => new Set(f.map(emOrdem)).size === 1), onde);
    assert.ok(!L.cumpriuDesafio(d, vazia(d.familias.map((f) => f[0])), {}) && L.cumpriuDesafio(d, vazia(d.familias.slice(0, 3).flat()), {}), onde);
  }
  for (const { tab, desafio: d, onde } of fasesDe('bingo')) {
    const uma = tab.grupos.map((g) => g.palavras[0]);
    assert.ok(d.meta >= 4 && L.cumpriuDesafio(d, vazia(uma), {}) && !L.cumpriuDesafio(d, vazia(uma.slice(1)), {}), onde);
  }
});

test('quadro grande já abre com letras: mais palavras, mais letras, e nenhuma completa', () => {
  const quadros = L.MUNDOS.flatMap((m) => L.jornada[m.id].map((_, i) => [`${m.id} ${i + 1}`, () => L.montarFase(m.id, i)]));
  for (const p of ['porto', 'jacare', 'semente', 'cavaquinho', 'universo']) quadros.push([p, () => L.montarLivre(p)]);
  for (const [onde, montar] of quadros) {
    const { tab, desafio: d } = montar(), t = tab.palavras.length, com = tab.palavras.filter((n) => d.presentes[n]);
    assert.deepEqual(montar().desafio.presentes, d.presentes, onde);
    const jaDa = ['iniciais', 'finais', 'vogais'].includes(d.tipo), esperado = t < 12 || jaDa ? 0 : t < 18 ? Math.floor(t / 2) : t;
    assert.ok(Math.abs(com.length - esperado) <= (d.tipo === 'cofre' ? 1 : 0), `${onde}: ${com.length} de ${t}`);
    for (const n of com) {
      const casas = d.presentes[n];
      assert.equal(new Set(casas).size, t >= 30 && n.length >= 5 ? 2 : 1, `${onde} ${n}`);
      assert.ok(casas.length < n.length && casas.every((i) => i >= 0 && i < n.length), `${onde} ${n}`);
      if (d.curingas?.includes(n)) assert.ok(!casas.includes(L.descobertas(n, tab.letras)[0]), `${onde} ${n}`);
      // Quem já tinha todas as outras letras abertas não ganha a palavra pronta.
      const outras = [...n].map((_, i) => i).filter((i) => !casas.includes(i));
      assert.deepEqual(L.entregues(d, n, { ...vazia(), d: { [n]: outras } }), [], `${onde} ${n}`);
      assert.deepEqual(L.entregues(d, n, vazia()), casas, `${onde} ${n}`);
    }
  }
});

test('sementes: toda palavra do quadro rende, e a letroca rende mais', () => {
  assert.deepEqual(['sol', 'casa', 'praia', 'sereia', 'piscina'].map((n) => L.sementesDaPalavra(n, 'alvo')), [1, 1, 2, 2, 3]);
  assert.ok(L.sementesDaPalavra('porto', 'letroca') > L.sementesDaPalavra('piscina', 'alvo'));
  // Um quadro da Jornada paga várias dicas.
  for (const m of L.MUNDOS) for (let i = 0; i < L.FASES_POR_MUNDO; i++) assert.ok(L.montarFase(m.id, i).tab.palavras.length >= L.PRECO_DICA.letras * 2, `${m.id} ${i + 1}`);
});

test('raspadinha: três raspadas e mais uma por palavra, sem completar nenhuma', () => {
  for (const { tab, desafio: d, onde } of fasesDe('raspadinha')) {
    assert.ok(tab.palavras.every((n) => d.prata[n] >= 0 && d.prata[n] < n.length && !d.presentes[n]?.includes(d.prata[n])), onde);
    assert.equal(new Set(d.premiadas.filter((n) => tab.conjunto.has(n))).size, 3, onde);
    const [n, outra] = tab.palavras, i = d.prata[n], g = vazia();
    assert.equal(L.raspadas(d, g), 3, onde);
    assert.equal(L.prataDe(d, n, []), i, onde);
    g.d[n] = [i];
    assert.equal(L.prataDe(d, n, [i]), -1, onde);
    assert.equal(L.raspadas(d, g), 2, onde);
    assert.equal(L.raspadas(d, { ...g, a: [outra] }), 3, onde);
    assert.equal(L.raspadas(d, { ...g, d: Object.fromEntries(tab.palavras.map((x) => [x, [d.prata[x]]])) }), 0, onde);
    assert.equal(L.prataDe(d, n, [...n].map((_, k) => k).filter((k) => k !== i)), -1, onde); // só faltava ela
  }
  assert.equal(L.prataDe({ tipo: 'classica' }, 'porto', []), -1);
});

test('neblina, golpes e surpresas', () => {
  const t = L.montarTabuleiro('canoa'), g = { a: [], r: [], d: {} };
  assert.equal(L.semNeblina(t, g).size, 0);
  assert.equal(L.semNeblina(t, { ...g, a: [t.palavras[0]] }).size, 3);
  assert.deepEqual([...L.semNeblina(t, { ...g, d: { canoa: [1] } })], ['canoa']);
  assert.equal(L.semNeblina(t, { ...g, a: t.palavras }).size, t.palavras.length);
  assert.ok(L.golpe('siri', 8) > L.golpe('sol', 8) && L.golpe('siri', 4) > L.golpe('siri', 5));
  for (let i = 0; i < 50; i++) assert.notEqual(L.sortearSurpresa(true), 'sementes');
});

test('dica das letras: espalha, não repete e nunca completa uma palavra', () => {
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
  assert.deepEqual([6, 11, 12, 17, 18, 29, 30, 57].map(L.letrasDaDica), [3, 3, 5, 5, 7, 7, 9, 9]);
});

test('charada: toda palavra da Jornada tem descrição, que não entrega a resposta', () => {
  for (const m of L.MUNDOS) for (let i = 0; i < L.FASES_POR_MUNDO; i++) for (const n of L.montarFase(m.id, i).tab.palavras) assert.ok(L.descrever(n), `${m.id} ${i + 1} ${n}`);
  const vistas = new Set();
  for (const linha of LETROCA_DESCRICOES.trim().split(/\r?\n/)) {
    const [p, texto] = linha.split('|'), n = L.normalizar(p);
    assert.ok(!vistas.has(n), 'repetida: ' + p);
    vistas.add(n);
    assert.equal(L.escrever(n), p);
    assert.ok(texto.length > 5 && texto.length <= 62 && !/[<>&]/.test(texto), linha);
    // Nem a palavra, nem o singular ou o plural dela.
    for (const t of texto.split(/[^\p{L}]+/u).filter(Boolean).map(L.normalizar)) assert.ok(t !== n && t !== n + 's' && t + 's' !== n, linha);
  }
  assert.equal(L.descrever('xyz'), '');
});

test('sorteios: toda palavra-chave rende um tabuleiro de tamanho razoável', () => {
  for (const n of L.TAMANHOS_TREINO) for (const w of LETROCA_FASES.sorteio[n].split(' ')) {
    const t = L.montarLivre(w).tab;
    assert.ok(w.length === n && t.conjunto.has(w) && t.palavras.length >= 6 && t.palavras.length <= 60, `${w}: ${t.palavras.length}`);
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
  for (let n = 4; n <= 10; n++) assert.ok(L.pontuar('a'.repeat(n), 'alvo', 1) > L.pontuar('a'.repeat(n - 1), 'alvo', 1) && L.golpe('a'.repeat(n), 11) > L.golpe('a'.repeat(n - 1), 11), n);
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

test('progresso salvo com dados estranhos não derruba o jogo', () => {
  E.trocar({ xp: 'muito', stats: null, loja: { peca: 'ouro' }, ajustes: 3 });
  assert.equal(E.s.xp, 0);
  assert.equal(E.s.loja.peca, 'ouro');
  assert.equal(E.s.stats.palavras, 0);
  assert.equal(E.s.ajustes.sons, 0.8);
});

test('o Lero já vem falando, mas quem desligou a voz continua sem ela', () => {
  zerar();
  E.reler();
  assert.equal(E.s.ajustes.fala, true);
  E.s.ajustes.fala = false;
  E.salvar();
  E.reler();
  assert.equal(E.s.ajustes.fala, false);
});

test('progresso adulterado não carrega HTML para as telas', () => {
  const mau = '"><img src=x onerror=alert(1)>';
  const p = { e: mau, a: [mau, 'por'], b: [mau], r: mau, c: [mau, 'pro'], d: { [mau]: [0], por: [mau, 1] }, p: mau, palavra: mau, tempo: mau };
  zerar();
  guardado['letroca:v1'] = JSON.stringify({ v: 1, xp: 5, sementes: mau, fases: { 'praia-0': p, [mau]: p }, diarios: { [mau]: p }, andamento: { relogio: p, treino: { ...p, palavra: 'praia' } }, recordes: { relogio: mau }, stats: { palavras: mau }, sequencia: { dias: mau, ultimo: mau }, missoes: { dia: mau, prog: [mau], semana: mau }, medalhas: { [mau]: 1, palavras: mau }, loja: { pecas: [mau], peca: mau, acessorio: mau }, ajustes: { sons: mau, musica: 0.6, faixa: mau }, ultima: { modo: 'jornada', mundo: mau, fase: mau } });
  E.reler();
  assert.ok(!JSON.stringify(E.s).includes('<'));
  assert.equal(E.s.ajustes.faixa, 'variar');
  assert.equal(E.s.ajustes.musica, 0.6);
  assert.deepEqual(E.s.fases['praia-0'].a, ['por']);
  assert.deepEqual(E.s.fases['praia-0'].c, ['pro']);
  assert.deepEqual(E.s.fases['praia-0'].d, { por: [1] });
  assert.deepEqual(Object.keys(E.s.andamento), ['treino']);
  assert.equal(E.s.ultima, null);
});

test('salvar e reler não perde nada', () => {
  zerar();
  E.s.fases['praia-0'] = { e: 2, a: ['por'], b: ['tro'], r: ['pro'], c: ['opor'], d: { opor: [0, 2] }, p: 90, dicas: 1, rep: 2, m: 1, t: 33.5 };
  E.s.fases['espaco-11'] = { e: 1, a: ['cintilante'], b: [], r: [], c: ['tecla'], d: { cintilante: [0, 9] }, p: 600, dicas: 2, rep: 0, m: 0, t: 0 };
  E.s.andamento.relogio = { e: 1, a: [], b: [], r: [], c: [], d: {}, p: 3, dicas: 0, rep: 0, m: 0, t: 0, palavra: 'praia', usadas: ['praia'], tamanho: 5, rodada: 3, total: 700, tempo: 41.5, xp: 12, sementes: 4 };
  E.s.ultima = { modo: 'jornada', mundo: 'praia', fase: 0 };
  E.s.missoes.prog = [4, 0, 1];
  const antes = JSON.parse(JSON.stringify({ ...E.s, em: 0 }));
  E.salvar();
  E.reler();
  assert.deepEqual({ ...E.s, em: 0 }, antes);
});

// ---------- Mescla entre aparelhos ----------
const copia = (x) => JSON.parse(JSON.stringify(x));
const aparelho = (mexer) => { zerar(); mexer(E.s); return copia(E.s); };

test('mescla: fica o melhor de cada aparelho', () => {
  const a = aparelho((s) => { s.em = 10; s.xp = 500; s.fases['praia-0'] = { e: 3, a: ['por', 'pro'], p: 90 }; s.fases['praia-1'] = { e: 1 }; s.medalhas = { palavras: 1 }; s.stats.palavras = 50; s.loja = { pecas: ['marfim', 'ouro'], peca: 'ouro' }; s.ajustes.sons = 0.1; });
  const b = aparelho((s) => { s.em = 20; s.nome = 'Ana'; s.xp = 300; s.fases['praia-0'] = { e: 1, a: ['opor'], r: ['por'], p: 40 }; s.fases['praia-2'] = { e: 2 }; s.medalhas = { palavras: 2 }; s.stats.letrocas = 4; s.recordes.relogio = 900; });
  const j = L.juntar(a, b);
  assert.equal(j.xp, 500);
  assert.equal(j.nome, 'Ana');
  assert.equal(j.fases['praia-0'].e, 3);
  assert.deepEqual([...j.fases['praia-0'].a].sort(), ['opor', 'por', 'pro']);
  assert.deepEqual(j.fases['praia-0'].r, [], 'palavra achada não conta também como revelada');
  assert.equal(j.fases['praia-1'].e, 1);
  assert.equal(j.fases['praia-2'].e, 2);
  assert.deepEqual([j.medalhas.palavras, j.stats.palavras, j.stats.letrocas, j.recordes.relogio], [2, 50, 4, 900]);
  assert.ok(j.loja.pecas.includes('ouro'));
  assert.equal(j.loja.peca, 'marfim', 'em uso: a de quem jogou por último');
  assert.equal(j.ajustes.sons, 0.1, 'ajuste é de cada aparelho');
});

test('mescla: os dois lados chegam ao mesmo resultado, e repetir não muda nada', () => {
  const a = aparelho((s) => { s.em = 10; s.xp = 5; s.sementes = 90; s.gastas = 10; s.fases['praia-0'] = { e: 1, a: ['por', 'topo'], d: { opor: [1] } }; s.sequencia = { dias: 3, ultimo: '2026-12-20' }; s.missoes.dia = '2026-12-20'; s.missoes.prog = [3, 0, 1]; });
  const b = aparelho((s) => { s.em = 20; s.xp = 9; s.sementes = 20; s.gastas = 60; s.fases['praia-0'] = { e: 1, a: ['pro', 'porto'], d: { opor: [0], topo: [2] } }; s.sequencia = { dias: 1, ultimo: '2026-12-21' }; s.missoes.dia = '2026-12-20'; s.missoes.prog = [1, 2, 0]; });
  const nuvem = L.juntar(a, b);
  assert.ok(L.mesmoProgresso(L.juntar(b, nuvem), nuvem));
  assert.ok(L.mesmoProgresso(L.juntar(a, nuvem), nuvem));
  assert.ok(L.mesmoProgresso(L.juntar(nuvem, nuvem), nuvem));
  assert.deepEqual(nuvem.missoes.prog, [3, 2, 1]);
  assert.deepEqual(nuvem.sequencia, { dias: 4, ultimo: '2026-12-21' });
});

test('mescla: semente gasta não volta, e semente ganha não se perde', () => {
  const nuvem = aparelho((s) => { s.sementes = 100; });
  E.trocar(nuvem);
  assert.ok(E.gastar(70));
  assert.equal(L.juntar(E.s, nuvem).sementes, 30);
  E.ganhar({ sementes: 5 });
  assert.equal(L.juntar(E.s, nuvem).sementes, 35);
  // Outro aparelho ganhou enquanto este gastava.
  const outro = copia(nuvem);
  outro.sementes = 120;
  assert.equal(L.juntar(E.s, outro).sementes, 50);
});

test('mescla: fase recomeçada continua recomeçada, com as estrelas', () => {
  const antes = aparelho((s) => { s.em = 10; s.fases['praia-0'] = { e: 3, a: ['por', 'pro'], p: 90, m: 1 }; });
  const depois = aparelho((s) => { s.em = 5; s.fases['praia-0'] = { e: 0, a: ['por'], rep: 1 }; });
  for (const j of [L.juntar(antes, depois), L.juntar(depois, antes)]) {
    assert.deepEqual(j.fases['praia-0'].a, ['por']);
    assert.deepEqual([j.fases['praia-0'].e, j.fases['praia-0'].m, j.fases['praia-0'].rep], [3, 1, 1]);
  }
});

test('mescla: dias seguidos com buraco no meio valem os mais recentes', () => {
  const com = (dias, ultimo) => aparelho((s) => { s.sequencia = { dias, ultimo }; });
  assert.deepEqual(L.juntar(com(30, '2026-12-01'), com(2, '2026-12-21')).sequencia, { dias: 2, ultimo: '2026-12-21' });
  assert.deepEqual(L.juntar(com(5, '2026-12-20'), com(8, '2026-12-21')).sequencia, { dias: 8, ultimo: '2026-12-21' });
  assert.deepEqual(L.juntar(com(0, ''), com(2, '2026-12-21')).sequencia, { dias: 2, ultimo: '2026-12-21' });
});

test('mescla: apagar na conta vale para todos; fora dela, a nuvem traz de volta', () => {
  const nuvem = aparelho((s) => { s.xp = 900; s.fases['praia-0'] = { e: 3 }; });
  E.trocar(nuvem);
  E.apagar();
  assert.equal(L.juntar(E.s, nuvem).xp, 900);
  E.apagar(true);
  const apagado = copia(E.s);
  assert.equal(L.juntar(apagado, nuvem).xp, 0);
  assert.equal(L.juntar(nuvem, apagado).xp, 0);
  // Aparelho que nunca esteve na conta não perde o que jogou.
  assert.equal(L.juntar(nuvem, apagado, true).xp, 900);
});

test('mescla: nuvem estragada ou vazia não derruba nem apaga', () => {
  const a = aparelho((s) => { s.xp = 50; s.sequencia = { dias: 2, ultimo: '2026-12-21' }; });
  for (const lixo of [{}, [], { xp: '<b>', fases: 3, sequencia: { dias: 1e300, ultimo: '9999-99-99' }, missoes: null }]) assert.equal(L.juntar(a, lixo).xp, 50);
});

test('salvar sem mudança não finge que jogou agora', () => {
  zerar();
  E.salvar();
  assert.equal(E.s.em, 0);
  E.s.xp = 1;
  E.salvar();
  assert.ok(E.s.em > 0);
});

test('músicas: sete calmas e quatro animadas, com padrões do tamanho do compasso', () => {
  assert.equal(new Set(L.MUSICAS.map((m) => m.id)).size, 11);
  assert.equal(L.MUSICAS.filter((m) => m.animada).length, 4);
  L.MUSICAS.forEach((m, i) => assert.ok(!m.animada || !L.MUSICAS[(i + 1) % 11].animada, 'duas animadas seguidas: ' + m.id));
  for (const m of L.MUSICAS) {
    for (const c of m.camadas) for (const p of c.padroes) assert.match(p, new RegExp(`^[rqxbf0-7.]{${m.tempos * 2}}$`), m.id);
    for (const f of m.melodia.frases) assert.match(f, new RegExp(`^[x.]{${m.tempos * 4}}$`), m.id);
  }
});

test('músicas: a melodia nunca arranha o acorde, e o mesmo compasso sai sempre igual', () => {
  const semitom = (a, b) => [1, 11].includes((((a - b) % 12) + 12) % 12);
  for (const m of L.MUSICAS) for (let n = 0; n < m.acordes.length * 9; n++) {
    const { dura, notas } = L.comporCompasso(m, n), sem = L.comporCompasso({ ...m, melodia: { ...m.melodia, frases: ['.'.repeat(m.tempos * 4)] } }, n).notas;
    assert.deepEqual(L.comporCompasso(m, n), { dura, notas });
    const solo = notas.slice(sem.length);
    for (const x of notas) assert.ok(x.midi >= 40 && x.midi <= 100 && x.em >= 0 && x.em < dura && x.dura > 0 && x.forca > 0 && x.forca < 1, `${m.id} ${n}`);
    for (const x of solo) for (const y of sem.filter((s) => !['chocalho', 'bumbo'].includes(s.inst))) assert.ok(!semitom(x.midi, y.midi), `${m.id}, compasso ${n}: ${x.midi} com ${y.midi}`);
  }
});

test('ajuste da música é guardado, e música que não existe volta a variar', () => {
  zerar();
  Object.assign(E.s.ajustes, { musica: 0, faixa: 'chuva' });
  E.salvar();
  E.reler();
  assert.equal(E.s.ajustes.musica, 0);
  assert.equal(E.s.ajustes.faixa, 'chuva');
  E.trocar({ ajustes: { faixa: 'samba' } });
  assert.equal(E.s.ajustes.faixa, 'variar');
});
