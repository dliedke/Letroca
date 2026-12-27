// Efeitos sonoros sintetizados na hora com Tone.js: nenhum arquivo de áudio.
// Corda, marimba e sino são amostras calculadas uma vez, quando o som é liberado.
(function () {
  const L = Letroca;
  const T = globalThis.Tone;
  let pronto = false;
  let sons = null;
  const I = {};
  // Enquanto o Lero fala, os efeitos se calam. O prazo evita silêncio eterno se o navegador não avisar o fim.
  // No Android a voz às vezes não começa e ninguém avisa: aí vozFalha deixa os efeitos tocarem.
  let fala = null, falaAte = 0, vozFalha = false;
  // Efeito pedido com o áudio ainda desligado, e o relógio do áudio visto no último toque.
  let espera = null, visto = { audio: -1, em: 0 };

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
    sons = new T.Gain(1).connect(new T.Limiter(-1.5).toDestination());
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

  const S = (L.som = {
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
      if (pronto) sons.gain.rampTo(L.estado.s.ajustes.sons ** 1.5, 0.05);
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

  const nota = (midi) => T.Frequency(midi, 'midi').toFrequency();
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
      u.onstart = () => { comecou = true; vozFalha = false; fala = u; falaAte = Date.now() + 3000; aoSaber(true); };
      u.onend = u.onerror = () => { if (fala === u) fala = null; };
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
