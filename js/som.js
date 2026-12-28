// Efeitos e música sintetizados na hora, com Tone.js e Web Audio: nenhum arquivo de áudio.
// Os instrumentos são amostras calculadas uma vez: as dos efeitos quando o som é liberado, as da música quando ela pede.
(function () {
  const L = Letroca;
  const T = globalThis.Tone;
  let pronto = false;
  let sons = null, limite = null;
  const I = {};
  // Enquanto o Lero fala, os efeitos se calam. O prazo evita silêncio eterno se o navegador não avisar o fim.
  // No Android a voz às vezes não começa e ninguém avisa: aí vozFalha deixa os efeitos tocarem.
  let fala = null, falaAte = 0, vozFalha = false;
  // Efeito pedido com o áudio ainda desligado, e o relógio do áudio visto no último toque.
  let espera = null, visto = { audio: -1, em: 0 };

  const nota = (midi) => 440 * 2 ** ((midi - 69) / 12);

  // ---------- Amostras ----------
  const amostra = (dur, f, sr = T.getContext().sampleRate) => {
    const buf = T.getContext().createBuffer(1, Math.floor(sr * dur), sr);
    f(buf.getChannelData(0), sr);
    return buf;
  };
  // Corda dedilhada (Karplus-Strong).
  const corda = (freq) => amostra(1.8, (d, sr) => {
    const n = Math.round(sr / freq + 0.5), linha = new Float32Array(n), rng = L.sorteador('corda' + freq);
    let ant = 0;
    for (let i = 0; i < n; i++) { ant = ant * 0.55 + (rng() * 2 - 1) * 0.45; linha[i] = ant; }
    for (let i = 0, p = 0; i < d.length; i++) {
      const q = (p + 1) % n;
      d[i] = linha[p] * Math.min(1, (d.length - i) / 2000);
      linha[p] = (linha[p] + linha[q]) * 0.498;
      p = q;
    }
  });
  const parciais = (freq, dur, lista, taxa) => amostra(dur, (d, sr) => {
    for (const [mult, amp, queda] of lista)
      for (let i = 0; i < d.length; i++) d[i] += Math.sin((2 * Math.PI * freq * mult * i) / sr) * amp * Math.exp((-i / sr) * queda) * Math.min(1, i / 60);
  }, taxa);
  const marimba = (f) => parciais(f, 1.1, [[1, 0.6, 5], [3.93, 0.2, 14], [9.2, 0.07, 30]]);
  const sino = (f) => parciais(f, 2, [[1, 0.42, 2.6], [2, 0.2, 3.6], [3.01, 0.12, 5], [5.4, 0.06, 9]]);

  const montar = () => {
    limite = new T.Limiter(-1.5).toDestination();
    sons = new T.Gain(1).connect(limite);
    const urls = (f, notas) => Object.fromEntries(notas.map((n) => [n, f(T.Frequency(n).toFrequency())]));
    const samples = { corda: urls(corda, ['A2', 'E3', 'A3', 'E4', 'A4']), marimba: urls(marimba, ['C4', 'C5', 'C6']), sino: urls(sino, ['C4', 'C5', 'C6']) };
    I.fxMarimba = new T.Sampler({ urls: samples.marimba, volume: -3 }).connect(sons);
    I.fxSino = new T.Sampler({ urls: samples.sino, volume: -5 }).connect(sons);
    I.fxCorda = new T.Sampler({ urls: samples.corda, volume: -2 }).connect(sons);
    I.fxSopro = new T.NoiseSynth({ volume: -20, noise: { type: 'pink' }, envelope: { attack: 0.05, decay: 0.18, sustain: 0 } }).connect(sons);
    I.fxVoz = new T.Synth({ volume: -2, oscillator: { type: 'fatsawtooth', count: 2, spread: 35 }, envelope: { attack: 0.012, decay: 0.09, sustain: 0.35, release: 0.05 } });
    I.fxVoz.chain(new T.Filter(2100, 'bandpass', { Q: 1.4 }), sons);
  };

  const contexto = () => T.getContext().rawContext;
  const religar = () => {
    const ctx = contexto(), em = performance.now();
    if (ctx.state !== 'running') { visto = { audio: -1, em }; return ctx.resume(); }
    if (em - visto.em < 300) return Promise.resolve();
    // Diz que está tocando, mas o relógio não andou desde o último toque: travou.
    const travou = ctx.currentTime === visto.audio;
    visto = { audio: travou ? -1 : ctx.currentTime, em };
    return travou ? ctx.suspend().then(() => ctx.resume()) : Promise.resolve();
  };

  // ---------- Música ----------
  // As notas vêm de L.comporCompasso. Cada instrumento tem poucas amostras, e o resto sai mudando a velocidade delas.
  // `freq` é a afinação real da amostra; `volta` são as que se repetem enquanto a nota durar.
  const TAXA = 22050; // metade da qualidade de CD: som macio não tem agudo a perder, e o celular calcula mais rápido
  // Violão de náilon: a corda parte puxada a um quinto do comprimento, em vez de ruído, e por isso soa macia.
  const nailon = (freq) => {
    const n = Math.round(TAXA / freq + 0.5);
    return { freq: TAXA / (n - 0.5), buf: amostra(3, (d) => {
      const linha = Float32Array.from({ length: n }, (_, i) => (i < n / 5 ? (5 * i) / n : (1 - i / n) * 1.25) - 0.5);
      for (let i = 0, p = 0; i < d.length; i++) {
        const q = (p + 1) % n;
        d[i] = linha[p] * Math.min(1, i / 40, (d.length - i) / 4000);
        linha[p] = (linha[p] + linha[q]) * 0.4985;
        p = q;
      }
    }, TAXA) };
  };
  const batida = (dur, lista) => (freq) => ({ freq, buf: parciais(freq, dur, lista, TAXA) });
  // Som contínuo: toda frequência dá voltas inteiras dentro da amostra, então a emenda não se ouve.
  const continua = (dur, lista, vibrato = 0) => (freq) => {
    const cabe = (f) => Math.round(f * dur) / dur;
    return { freq: cabe(freq), volta: true, buf: amostra(dur, (d) => {
      for (const [mult, amp, desvio = 0] of lista) {
        const w = 2 * Math.PI * cabe(freq * mult + desvio);
        for (let i = 0; i < d.length; i++) { const t = i / TAXA; d[i] += amp * Math.sin(w * t + vibrato * mult * Math.sin(2 * Math.PI * 5 * t)); }
      }
    }, TAXA) };
  };
  const INSTRUMENTOS = {
    violao: { fazer: nailon, notas: [43, 50, 57, 64, 71], ataque: 0.006, solta: 0.5, volume: 0.55 },
    piano: { fazer: batida(4, [[1, 0.55, 1.1], [2, 0.13, 1.9], [3, 0.05, 3], [4, 0.02, 5], [7, 0.012, 14]]), notas: [45, 57, 69, 81], ataque: 0.006, solta: 0.7, volume: 0.8 },
    marimba: { fazer: batida(1.4, [[1, 0.6, 4], [3.93, 0.09, 14]]), notas: [57, 69, 81], ataque: 0.004, solta: 0.4, volume: 0.7 },
    caixinha: { fazer: batida(3, [[1, 0.45, 1.8], [2, 0.08, 3], [3, 0.06, 4.5], [5.4, 0.02, 11]]), notas: [60, 72, 84], ataque: 0.008, solta: 0.8, volume: 0.6 },
    baixo: { fazer: batida(4, [[1, 0.6, 0.9], [2, 0.16, 1.6], [3, 0.04, 3]]), notas: [40, 47], ataque: 0.02, solta: 0.5, volume: 0.8 },
    flauta: { fazer: continua(1, [[1, 0.5], [2, 0.09], [3, 0.03]], 0.12), notas: [69, 76, 83], ataque: 0.09, solta: 0.35, volume: 0.6 },
    // Percussão macia, sempre na nota 60: um chocalho de areia e um toque de mão no tambor.
    chocalho: { fazer: (freq) => ({ freq, buf: amostra(0.16, (d) => {
      const rng = L.sorteador('areia');
      for (let i = 0, a = 0, b = 0; i < d.length; i++) { const x = rng() * 2 - 1; a += (x - a) * 0.75; b += (a - b) * 0.45; d[i] = (a - b) * Math.min(1, i / 330) * Math.exp(-i / 500); }
    }, TAXA) }), notas: [60], ataque: 0.002, solta: 0.05, volume: 0.6 },
    bumbo: { fazer: (freq) => ({ freq, buf: amostra(0.4, (d) => {
      for (let i = 0, fase = 0; i < d.length; i++) { const t = i / TAXA; fase += (2 * Math.PI * (82 + 60 * Math.exp(-t * 45))) / TAXA; d[i] = Math.sin(fase) * Math.min(1, i / 60) * Math.exp(-t * 13); }
    }, TAXA) }), notas: [60], ataque: 0.002, solta: 0.1, volume: 0.8 },
    coro: { fazer: continua(4, [[1, 0.2], [1, 0.16, 0.5], [1, 0.16, -0.5], [2, 0.05, 0.25], [2, 0.05, -0.5], [3, 0.018, 0.5]]), notas: [57, 66], ataque: 1.3, solta: 1.8, volume: 0.5 },
  };
  // Mar e chuva: ruído abafado que se emenda com o próprio começo.
  const ruido = (nome, dur, forma) => amostra(dur, (d) => {
    const rng = L.sorteador(nome), sobra = TAXA, n = d.length, cru = new Float32Array(n + sobra);
    forma(cru, rng, n);
    for (let i = 0; i < n; i++) d[i] = i < sobra ? cru[i] * Math.sqrt(i / sobra) + cru[n + i] * Math.sqrt(1 - i / sobra) : cru[i];
  }, TAXA);
  const AMBIENTES = {
    ondas: { volume: 0.5, fazer: () => ruido('ondas', 18, (d, rng, n) => {
      let a = 0, b = 0;
      for (let i = 0; i < d.length; i++) {
        const onda = (0.5 - 0.5 * Math.cos((2 * Math.PI * 2 * i) / n)) ** 2; // duas ondas por volta: enchem e recuam
        a += ((rng() * 2 - 1) - a) * (0.03 + 0.1 * onda);
        b += (a - b) * 0.25;
        d[i] = b * (0.12 + 0.6 * onda);
      }
    }) },
    chuva: { volume: 0.5, fazer: () => ruido('chuva', 9, (d, rng) => {
      let a = 0, grave = 0;
      for (let i = 0; i < d.length; i++) { a += ((rng() * 2 - 1) - a) * 0.28; grave += (a - grave) * 0.03; d[i] = (a - grave) * 0.09; }
      for (let g = 0; g < 130; g++) { // pingos mais perto
        const em = Math.floor(rng() * (d.length - 1500)), f = 500 + rng() * 900, forca = 0.02 + rng() * 0.05;
        for (let i = 0; i < 1500; i++) d[em + i] += Math.sin((2 * Math.PI * f * i) / TAXA) * forca * Math.exp(-i / 220) * Math.min(1, i / 30);
      }
    }) },
  };

  const ADIANTE = 1.5;  // segundos marcados com antecedência: um engasgo da tela não atrasa a música
  const VOLTAS = 5;     // no modo "variar", quantas vezes a sequência de acordes passa antes de trocar
  const feitas = {};    // amostras prontas, por instrumento e ambiente
  let mesa = null, tocando = null, faseAtual = '';
  const montarMesa = () => {
    const ctx = contexto(), volume = ctx.createGain(), abafo = ctx.createGain(), sala = ctx.createConvolver(), eco = ctx.createGain();
    const n = Math.floor(ctx.sampleRate * 2.6), resposta = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = resposta.getChannelData(c), rng = L.sorteador('sala' + c);
      for (let i = 0, a = 0; i < n; i++) { const t = i / n; a += ((rng() * 2 - 1) - a) * (0.5 - 0.42 * t); d[i] = a * (1 - t) * Math.exp(-4 * t); }
    }
    sala.buffer = resposta;
    volume.gain.value = 0;
    eco.gain.value = 0.35;
    abafo.connect(volume);
    abafo.connect(sala); sala.connect(eco); eco.connect(volume);
    T.connect(volume, limite);
    return { volume, abafo, eco };
  };
  // As contas vão aos poucos, para a tela não travar.
  const preparar = async (m) => {
    for (const nome of new Set([...m.camadas.map((c) => c.inst), m.melodia.inst])) {
      if (feitas[nome]) continue;
      const lista = [];
      for (const midi of INSTRUMENTOS[nome].notas) { await new Promise((ok) => setTimeout(ok, 30)); lista.push({ midi, ...INSTRUMENTOS[nome].fazer(nota(midi)) }); }
      feitas[nome] = lista;
    }
    if (m.ambiente && !feitas[m.ambiente]) { await new Promise((ok) => setTimeout(ok, 30)); feitas[m.ambiente] = AMBIENTES[m.ambiente].fazer(); }
  };
  const soar = (saida, { inst, midi, dura, forca }, t) => {
    const ctx = contexto(), i = INSTRUMENTOS[inst], fonte = ctx.createBufferSource(), g = ctx.createGain();
    const a = feitas[inst].reduce((x, y) => (Math.abs(y.midi - midi) < Math.abs(x.midi - midi) ? y : x)), fim = t + Math.max(dura, i.ataque);
    fonte.buffer = a.buf;
    fonte.loop = !!a.volta;
    fonte.playbackRate.value = nota(midi) / a.freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(forca * i.volume, t + i.ataque);
    g.gain.setTargetAtTime(0, fim, i.solta / 4);
    fonte.connect(g); g.connect(saida);
    fonte.onended = () => g.disconnect();
    fonte.start(t);
    fonte.stop(fim + i.solta * 1.5);
  };
  const pararMusica = (seg) => {
    const f = tocando;
    tocando = null;
    if (!f?.saida) return;
    clearInterval(f.relogio);
    f.saida.gain.setTargetAtTime(0, contexto().currentTime, seg / 4);
    setTimeout(() => { f.ambiente?.stop(); f.saida.disconnect(); }, seg * 1500);
  };
  const seguinte = (id) => L.MUSICAS[(L.MUSICAS.indexOf(L.musica(id)) + 1) % L.MUSICAS.length].id;
  const tocarMusica = async (id) => {
    pararMusica(1.6);
    const m = L.musica(id), f = (tocando = { id });
    L.som.aoTrocar?.(m);
    await preparar(m);
    if (tocando !== f) return;
    const ctx = contexto();
    f.saida = ctx.createGain();
    f.saida.gain.value = m.volume;
    f.saida.connect(mesa.abafo);
    let proximo = ctx.currentTime + 0.4, n = 0;
    if (m.ambiente) {
      const g = ctx.createGain();
      f.ambiente = ctx.createBufferSource();
      Object.assign(f.ambiente, { buffer: feitas[m.ambiente], loop: true });
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.setTargetAtTime(AMBIENTES[m.ambiente].volume, ctx.currentTime, 1.5);
      f.ambiente.connect(g); g.connect(f.saida);
      f.ambiente.start();
    }
    const marcar = () => {
      const agora = ctx.currentTime;
      if (proximo > agora + ADIANTE) return;
      if (n >= VOLTAS * m.acordes.length && L.estado.s.ajustes.faixa === 'variar') {
        // Acabou: espera a última nota sumir e passa à seguinte da lista.
        if (agora > proximo + 1) tocarMusica(seguinte(id));
        return;
      }
      if (proximo < agora) proximo = agora + 0.1;
      const { dura, notas } = L.comporCompasso(m, n++);
      for (const x of notas) soar(f.saida, x, proximo + x.em);
      proximo += dura;
    };
    marcar();
    f.relogio = setInterval(marcar, 200);
  };
  const conferirMusica = () => {
    const { musica, faixa } = L.estado.s.ajustes;
    if (!musica && !tocando) return;
    mesa ||= montarMesa();
    mesa.volume.gain.setTargetAtTime(musica ** 1.5, contexto().currentTime, 0.06);
    if (!musica) pararMusica(0.4);
    else if (faixa !== 'variar') { if (tocando?.id !== faixa) tocarMusica(faixa); }
    else if (!tocando) tocarMusica(L.MUSICAS[Math.floor(Math.random() * L.MUSICAS.length)].id);
  };
  // A música baixa enquanto o Lero fala.
  const abafar = (sim) => mesa?.abafo.gain.setTargetAtTime(sim ? 0.3 : 1, contexto().currentTime, sim ? 0.05 : 0.3);

  const S = (L.som = {
    aoTrocar: null, // avisa a janela de ajustes qual música começou
    get musicaAtual() { return tocando && L.musica(tocando.id); },
    get pronto() { return pronto; },
    // Chamado em todo toque e tecla: liga o som na primeira vez e o religa se o aparelho o tiver suspendido.
    // Precisa vir de um gesto, porque os navegadores só liberam áudio assim.
    acordar() {
      if (!T) return;
      religar().then(() => {
        if (!pronto) { montar(); pronto = true; S.volumes(); }
        const e = espera;
        espera = null;
        if (e && Date.now() - e.em < 800) S.tocar(e.nome, ...e.args);
      }).catch(() => { /* tenta de novo no próximo toque */ });
    },
    volumes() {
      if (!pronto) return;
      sons.gain.rampTo(L.estado.s.ajustes.sons ** 1.5, 0.05);
      try { conferirMusica(); } catch { /* sem música, o jogo segue */ }
    },
    // Quadro novo, música nova, se for para variar. Voltar ao mesmo quadro não troca.
    novaFase(qual) {
      const mudou = faseAtual && faseAtual !== qual;
      faseAtual = qual;
      if (mudou && tocando && L.estado.s.ajustes.faixa === 'variar') tocarMusica(seguinte(tocando.id));
    },
    dormir(sim) {
      if (!pronto) return;
      (sim ? contexto().suspend() : religar()).catch(() => { /* o próximo toque religa */ });
    },
    tocar(nome, ...args) {
      if (!T || !L.estado.s.ajustes.sons || (fala && Date.now() < falaAte)) return;
      // Com o áudio parado, os sons se acumulariam e sairiam todos juntos na volta: guarda só o último.
      if (!pronto || contexto().state !== 'running') { espera = { nome, args, em: Date.now() }; return; }
      try { EFEITOS[nome]?.(T.immediate() + 0.005, ...args); } catch { /* som nunca pode travar o jogo */ }
    },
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
    erro: (t) => { toca('fxMarimba', 62, t, 0.3); toca('fxMarimba', 57, t + 0.1, 0.25); },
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
    domino: (t, n = 2) => { for (let i = 0; i < n; i++) { toca('fxMarimba', 67 - i * 5, t + i * 0.14, 0.5); toca('fxMarimba', 55 - i * 5, t + i * 0.14 + 0.05, 0.3); } },
    raspar: (t) => { I.fxSopro.triggerAttackRelease(0.08, t); I.fxSopro.triggerAttackRelease(0.08, t + 0.14); toca('fxSino', 86, t + 0.26, 0.35); },
    estouro: (t) => { toca('fxMarimba', 55, t, 0.6, 0.1); toca('fxMarimba', 79, t + 0.03, 0.5, 0.1); [84, 88, 91].forEach((n, i) => toca('fxSino', n, t + 0.16 + i * 0.05, 0.3)); },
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

  // Papagaio que é papagaio repete, com a voz do próprio aparelho.
  // Chame antes de tocar qualquer efeito do mesmo lance: sem voz disponível, os efeitos tocam normalmente.
  // aoSaber(true) avisa que a voz começou; aoSaber(false), que não há voz ou ela não respondeu.
  L.falar = (texto, aoSaber = () => {}) => {
    if (!L.estado.s.ajustes.fala) return;
    if (!('speechSynthesis' in globalThis)) return aoSaber(false);
    try {
      const vozes = speechSynthesis.getVoices();
      const voz = vozes.find((v) => /^pt[-_]BR/i.test(v.lang)) || vozes.find((v) => /^pt/i.test(v.lang));
      if (!voz && vozes.length) return aoSaber(false);
      const u = new SpeechSynthesisUtterance(texto);
      Object.assign(u, { lang: 'pt-BR', pitch: 1.9, rate: 1.15, volume: L.estado.s.ajustes.sons });
      // O Edge do Android nunca lista as vozes. Sem lista, vai só o idioma e o aparelho escolhe.
      if (voz) Object.assign(u, { voice: voz, lang: voz.lang });
      let comecou = false;
      u.onstart = () => { comecou = true; vozFalha = false; fala = u; falaAte = Date.now() + 3000; abafar(true); setTimeout(() => { if (fala === u || !fala) abafar(false); }, 3000); aoSaber(true); };
      u.onend = u.onerror = () => { if (fala === u) { fala = null; abafar(false); } };
      // Cancelar sem ter o que cancelar faz alguns Androids engolirem a fala seguinte.
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      fala = u;
      falaAte = Date.now() + (vozFalha ? 0 : 800);
      setTimeout(() => { if (fala === u && !comecou) { vozFalha = true; fala = null; } }, 800);
      setTimeout(() => { if (!comecou) aoSaber(false); }, 5000);
      speechSynthesis.speak(u);
    } catch { fala = null; aoSaber(false); }
  };
  // A primeira consulta costuma vir vazia; perguntar cedo dá tempo de a lista chegar.
  if (L.estado.s.ajustes.fala) try { speechSynthesis.getVoices(); } catch { /* sem voz */ }
  L.vibrar = (p) => { if (L.estado.s.ajustes.vibrar) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };
})();
