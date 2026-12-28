// As músicas do jogo: acordes, padrões e melodia. Aqui só se decide quais notas tocar; quem toca é js/som.js.
(function () {
  const L = Letroca;

  // Notas de cada acorde, em semitons a partir da raiz. Não há duas vizinhas de semitom, para nada arranhar.
  const ACORDES = { M9: [2, 4, 7, 11], 6: [2, 4, 7, 9], m7: [0, 3, 7, 10], sus: [2, 5, 7, 10] };
  const PENTA = [0, 2, 4, 7, 9];
  const DO = 0, RE = 2, SOL = 7;

  // Um caractere por colcheia: r é o baixo na raiz, q o baixo na quinta, x o acorde inteiro,
  // 0 a 3 as notas do acorde, da grave para a aguda, e 4 a 7 as mesmas uma oitava acima.
  // `acordes`: [semitons acima do tom, tipo], um por compasso. `padroes` se revezam a cada compasso.
  // Na percussão, b é batida forte e f é fraca. `suingue` atrasa o contratempo, em fração de colcheia.
  // `volume` iguala todas ao ouvido. A ordem é a de tocar no modo "variar": as animadas ficam no meio das calmas.
  // `frases` são ritmos de melodia, de dois compassos. Os tons são só dó, ré e sol, que combinam com os efeitos.
  L.MUSICAS = [
    {
      id: 'rede', nome: 'Rede na varanda', tom: SOL, bpm: 70, tempos: 4, volume: 1,
      acordes: [[0, '6'], [9, 'm7'], [2, 'm7'], [7, 'sus'], [4, 'm7'], [9, 'm7'], [2, 'm7'], [7, 'sus']],
      camadas: [{ inst: 'violao', padroes: ['r..x..x.', 'r.x..x..'], forca: 0.5, tempos: 1.5 }],
      melodia: { inst: 'flauta', piso: 69, forca: 0.32, frases: ['..x.x.x...x.....', 'x...x.x.x.......', '..x...x.x.......'] },
    },
    {
      id: 'bicicleta', nome: 'Passeio de bicicleta', animada: true, tom: SOL, bpm: 108, suingue: 0.22, tempos: 4, volume: 1.25,
      acordes: [[0, '6'], [9, 'm7'], [2, 'm7'], [7, 'sus'], [0, '6'], [4, 'm7'], [5, 'M9'], [7, 'sus']],
      camadas: [
        { inst: 'violao', padroes: ['..x...x.', '..x..xx.'], forca: 0.42, tempos: 0.5 },
        { inst: 'baixo', padroes: ['r...q...', 'r...q.r.'], forca: 0.2, tempos: 1 },
        { inst: 'chocalho', padroes: ['f.b.f.bf'], forca: 0.22, tempos: 0.5 },
      ],
      melodia: { inst: 'marimba', piso: 72, forca: 0.5, frases: ['x.xx.x..x.......', '..x.xx.xx.......', 'x..x..x.x.x.....'] },
    },
    {
      id: 'mare', nome: 'Maré mansa', tom: RE, bpm: 58, tempos: 4, volume: 0.8, ambiente: 'ondas',
      acordes: [[0, 'M9'], [5, 'M9'], [0, 'M9'], [5, 'M9'], [9, 'm7'], [5, 'M9'], [2, 'm7'], [7, 'sus']],
      camadas: [
        { inst: 'coro', padroes: ['x.......'], forca: 0.3, tempos: 4 },
        { inst: 'piano', padroes: ['r.0.2.4.', 'r.1.3.5.'], forca: 0.42, tempos: 3 },
      ],
      melodia: { inst: 'piano', piso: 74, forca: 0.45, frases: ['....x...x.......', '..x.x...x.......', '....x.x.x.......'] },
    },
    {
      id: 'pipoca', nome: 'Pipoca na panela', animada: true, tom: DO, bpm: 114, tempos: 4, volume: 0.75,
      acordes: [[0, '6'], [5, 'M9'], [0, '6'], [7, 'sus'], [9, 'm7'], [5, 'M9'], [2, 'm7'], [7, 'sus']],
      camadas: [
        { inst: 'marimba', padroes: ['02.13.2.', '0.21.32.'], forca: 0.32, tempos: 0.5 },
        { inst: 'baixo', padroes: ['r...r...', 'r...q...'], forca: 0.32, tempos: 1 },
        { inst: 'bumbo', padroes: ['b...f...'], forca: 0.3, tempos: 0.5 },
      ],
      melodia: { inst: 'piano', piso: 72, forca: 0.5, frases: ['x.x.xx..x.......', '..xx.x.xx.......', 'x..xx.x...x.....'] },
    },
    {
      id: 'chuva', nome: 'Chuva no telhado', tom: DO, bpm: 62, tempos: 4, volume: 0.8, ambiente: 'chuva',
      acordes: [[5, 'M9'], [4, 'm7'], [2, 'm7'], [0, 'M9'], [5, 'M9'], [4, 'm7'], [9, 'm7'], [7, 'sus']],
      camadas: [
        { inst: 'piano', padroes: ['x.....x.', 'x...x...'], forca: 0.34, tempos: 2.5 },
        { inst: 'baixo', padroes: ['r.....q.', 'r.......'], forca: 0.36, tempos: 2.5 },
      ],
      melodia: { inst: 'piano', piso: 72, forca: 0.45, frases: ['..x.x...x.x.....', '....x.x.x.......', 'x.....x.x.......'] },
    },
    {
      id: 'caixinha', nome: 'Caixinha de música', tom: SOL, bpm: 80, tempos: 3, volume: 1.7,
      acordes: [[0, '6'], [9, 'm7'], [5, 'M9'], [7, 'sus'], [0, '6'], [4, 'm7'], [5, 'M9'], [7, 'sus']],
      camadas: [
        { inst: 'caixinha', padroes: ['0.2.4.', '1.2.3.'], forca: 0.3, tempos: 2 },
        { inst: 'coro', padroes: ['x.....'], forca: 0.2, tempos: 3 },
      ],
      melodia: { inst: 'caixinha', piso: 79, forca: 0.42, frases: ['x...x.x.....', 'x.x.x.x.....', '..x.x.x.....'] },
    },
    {
      id: 'feira', nome: 'Feira de domingo', animada: true, tom: RE, bpm: 100, tempos: 4, volume: 1,
      acordes: [[0, '6'], [4, 'm7'], [5, 'M9'], [7, 'sus'], [9, 'm7'], [5, 'M9'], [2, 'm7'], [7, 'sus']],
      camadas: [
        { inst: 'violao', padroes: ['r.02q.13', 'r.13q.20'], forca: 0.42, tempos: 1 },
        { inst: 'chocalho', padroes: ['bffbffbf'], forca: 0.18, tempos: 0.5 },
        { inst: 'bumbo', padroes: ['b..f..b.'], forca: 0.26, tempos: 0.5 },
      ],
      melodia: { inst: 'flauta', piso: 72, forca: 0.3, frases: ['x..x..x.x.......', '..x.x.xx..x.....', 'x.x.x..x........'] },
    },
    {
      id: 'ceu', nome: 'Céu estrelado', tom: RE, bpm: 50, tempos: 4, volume: 1.1,
      acordes: [[0, 'M9'], [0, '6'], [9, 'm7'], [9, 'm7'], [5, 'M9'], [5, '6'], [2, 'm7'], [7, 'sus']],
      camadas: [
        { inst: 'coro', padroes: ['x.......'], forca: 0.42, tempos: 4 },
        { inst: 'baixo', padroes: ['r.......'], forca: 0.34, tempos: 4 },
        { inst: 'caixinha', padroes: ['...4....', '.....6..', '..5.....', '......7.'], forca: 0.2, tempos: 3 },
      ],
      melodia: { inst: 'piano', piso: 74, forca: 0.36, frases: ['..x...x.........', 'x...x...........', '....x...x.......'] },
    },
    {
      id: 'mata', nome: 'Mata serena', tom: DO, bpm: 74, tempos: 4, volume: 1.3,
      acordes: [[0, '6'], [0, '6'], [5, 'M9'], [5, 'M9'], [9, 'm7'], [9, 'm7'], [5, 'M9'], [7, 'sus']],
      camadas: [
        { inst: 'marimba', padroes: ['0.2.1.3.', '0..2..1.'], forca: 0.36, tempos: 1.5 },
        { inst: 'baixo', padroes: ['r.......', 'r...q...'], forca: 0.26, tempos: 2 },
      ],
      melodia: { inst: 'flauta', piso: 72, forca: 0.26, frases: ['x.....x.x.......', '....x.x.x.......', '..x.x...x.......'] },
    },
    {
      id: 'coco', nome: 'Água de coco', animada: true, tom: DO, bpm: 92, suingue: 0.12, tempos: 4, volume: 1.4,
      acordes: [[0, '6'], [0, '6'], [5, 'M9'], [7, 'sus'], [9, 'm7'], [4, 'm7'], [5, 'M9'], [7, 'sus']],
      camadas: [
        { inst: 'violao', padroes: ['..x...x.', '..x...xx'], forca: 0.4, tempos: 0.4 },
        { inst: 'baixo', padroes: ['r..r..q.', 'r..q..r.'], forca: 0.18, tempos: 1 },
        { inst: 'bumbo', padroes: ['....b...'], forca: 0.3, tempos: 0.5 },
        { inst: 'chocalho', padroes: ['f.f.f.f.'], forca: 0.2, tempos: 0.5 },
      ],
      melodia: { inst: 'marimba', piso: 72, forca: 0.5, frases: ['x..x..x.x.......', '..x.x..xx.......', '..x..xx...x.....'] },
    },
    {
      id: 'tarde', nome: 'Fim de tarde', tom: RE, bpm: 64, tempos: 4, volume: 1.2,
      acordes: [[0, 'M9'], [4, 'm7'], [9, 'm7'], [4, 'm7'], [5, 'M9'], [0, '6'], [2, 'm7'], [7, 'sus']],
      camadas: [{ inst: 'violao', padroes: ['r.0213.2', 'r.1.2.0.'], forca: 0.42, tempos: 2.5 }],
      melodia: { inst: 'piano', piso: 72, forca: 0.45, frases: ['..x.x.x.x.......', 'x...x.x.........', '....x...x.x.....'] },
    },
  ];
  L.musica = (id) => L.MUSICAS.find((m) => m.id === id);

  const resto = (a, b) => ((a % b) + b) % b;
  // A nota mais grave com esse nome a partir do piso. É o que faz um acorde andar pouco até o seguinte.
  const dobrar = (midi, piso) => piso + resto(midi - piso, 12);
  const acorde = (m, n) => {
    const [grau, tipo] = m.acordes[n % m.acordes.length], raiz = m.tom + grau;
    return { baixo: dobrar(raiz, 40), quinta: dobrar(raiz + 7, 40), vozes: ACORDES[tipo].map((i) => dobrar(raiz + i, 57)).sort((a, b) => a - b) };
  };
  // Leva a nota até a mais próxima que combina com o acorde. As de passagem podem sair dele, desde que não arranhem.
  const encaixar = (m, midi, { vozes, baixo }, firme) => {
    const longe = (x, y) => { const d = resto(x - y, 12); return Math.min(d, 12 - d); };
    const serve = (x) => ![...vozes, baixo].some((v) => longe(x, v) === 1) && (vozes.some((v) => longe(x, v) === 0) || (!firme && PENTA.includes(resto(x - m.tom, 12))));
    for (let k = 0; k < 7; k++) for (const x of [midi - k, midi + k]) if (serve(x)) return x;
    return vozes[3] + 12;
  };

  // Quatro frases de dois compassos, no desenho A A B A. A cada volta nasce outra melodia,
  // e uma volta em cada três fica só com o acompanhamento, para descansar o ouvido.
  const melodia = (m, volta) => {
    if (volta % 3 === 2) return [];
    const rng = L.sorteador(`música ${m.id} ${volta}`), { frases, piso } = m.melodia, colcheias = m.tempos * 2, notas = [];
    const um = (lista) => lista[Math.floor(rng() * lista.length)];
    const motivo = () => ({ ritmo: um(frases), inicio: 2 + Math.floor(rng() * 3), passos: Array.from({ length: 8 }, () => um([-2, -1, -1, 1, 1, 2])) });
    const grade = Array.from({ length: 18 }, (_, i) => piso + i).filter((x) => PENTA.includes(resto(x - m.tom, 12)));
    const a = motivo(), b = motivo();
    [a, a, b, a].forEach(({ ritmo, inicio, passos }, f) => {
      let pos = inicio;
      [...ritmo].forEach((c, i) => {
        if (c !== 'x') return;
        const prox = ritmo.indexOf('x', i + 1), dura = Math.min(6, (prox < 0 ? ritmo.length : prox) - i);
        const compasso = f * 2 + Math.floor(i / colcheias);
        notas.push({ compasso, em: i % colcheias, dura, midi: encaixar(m, grade[pos], acorde(m, compasso), dura > 2 || i % 4 === 0) });
        pos = Math.max(0, Math.min(grade.length - 1, pos + passos[i % 8]));
      });
    });
    return notas;
  };

  // Tudo o que soa no compasso n: tempos em segundos, a partir do começo dele. O mesmo n dá sempre as mesmas notas.
  L.comporCompasso = (m, n) => {
    const colcheia = 30 / m.bpm, a = acorde(m, n), rng = L.sorteador(`toque ${m.id} ${n}`), notas = [];
    const por = (inst, midi, em, dura, forca) => notas.push({ inst, midi, em: (em + (em % 2 >= 1 ? m.suingue || 0 : 0)) * colcheia + rng() * 0.012, dura: dura * colcheia, forca: forca * (0.85 + rng() * 0.15) });
    for (const c of m.camadas) [...c.padroes[n % c.padroes.length]].forEach((s, i) => {
      if (s === '.') return;
      const dura = c.tempos * 2;
      if (s === 'x') a.vozes.forEach((v, k) => por(c.inst, v, i + k * 0.03, dura, c.forca * 0.75));
      else if (s === 'b' || s === 'f') por(c.inst, 60, i, dura, s === 'b' ? c.forca : c.forca * 0.5);
      else por(c.inst, s === 'r' ? a.baixo : s === 'q' ? a.quinta : a.vozes[s % 4] + (s > 3 ? 12 : 0), i, dura, c.forca);
    });
    const { inst, forca } = m.melodia, total = m.acordes.length;
    for (const x of melodia(m, Math.floor(n / total))) if (x.compasso === n % total) por(inst, x.midi, x.em, x.dura, forca);
    return { dura: m.tempos * 2 * colcheia, notas };
  };
})();
