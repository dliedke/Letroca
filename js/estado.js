// Progresso salvo: guarda no navegador, soma XP e sementes, acompanha missões e medalhas.
(function () {
  const L = Letroca;
  const CHAVE = 'letroca:v1';

  const novo = () => ({
    v: 1, em: 0, nome: '', xp: 0, sementes: 40,
    gastas: 0,      // sementes já gastas: só cresce, para a mescla entre aparelhos não devolver o que foi gasto
    zerado: 0,      // quando apagou o progresso estando no Google: o que é de antes disso não volta
    fases: {},      // 'praia-0': { e: estrelas, a: achadas, b: bônus, r: reveladas, c: descritas na dica Charada, d: dicas, rep: vezes, m: desafio pago, t: segundos de corrida }
    diarios: {},    // '2026-12-24': { e, p, a, b, r, d }
    andamento: {},  // partidas abertas de relógio e treino
    recordes: { relogio: 0 },
    stats: { palavras: 0, letrocas: 0, bonus: 0, longas: 0, perfeitas: 0, semDica: 0, comboMax: 0, rodadaMax: 0, diarios: 0, sequenciaMax: 0, missoes: 0, madrugada: 0, raio: 0, palavroes: 0, cafune: 0, pontos: 0, tempo: 0 },
    sequencia: { dias: 0, ultimo: '' },
    missoes: { dia: '', prog: [0, 0, 0], pegas: [0, 0, 0], bau: 0, semana: '', progS: [0, 0], pegasS: [0, 0] },
    medalhas: {},   // id: quantos graus já ganhou
    loja: { pecas: ['marfim'], acessorios: ['nada'], peca: 'marfim', acessorio: 'nada' },
    ajustes: { musica: 0.5, faixa: 'variar', sons: 0.8, vibrar: true, fala: true, calmo: false },
    tutorial: false,
    ultima: null,   // última partida aberta, para voltar a ela depois de recarregar
  });

  // O progresso vem de fora (navegador ou Google Drive), e as telas montam HTML com ele.
  // Por isso nada entra direto: cada campo é refeito no tipo certo e o que não se reconhece fica de fora.
  const num = (x, padrao = 0) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : padrao);
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const lista = (x) => (Array.isArray(x) ? x : []);
  const palavras = (x) => lista(x).filter((p) => typeof p === 'string' && /^[a-z]{3,10}$/.test(p));
  const numeros = (modelo, x) => Object.fromEntries(Object.keys(modelo).map((k) => [k, num(obj(x)[k], modelo[k])]));
  const mapa = (x, chave, valor) => Object.fromEntries(Object.entries(obj(x)).filter(([k]) => chave.test(k)).map(([k, v]) => [k, valor(v)]).filter(([, v]) => v !== null));
  const texto = (x, forma) => (typeof x === 'string' && forma.test(x) ? x : '');
  const DIA = /^\d{4}-\d\d-\d\d$/;

  const partida = (x) => ({
    e: Math.min(3, num(obj(x).e)), p: num(obj(x).p), dicas: num(obj(x).dicas), rep: num(obj(x).rep), m: Math.min(1, num(obj(x).m)), t: num(obj(x).t),
    a: palavras(obj(x).a), b: palavras(obj(x).b), r: palavras(obj(x).r), c: palavras(obj(x).c),
    d: mapa(obj(x).d, /^[a-z]{3,10}$/, (v) => lista(v).filter((n) => Number.isInteger(n) && n >= 0 && n < 10)),
  });
  const aberta = (x) => {
    const palavra = texto(obj(x).palavra, /^[a-z]{5,8}$/);
    return palavra ? { ...partida(x), palavra, usadas: palavras(x.usadas), ...numeros({ tamanho: palavra.length, rodada: 1, total: 0, tempo: 0, xp: 0, sementes: 0 }, x) } : null;
  };

  const completar = (base, salvo) => {
    const s = obj(salvo), m = obj(s.missoes), loja = obj(s.loja), aj = obj(s.ajustes), u = obj(s.ultima);
    const tem = (catalogo, x, gratis) => [...new Set([gratis, ...lista(x)])].filter((id) => catalogo.some((c) => c.id === id));
    const contas = (n, x) => Array.from({ length: n }, (_, i) => num(lista(x)[i]));
    const pecas = tem(L.PECAS, [...lista(loja.pecas), loja.peca], 'marfim'), acessorios = tem(L.ACESSORIOS, [...lista(loja.acessorios), loja.acessorio], 'nada');
    const mundo = L.MUNDOS.find((x) => x.id === u.mundo)?.id;
    return {
      ...base,
      em: num(s.em), nome: typeof s.nome === 'string' ? s.nome.slice(0, 24) : '', xp: num(s.xp), sementes: num(s.sementes, base.sementes), gastas: num(s.gastas), zerado: num(s.zerado),
      fases: mapa(s.fases, /^[a-z]+-\d+$/, partida), diarios: mapa(s.diarios, DIA, partida), andamento: mapa(s.andamento, /^(relogio|treino)$/, aberta),
      recordes: numeros(base.recordes, s.recordes), stats: numeros(base.stats, s.stats),
      sequencia: { dias: Math.min(36500, num(obj(s.sequencia).dias)), ultimo: texto(obj(s.sequencia).ultimo, DIA) },
      missoes: { dia: texto(m.dia, DIA), prog: contas(3, m.prog), pegas: contas(3, m.pegas), bau: num(m.bau), semana: texto(m.semana, /^[\w-]{1,12}$/), progS: contas(2, m.progS), pegasS: contas(2, m.pegasS) },
      medalhas: mapa(s.medalhas, /^[a-zA-Z]+$/, (v) => Math.min(3, num(v))),
      loja: { pecas, acessorios, peca: pecas.includes(loja.peca) ? loja.peca : 'marfim', acessorio: acessorios.includes(loja.acessorio) ? loja.acessorio : 'nada' },
      ajustes: { ...Object.fromEntries(Object.entries(base.ajustes).map(([k, v]) => [k, typeof v === 'number' ? Math.min(1, num(aj[k], v)) : typeof aj[k] === 'boolean' ? aj[k] : v])), faixa: L.musica(aj.faixa)?.id || base.ajustes.faixa },
      tutorial: s.tutorial === true,
      ultima: ['diario', 'relogio', 'treino'].includes(u.modo) ? { modo: u.modo } : u.modo === 'jornada' && mundo && Number.isInteger(u.fase) && u.fase >= 0 && u.fase < L.FASES_POR_MUNDO ? { modo: 'jornada', mundo, fase: u.fase } : null,
    };
  };

  // ---------- Mescla de dois aparelhos ----------
  // Fica sempre o melhor de cada lado. Juntar de novo o que já foi junto não muda nada, então pode repetir à vontade.
  const maiores = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] || 0, b[k] || 0)]));
  const maximos = (a, b) => a.map((x, i) => Math.max(x, b[i]));
  // No empate vale a ordem da nuvem (b), senão dois aparelhos ficariam reenviando a mesma lista.
  const uniao = (a, b) => [...new Set(a.length > b.length ? [...a, ...b] : [...b, ...a])];
  const cadaChave = (a, b, juntar) => Object.fromEntries([...new Set([...Object.keys(b), ...Object.keys(a)])].map((k) => [k, a[k] && b[k] ? juntar(a[k], b[k]) : a[k] || b[k]]));
  const juntarPartida = (a, b) => {
    const e = Math.max(a.e, b.e), m = Math.max(a.m, b.m);
    // Quem jogou a fase de novo zerou o quadro de propósito: vale o recomeço, com as estrelas que já tinha.
    if (a.rep !== b.rep) return { ...(a.rep > b.rep ? a : b), e, m };
    const achadas = uniao(a.a, b.a);
    return { ...b, e, m, p: Math.max(a.p, b.p), t: Math.max(a.t, b.t), dicas: Math.max(a.dicas, b.dicas), a: achadas, b: uniao(a.b, b.b), r: uniao(a.r, b.r).filter((n) => !achadas.includes(n)), c: uniao(a.c, b.c), d: cadaChave(a.d, b.d, uniao) };
  };
  // Dias seguidos: se os dois períodos se encostam, viram um só; senão vale o mais recente.
  const juntarSequencia = (a, b) => {
    if (!a.dias || !b.dias || !a.ultimo || !b.ultimo) return a.dias && a.ultimo ? a : b;
    const [antes, depois] = a.ultimo < b.ultimo ? [a, b] : [b, a], comeco = (q) => L.somarDias(q.ultimo, 1 - q.dias);
    if (comeco(depois) > L.somarDias(antes.ultimo, 1)) return depois;
    const inicio = [comeco(antes), comeco(depois)].sort()[0];
    return { dias: Math.round((L.lerDia(depois.ultimo) - L.lerDia(inicio)) / 864e5) + 1, ultimo: depois.ultimo };
  };
  const juntarMissoes = (a, b) => {
    const dia = a.dia === b.dia ? { dia: a.dia, prog: maximos(a.prog, b.prog), pegas: maximos(a.pegas, b.pegas), bau: Math.max(a.bau, b.bau) } : (({ dia, prog, pegas, bau }) => ({ dia, prog, pegas, bau }))(a.dia > b.dia ? a : b);
    const semana = a.semana === b.semana ? { semana: a.semana, progS: maximos(a.progS, b.progS), pegasS: maximos(a.pegasS, b.pegasS) } : (({ semana, progS, pegasS }) => ({ semana, progS, pegasS }))(a.semana > b.semana ? a : b);
    return { ...dia, ...semana };
  };
  // `daqui` é o progresso deste aparelho; `nuvem`, o do Google. `primeira`: este aparelho acabou de entrar na conta,
  // então o progresso dele nunca foi apagado por lá e também conta.
  L.juntar = (daqui, nuvem, primeira = false) => {
    const a = completar(novo(), daqui), b = completar(novo(), nuvem);
    const zerado = Math.max(a.zerado, b.zerado);
    if (!primeira && a.zerado !== b.zerado) return { ...(a.zerado > b.zerado ? a : b), ajustes: a.ajustes, ultima: a.zerado > b.zerado ? a.ultima : null };
    const [novoLado, velho] = a.em > b.em ? [a, b] : [b, a], gastas = Math.max(a.gastas, b.gastas);
    return {
      v: 1, em: novoLado.em, zerado, nome: novoLado.nome || velho.nome, xp: Math.max(a.xp, b.xp),
      gastas, sementes: Math.max(a.sementes + a.gastas, b.sementes + b.gastas) - gastas,
      fases: cadaChave(a.fases, b.fases, juntarPartida), diarios: cadaChave(a.diarios, b.diarios, juntarPartida),
      andamento: primeira ? { ...velho.andamento, ...novoLado.andamento } : novoLado.andamento,
      recordes: maiores(a.recordes, b.recordes), stats: maiores(a.stats, b.stats),
      sequencia: juntarSequencia(a.sequencia, b.sequencia), missoes: juntarMissoes(a.missoes, b.missoes), medalhas: maiores(a.medalhas, b.medalhas),
      loja: { ...novoLado.loja, pecas: uniao(a.loja.pecas, b.loja.pecas), acessorios: uniao(a.loja.acessorios, b.loja.acessorios) },
      tutorial: a.tutorial || b.tutorial,
      ajustes: a.ajustes, ultima: a.ultima, // coisas de cada aparelho
    };
  };
  // O que vai para a nuvem, com as chaves em ordem para dar para comparar.
  L.paraNuvem = (s) => {
    const { ajustes, ultima, ...resto } = completar(novo(), s);
    return resto;
  };
  const emOrdem = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]])) : v));
  L.mesmoProgresso = (a, b) => emOrdem({ ...L.paraNuvem(a), em: 0 }) === emOrdem({ ...L.paraNuvem(b), em: 0 });

  const ler = () => {
    try { return completar(novo(), JSON.parse(localStorage.getItem(CHAVE))); } catch { return novo(); }
  };

  let gravado = '';
  const gravar = () => {
    gravado = JSON.stringify(E.s);
    try { localStorage.setItem(CHAVE, gravado); } catch { /* sem armazenamento: joga só nesta visita */ }
  };

  const E = (L.estado = {
    s: ler(),
    ouvintes: new Set(),
    aoMudar(f) { E.ouvintes.add(f); },
    // `em` só anda quando algo mudou de verdade: é ele que diz qual aparelho jogou por último.
    salvar() {
      if (JSON.stringify(E.s) !== gravado) { E.s.em = Date.now(); gravar(); }
      for (const f of E.ouvintes) f();
    },
    // Põe no lugar um progresso que veio de fora, sem fingir que foi jogado agora.
    trocar(dados) { E.s = completar(novo(), dados); gravar(); for (const f of E.ouvintes) f(); },
    // Outra aba do mesmo navegador salvou: usa o que ela guardou.
    reler() { E.s = ler(); gravado = JSON.stringify(E.s); },
    // Na conta do Google, o recomeço vale para todos os aparelhos; fora dela, entrar de novo traz o progresso de volta.
    apagar(naConta = false) {
      const { ajustes, zerado } = E.s;
      E.s = { ...novo(), ajustes, zerado: naConta ? Date.now() : zerado };
      E.salvar();
    },

    // ---------- Leituras ----------
    nivel: () => L.nivelDe(E.s.xp),
    fase: (mundo, i) => E.s.fases[`${mundo}-${i}`],
    estrelasDaFase: (mundo, i) => E.fase(mundo, i)?.e || 0,
    estrelasDoMundo: (mundo) => L.jornada[mundo].reduce((t, _, i) => t + E.estrelasDaFase(mundo, i), 0),
    totalEstrelas: () => L.MUNDOS.reduce((t, m) => t + E.estrelasDoMundo(m.id), 0),
    mundoCompleto: (mundo) => L.jornada[mundo].every((_, i) => E.estrelasDaFase(mundo, i) > 0),
    faseAberta(mundo, i) {
      if (i > 0) return E.estrelasDaFase(mundo, i - 1) > 0;
      const m = L.MUNDOS.findIndex((x) => x.id === mundo);
      return m === 0 || E.estrelasDaFase(L.MUNDOS[m - 1].id, L.FASES_POR_MUNDO - 1) > 0;
    },
    proximaFase() {
      for (const m of L.MUNDOS) for (let i = 0; i < L.FASES_POR_MUNDO; i++) if (!E.estrelasDaFase(m.id, i)) return { mundo: m.id, fase: i };
      return null;
    },
    resumo: () => ({ estrelas: E.totalEstrelas(), mundos: L.MUNDOS.filter((m) => E.mundoCompleto(m.id)).length, nivel: E.nivel().nivel }),
    sequenciaAtual() {
      const hoje = L.diaDe(), { dias, ultimo } = E.s.sequencia;
      return ultimo === hoje || ultimo === L.somarDias(hoje, -1) ? dias : 0;
    },

    // ---------- Ganhos ----------
    ganhar({ xp = 0, sementes = 0 }) {
      const antes = E.nivel().nivel;
      E.s.xp += Math.round(xp);
      E.s.sementes += sementes;
      const depois = E.nivel().nivel;
      if (depois > antes) {
        const premio = 25 * (depois - antes);
        E.s.sementes += premio;
        L.avisar?.nivel(depois, premio);
      }
    },
    gastar(n) {
      if (E.s.sementes < n) return false;
      E.s.sementes -= n;
      E.s.gastas += n;
      return true;
    },

    marcarDia() {
      const hoje = L.diaDe(), q = E.s.sequencia;
      if (q.ultimo === hoje) return;
      q.dias = q.ultimo === L.somarDias(hoje, -1) ? q.dias + 1 : 1;
      q.ultimo = hoje;
      E.s.stats.sequenciaMax = Math.max(E.s.stats.sequenciaMax, q.dias);
    },

    // ---------- Missões ----------
    missoes() {
      const m = E.s.missoes, dia = L.diaDe(), semana = L.semanaDe(dia);
      if (m.dia !== dia) Object.assign(m, { dia, prog: [0, 0, 0], pegas: [0, 0, 0], bau: 0 });
      if (m.semana !== semana) Object.assign(m, { semana, progS: [0, 0], pegasS: [0, 0] });
      const lista = (defs, prog, pegas) => defs.map((d, i) => {
        const def = L.missao(d.id);
        return { ...d, def, texto: def.texto(d.meta, d.extra), prog: Math.min(prog[i], d.meta), pronta: prog[i] >= d.meta, pega: !!pegas[i] };
      });
      return { dia: lista(L.missoesDoDia(dia), m.prog, m.pegas), semana: lista(L.missoesDaSemana(semana), m.progS, m.pegasS), bau: !!m.bau };
    },
    missoesParaPegar() {
      const m = E.missoes();
      return [...m.dia, ...m.semana].filter((x) => x.pronta && !x.pega).length + (m.dia.every((x) => x.pega) && !m.bau ? 1 : 0);
    },
    // Todo acontecimento do jogo passa por aqui.
    evento(nome, dados = {}) {
      const m = E.missoes();
      const somar = (lista, prog) => lista.forEach((x, i) => {
        if (x.def.evento !== nome || (x.def.filtro && !x.def.filtro(dados, x.extra))) return;
        const v = x.def.valor ? x.def.valor(dados) : 1, antes = prog[i];
        prog[i] = x.def.modo === 'max' ? Math.max(prog[i], v) : prog[i] + v;
        if (antes < x.meta && prog[i] >= x.meta) L.avisar?.missao(x.texto);
      });
      somar(m.dia, E.s.missoes.prog);
      somar(m.semana, E.s.missoes.progS);
    },
    pegarMissao(tipo, i) {
      const s = E.s.missoes, m = E.missoes();
      if (tipo === 'bau') {
        if (s.bau || !m.dia.every((x) => x.pega)) return null;
        s.bau = 1;
        E.ganhar(L.RECOMPENSA_BAU);
        return L.RECOMPENSA_BAU;
      }
      const x = m[tipo][i], pegas = tipo === 'dia' ? s.pegas : s.pegasS;
      if (!x?.pronta || x.pega) return null;
      pegas[i] = 1;
      E.s.stats.missoes++;
      const premio = tipo === 'dia' ? L.RECOMPENSA_DIA : L.RECOMPENSA_SEMANA;
      E.ganhar(premio);
      return premio;
    },

    // ---------- Medalhas ----------
    medalhas() {
      const x = E.resumo();
      return L.MEDALHAS.map((m) => {
        const valor = m.valor(E.s, x), grau = m.metas.filter((n) => valor >= n).length;
        return { ...m, atual: valor, grau, proxima: m.metas[grau] };
      });
    },
    conferirMedalhas() {
      for (const m of E.medalhas()) {
        const tinha = E.s.medalhas[m.id] || 0;
        for (let g = tinha; g < m.grau; g++) {
          E.s.medalhas[m.id] = g + 1;
          const premio = L.PREMIO_MEDALHA[m.secreta ? 1 : g];
          E.ganhar({ sementes: premio });
          L.avisar?.medalha(m, g, premio);
        }
      }
    },
  });
  gravado = JSON.stringify(E.s);
})();
