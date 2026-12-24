// Sons e música, tudo sintetizado na hora com Tone.js: nenhum arquivo de áudio.
// Violão, marimba e sino são amostras calculadas uma vez; a banda toca padrões em semicolcheias.
(function () {
  const L = Letroca;
  const T = globalThis.Tone;
  let pronto = false, iniciando = null;
  let I = {}, G = {}, passo = 0, faixa = null, faixaId = null, laco = null, pressa = false;

  // ---------- Amostras ----------
  const amostra = (dur, f) => {
    const sr = T.getContext().sampleRate, buf = T.getContext().createBuffer(1, Math.floor(sr * dur), sr);
    f(buf.getChannelData(0), sr);
    return buf;
  };
  // Corda dedilhada (Karplus-Strong).
  const corda = (freq) => amostra(1.8, (d, sr) => {
    const n = Math.round(sr / freq - 0.5), linha = new Float32Array(n), rng = L.sorteador('corda' + freq);
    let ant = 0;
    for (let i = 0; i < n; i++) { ant = ant * 0.55 + (rng() * 2 - 1) * 0.45; linha[i] = ant; }
    for (let i = 0, p = 0; i < d.length; i++) {
      const q = (p + 1) % n;
      d[i] = linha[p] * Math.min(1, (d.length - i) / 2000);
      linha[p] = (linha[p] + linha[q]) * 0.498;
      p = q;
    }
  });
  const parciais = (freq, dur, lista) => amostra(dur, (d, sr) => {
    for (const [mult, amp, queda] of lista)
      for (let i = 0; i < d.length; i++) d[i] += Math.sin((2 * Math.PI * freq * mult * i) / sr) * amp * Math.exp((-i / sr) * queda) * Math.min(1, i / 60);
  });
  const marimba = (f) => parciais(f, 1.1, [[1, 0.6, 5], [3.93, 0.2, 14], [9.2, 0.07, 30]]);
  const sino = (f) => parciais(f, 2, [[1, 0.42, 2.6], [2, 0.2, 3.6], [3.01, 0.12, 5], [5.4, 0.06, 9]]);

  const montar = () => {
    G.mestre = new T.Limiter(-1.5).toDestination();
    G.musica = new T.Gain(0).connect(G.mestre);
    G.sons = new T.Gain(1).connect(G.mestre);
    G.sala = new T.Reverb({ decay: 1.9, wet: 1 });
    G.sala.connect(G.musica);
    const eco = new T.Gain(0.22).connect(G.sala);
    const ligar = (inst, vol) => { const g = new T.Gain(vol).connect(G.musica); inst.connect(g); g.connect(eco); return inst; };
    const seco = (inst, vol) => inst.connect(new T.Gain(vol).connect(G.musica));

    const urls = (f, notas) => Object.fromEntries(notas.map((n) => [n, f(T.Frequency(n).toFrequency())]));
    const samples = { corda: urls(corda, ['A2', 'E3', 'A3', 'E4', 'A4']), marimba: urls(marimba, ['C4', 'C5', 'C6']), sino: urls(sino, ['C4', 'C5', 'C6']) };
    I.violao = ligar(new T.Sampler({ urls: samples.corda, release: 0.25 }), 0.62);
    I.marimba = ligar(new T.Sampler({ urls: samples.marimba }), 0.5);
    I.flauta = ligar(new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.05, decay: 0.2, sustain: 0.6, release: 0.25 } }), 0.2);
    const filtro = new T.Filter(1700, 'lowpass');
    I.sanfona = new T.PolySynth(T.Synth, { oscillator: { type: 'fatsawtooth', count: 2, spread: 16 }, envelope: { attack: 0.03, decay: 0.1, sustain: 0.7, release: 0.08 } }).connect(filtro);
    ligar(filtro, 0.1);
    I.baixo = seco(new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.35, sustain: 0.35, release: 0.12 } }), 0.42);
    I.bumbo = seco(new T.MembraneSynth({ pitchDecay: 0.03, octaves: 3, envelope: { attack: 0.002, decay: 0.32, sustain: 0, release: 0.1 } }), 0.5);
    I.aro = ligar(new T.MembraneSynth({ pitchDecay: 0.004, octaves: 2, envelope: { attack: 0.001, decay: 0.045, sustain: 0, release: 0.02 } }), 0.2);
    const agudos = new T.Filter(6500, 'highpass');
    I.chocalho = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.012, decay: 0.05, sustain: 0 } }).connect(agudos);
    seco(agudos, 0.16);
    I.triangulo = ligar(new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.07, sustain: 0, release: 0.05 } }), 0.06);

    // Efeitos usam as mesmas amostras, direto no canal de sons.
    I.fxMarimba = new T.Sampler({ urls: samples.marimba, volume: -3 }).connect(G.sons);
    I.fxSino = new T.Sampler({ urls: samples.sino, volume: -5 }).connect(G.sons);
    I.fxCorda = new T.Sampler({ urls: samples.corda, volume: -2 }).connect(G.sons);
    I.fxSopro = new T.NoiseSynth({ volume: -20, noise: { type: 'pink' }, envelope: { attack: 0.05, decay: 0.18, sustain: 0 } }).connect(G.sons);
    I.fxVoz = new T.Synth({ volume: -2, oscillator: { type: 'fatsawtooth', count: 2, spread: 35 }, envelope: { attack: 0.012, decay: 0.09, sustain: 0.35, release: 0.05 } });
    I.fxVoz.chain(new T.Filter(2100, 'bandpass', { Q: 1.4 }), G.sons);
  };

  // ---------- Harmonia ----------
  const ACORDE = {
    M69: [4, 9, 14, 19], M9: [4, 7, 11, 14], m9: [3, 7, 10, 14], m6: [3, 7, 9, 12], 7: [4, 10, 12, 16], 13: [4, 10, 14, 21], '7b9': [4, 10, 13, 16], dim: [3, 6, 9, 12],
  };
  const ESCALA = { maior: [0, 2, 4, 5, 7, 9, 11], nordeste: [0, 2, 4, 6, 7, 9, 10], penta: [0, 2, 4, 7, 9] };
  const ESTILOS = {
    bossa: {
      escala: 'maior', solo: 'flauta',
      acordes: [[0, 'M69'], [0, 'M69'], [9, '7b9'], [9, '7b9'], [2, 'm9'], [7, '13'], [4, 'm9'], [9, '7b9'], [2, 'm9'], [5, 'm6'], [4, 'm9'], [3, 'dim'], [2, 'm9'], [7, '13'], [0, 'M69'], [7, '7b9']],
      toca: { violao: 'x.....x.....x.......x.....x.....', baixo: 'r.....f.f.....r.r.....f.f.....r.', aro: 'x.....x.....x.......x.....x.....', chocalho: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.x.o.' },
      frases: ['..x...x.x.....x.x...............', 'x...x...x.....x.....x...........', '....x.x.x...x...x.......x.......'],
    },
    samba: {
      escala: 'maior', solo: 'marimba',
      acordes: [[0, 'M69'], [9, '7b9'], [2, 'm9'], [7, '13'], [0, 'M69'], [0, '7'], [5, 'M69'], [5, 'm6'], [4, 'm9'], [9, '7b9'], [2, 'm9'], [7, '13'], [0, 'M69'], [9, '7b9'], [2, 'm9'], [7, '13']],
      toca: { violao: 'x..x..x...x..x..x..x..x...x..x..', baixo: 'r.......f.....r.r.......f.....r.', bumbo: '........x...............x.....o.', aro: 'x.x.xx.x.x.xx.x.x.x.xx.x.x.xx.x.', chocalho: 'xooxxooxxooxxooxxooxxooxxooxxoox' },
      frases: ['x..x..x...x...x.x...............', '..x.x..x..x..x..x.......x.......', 'x.x...x..x..x...x...x...........'],
    },
    baiao: {
      escala: 'nordeste', solo: 'sanfona',
      acordes: [[0, '7'], [0, '7'], [5, '7'], [0, '7'], [0, '7'], [10, 'M69'], [5, '7'], [0, '7'], [5, '7'], [5, '7'], [0, '7'], [0, '7'], [7, 'm9'], [5, '7'], [0, '7'], [0, '7']],
      toca: { violao: '..x...x...x...x...x...x...x...x.', baixo: 'r..r....r..f....r..r....r..f....', bumbo: 'x..x....x..x....x..x....x..x....', aro: '....x.......x.......x.......x...', triangulo: 'o.x.o.x.o.x.o.x.o.x.o.x.o.x.o.x.' },
      frases: ['x.x.xx.xx.x.x...x...............', 'x..x..x.x.x.x...x.x.x...........', '..x.x.x.xx.xx...x.......x.......'],
    },
    mata: {
      escala: 'penta', solo: 'flauta',
      acordes: [[0, 'M9'], [0, 'M9'], [5, 'M9'], [5, 'M9'], [9, 'm9'], [9, 'm9'], [5, 'M9'], [7, '13'], [0, 'M9'], [0, 'M9'], [2, 'm9'], [2, 'm9'], [5, 'M9'], [5, 'm6'], [0, 'M9'], [0, 'M9']],
      toca: { violao: 'x...............x.........x.....', baixo: 'r...........f...r...............', marimba: 'a..b..c...b..a..c..b..d...c..b..', chocalho: '....o.......x.......o.......x...' },
      frases: ['x.......x...x...x...............', '....x...x.......x.....x.........', 'x...........x...x...............'],
    },
  };

  // Compõe uma melodia que cabe nos acordes. A mesma semente dá sempre a mesma música.
  const compor = (est, semente) => {
    const rng = L.sorteador(semente), escala = ESCALA[est.escala], notas = {};
    const grade = [];
    for (let o = 0; o < 3; o++) for (const g of escala) grade.push(o * 12 + g);
    let pos = Math.floor(grade.length / 2);
    const forma = [0, 1, 0, 2];
    const curvas = est.frases.map(() => Array.from({ length: 16 }, () => Math.floor(rng() * 5) - 2));
    for (let dupla = 0; dupla < 4; dupla++) {
      const f = forma[dupla], frase = est.frases[f], [raiz, tipo] = est.acordes[dupla * 2];
      const doAcorde = new Set([0, ...ACORDE[tipo]].map((x) => (raiz + x) % 12));
      [...frase].forEach((c, i) => {
        if (c !== 'x') return;
        pos = Math.max(3, Math.min(grade.length - 4, pos + curvas[f][i % 16]));
        // Nota no tempo forte: escorrega até uma nota do acorde.
        if (i % 8 === 0) for (let k = 0; k < 3; k++) { const q = pos + k; if (grade[q] !== undefined && doAcorde.has(grade[q] % 12)) { pos = q; break; } }
        const resto = frase.slice(i + 1).search('x');
        notas[dupla * 32 + i] = [grade[pos], Math.min(6, resto < 0 ? 6 : resto + 1)];
      });
    }
    return notas;
  };

  const nota = (midi) => T.Frequency(midi, 'midi').toFrequency();
  const DO = 48;

  const tocarPasso = (t) => {
    if (!faixa) return;
    const { est, tom, melodia, calma } = faixa;
    const compasso = Math.floor(passo / 16) % est.acordes.length, i = passo % 32;
    const [raiz, tipo] = est.acordes[compasso];
    const base = DO + tom + (raiz > 6 ? raiz - 12 : raiz), vozes = ACORDE[tipo].map((x) => base + x);
    const p = est.toca, seg = T.Time('16n').toSeconds(), solta = () => 0.75 + Math.random() * 0.25;

    if (p.violao?.[i] === 'x') vozes.forEach((m, k) => I.violao.triggerAttackRelease(nota(m), seg * 3, t + k * 0.008, solta() * 0.55));
    const b = p.baixo?.[i];
    if (b === 'r' || b === 'f') I.baixo.triggerAttackRelease(nota(base - 12 + (b === 'f' ? (tipo === 'dim' ? 6 : 7) - (raiz > 4 && raiz < 7 ? 12 : 0) : 0)), seg * 2.4, t, 0.8);
    const m = p.marimba?.[i];
    if (m && m !== '.') I.marimba.triggerAttackRelease(nota(vozes['abcd'.indexOf(m)] + 12), 0.5, t, solta() * 0.42);
    if (p.bumbo?.[i] === 'x') I.bumbo.triggerAttackRelease(est === ESTILOS.samba ? 58 : 66, 0.2, t, 0.8);
    else if (p.bumbo?.[i] === 'o') I.bumbo.triggerAttackRelease(74, 0.1, t, 0.35);
    if (p.aro?.[i] === 'x') I.aro.triggerAttackRelease(est === ESTILOS.samba ? 620 : 410, 0.04, t, solta() * 0.6);
    const c = p.chocalho?.[i];
    if (c === 'x' || c === 'o') I.chocalho.triggerAttackRelease(0.04, t, c === 'x' ? 0.7 : 0.3);
    const tr = p.triangulo?.[i];
    if (tr === 'x' || tr === 'o') I.triangulo.triggerAttackRelease(5200, tr === 'x' ? 0.2 : 0.03, t, tr === 'x' ? 0.9 : 0.4);

    // Oito compassos com melodia, oito só de banda, para não cansar.
    const n = melodia[passo % 128];
    if (n && Math.floor(passo / 128) % 2 === (calma ? 1 : 0)) {
      const f = nota(DO + tom + n[0] + (est.solo === 'sanfona' ? 0 : 12));
      if (est.solo === 'sanfona') I.sanfona.triggerAttackRelease(f, seg * n[1] * 0.85, t, 0.7);
      else I[est.solo].triggerAttackRelease(f, seg * n[1] * 0.95, t, 0.6);
    }
    passo++;
  };

  const volumeMusica = () => L.estado.s.ajustes.musica ** 1.5 * 0.9;

  const S = (L.som = {
    get pronto() { return pronto; },
    // Precisa vir de um toque ou tecla: os navegadores só liberam áudio assim.
    iniciar() {
      if (!T || iniciando) return iniciando;
      iniciando = T.start().then(() => {
        montar();
        laco = new T.Loop(tocarPasso, '16n').start(0);
        pronto = true;
        S.volumes();
        const id = faixaId;
        faixaId = null;
        if (id) S.musica(id);
      }).catch(() => { iniciando = null; });
      return iniciando;
    },
    volumes() {
      if (!pronto) return;
      G.sons.gain.rampTo(L.estado.s.ajustes.sons ** 1.5, 0.05);
      G.musica.gain.rampTo(faixa ? volumeMusica() : 0, 0.2);
    },
    // id: 'menu', 'relogio' ou o nome de um mundo; null para.
    musica(id) {
      if (id === faixaId) return;
      faixaId = id;
      if (!pronto) return;
      const tr = T.getTransport();
      G.musica.gain.cancelScheduledValues(T.now());
      G.musica.gain.rampTo(0, 0.35);
      clearTimeout(S._troca);
      S._troca = setTimeout(() => {
        tr.stop();
        passo = 0;
        pressa = false;
        if (!id) { faixa = null; return; }
        const m = id === 'menu' ? { estilo: 'bossa', tom: 0, bpm: 124 } : id === 'relogio' ? { estilo: 'samba', tom: 2, bpm: 104 } : L.mundo(id).musica;
        const est = ESTILOS[m.estilo];
        faixa = { est, tom: m.tom, melodia: compor(est, 'música ' + id), calma: id !== 'menu', bpm: m.bpm };
        tr.bpm.value = m.bpm;
        tr.start('+0.05');
        G.musica.gain.rampTo(volumeMusica(), 0.6);
      }, 380);
    },
    // Reta final do Contra o relógio: a banda acelera.
    apressar(sim) {
      if (!pronto || !faixa || pressa === sim) return;
      pressa = sim;
      T.getTransport().bpm.rampTo(faixa.bpm * (sim ? 1.22 : 1), 1.5);
    },
    dormir(sim) {
      if (!pronto) return;
      const ctx = T.getContext().rawContext;
      if (sim) ctx.suspend?.(); else ctx.resume?.();
    },
    tocar(nome, ...args) {
      if (!pronto || !L.estado.s.ajustes.sons) return;
      try { EFEITOS[nome]?.(T.immediate() + 0.005, ...args); } catch { /* som nunca pode travar o jogo */ }
    },
    _teste: { ESTILOS, compor },
  });

  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const toca = (inst, midi, t, v = 0.7, d = 0.4) => I[inst].triggerAttackRelease(nota(midi), d, t, v);
  const EFEITOS = {
    peca: (t, i = 0) => toca('fxMarimba', 67 + PENTA[Math.min(i, 10)], t, 0.6),
    apagar: (t) => toca('fxMarimba', 60, t, 0.4),
    clique: (t) => toca('fxMarimba', 76, t, 0.35),
    embaralhar: (t) => { I.fxSopro.triggerAttackRelease(0.18, t); L.embaralhar([0, 2, 4, 7, 9, 12]).forEach((n, i) => toca('fxMarimba', 72 + n, t + i * 0.032, 0.32)); },
    certo: (t, tamanho, combo) => {
      const b = 60 + Math.min(combo - 1, 8) * 2, notas = [0, 4, 7, 12, 16, 19].slice(0, Math.min(6, tamanho));
      notas.forEach((n, i) => { toca('fxCorda', b + n, t + i * 0.055, 0.8); toca('fxSino', b + 12 + n, t + i * 0.055, 0.28); });
    },
    bonus: (t) => [79, 84, 91].forEach((n, i) => toca('fxSino', n, t + i * 0.07, 0.5)),
    erro: (t) => { toca('fxCorda', 47, t, 0.6); toca('fxCorda', 46, t + 0.09, 0.6); },
    repetida: (t) => { toca('fxMarimba', 64, t, 0.5); toca('fxMarimba', 64, t + 0.11, 0.5); },
    letroca: (t) => {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { toca('fxSino', 67 + n, t + i * 0.07, 0.55, 1.2); toca('fxCorda', 55 + n, t + i * 0.07, 0.8, 1); });
      [67, 71, 74, 79].forEach((n) => toca('fxSino', n + 5, t + 0.62, 0.5, 1.6));
    },
    estrela: (t, i = 0) => { toca('fxSino', 76 + [0, 3, 8][i], t, 0.7, 1.2); toca('fxCorda', 64 + [0, 3, 8][i], t, 0.7); },
    moeda: (t) => { toca('fxSino', 88, t, 0.4); toca('fxSino', 93, t + 0.07, 0.45); },
    nivel: (t) => [60, 64, 67, 72, 67, 72, 76, 79].forEach((n, i) => { toca('fxCorda', n, t + i * 0.09, 0.9, 0.8); toca('fxSino', n + 12, t + i * 0.09, 0.4, 0.8); }),
    medalha: (t) => [72, 79, 76, 84].forEach((n, i) => toca('fxSino', n, t + i * 0.11, 0.6, 1.4)),
    missao: (t) => [67, 72, 76].forEach((n, i) => toca('fxMarimba', n + 7, t + i * 0.09, 0.7)),
    tique: (t, forte) => toca('fxMarimba', forte ? 91 : 84, t, forte ? 0.7 : 0.4),
    rodada: (t) => [67, 71, 74, 79, 83].forEach((n, i) => toca('fxCorda', n, t + i * 0.06, 0.9, 0.8)),
    fim: (t) => [67, 63, 60, 55].forEach((n, i) => toca('fxCorda', n, t + i * 0.17, 0.9, 1)),
    dica: (t) => [81, 85, 88].forEach((n, i) => toca('fxSino', n, t + i * 0.05, 0.4)),
    abrir: (t) => I.fxSopro.triggerAttackRelease(0.2, t),
    lero: (t) => {
      const v = I.fxVoz, f = 620 + Math.random() * 240;
      v.triggerAttackRelease(f, 0.09, t, 0.8);
      v.frequency.setValueAtTime(f, t); v.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.07);
      v.triggerAttackRelease(f * 1.3, 0.14, t + 0.14, 0.9);
      v.frequency.setValueAtTime(f * 1.5, t + 0.14); v.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.27);
    },
  };

  // Papagaio que é papagaio repete: voz do próprio aparelho, se houver uma em português.
  L.falar = (texto) => {
    if (!L.estado.s.ajustes.fala || !('speechSynthesis' in globalThis)) return;
    try {
      const voz = speechSynthesis.getVoices().find((v) => /^pt[-_]BR/i.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^pt/i.test(v.lang));
      if (!voz) return;
      const u = new SpeechSynthesisUtterance(texto);
      Object.assign(u, { voice: voz, lang: voz.lang, pitch: 1.9, rate: 1.15, volume: L.estado.s.ajustes.sons });
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* sem voz, sem fala */ }
  };
  L.vibrar = (p) => { if (L.estado.s.ajustes.vibrar) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };
})();
