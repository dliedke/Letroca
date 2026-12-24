// A partida: escrever, enviar, dicas, combo, estrelas, relógio e resultado.
(function () {
  const L = Letroca, E = L.estado, $ = L.$;
  let J = null; // partida aberta

  const NOMES = { diario: 'Do dia', treino: 'Treino' };
  const FALAS = {
    alvo: ['Boa!', 'Isso aí!', 'Mandou bem!', 'Essa eu sabia!', 'Olha só!', 'Tá voando!', 'Que beleza!'],
    repetida: ['Essa você já achou!', 'De novo? Papagaio aqui sou eu!', 'Repetida não vale.'],
    desconhecida: ['Essa eu não conheço…', 'Hmm, não tem no meu dicionário.', 'Isso é papagaiês?'],
    letras: ['Faltou letra aí.'],
    palavrao: ['Opa! Tem criança no ninho!', 'Olha essa boca!', 'Tapa o ouvido, Lero!'],
  };
  const um = (l) => l[Math.floor(Math.random() * l.length)];
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

  // Onde cada modo guarda o tabuleiro. Mesmo formato em todos: e, a, b, r, d, p.
  const vazio = () => ({ e: 0, a: [], b: [], r: [], d: {}, p: 0, dicas: 0, m: 0, t: 0 });
  const guardado = ({ modo, mundo, fase }) => {
    if (modo === 'jornada') return (E.s.fases[`${mundo}-${fase}`] ||= vazio());
    if (modo === 'diario') return (E.s.diarios[L.diaDe()] ||= vazio());
    return E.s.andamento[modo];
  };

  // ---------- Começar ----------
  L.jogar = (o) => {
    let palavra;
    if (o.modo === 'jornada') palavra = L.jornada[o.mundo][o.fase];
    else if (o.modo === 'diario') palavra = L.palavraDoDia(L.diaDe());
    else {
      let a = E.s.andamento[o.modo];
      if (!a || o.nova) {
        const usadas = a?.usadas || [], tamanho = o.modo === 'relogio' ? L.tamanhoDaRodada(1) : o.tamanho || a?.tamanho || 6;
        palavra = L.sortearPalavra(tamanho, usadas);
        a = E.s.andamento[o.modo] = { ...vazio(), palavra, tamanho, usadas: [...usadas, palavra].slice(-60), ...(o.modo === 'relogio' ? { rodada: 1, total: 0, tempo: L.TEMPO_RODADA } : {}) };
      }
      palavra = a.palavra;
    }
    E.s.ultima = { modo: o.modo, mundo: o.mundo, fase: o.fase };
    abrir(o, palavra);
    E.salvar();
    if (L.rota !== 'jogo') L.ir('jogo'); else L.mostrar();
  };

  const abrir = (o, palavra) => {
    parar();
    const g = guardado(o);
    const { tab, desafio } = o.modo === 'jornada' ? L.montarFase(o.mundo, o.fase) : { tab: L.montarTabuleiro(palavra), desafio: { tipo: 'classica' } };
    // O dicionário e as fases mudam com o tempo: do progresso antigo fica só o que ainda está no quadro.
    for (const k of ['a', 'r']) g[k] = g[k].filter((n) => tab.conjunto.has(n));
    g.b = g.b.filter((n) => L.avaliar(tab, n, [], []) === 'bonus');
    J = { ...o, g, tab, desafio, ordem: L.embaralharLetras(palavra), dedo: [], combo: 0, comboAte: 0, xp: 0, sementes: 0, acertos: [], inicio: Date.now(), estrelasAntes: g.e, festejou: total(tab, g) };
    if (feitas()) darEstrelas(o.modo === 'relogio' ? 0 : L.estrelas(feitas(), tab.palavras.length));
  };
  // Palavra revelada por dica completa o quadro, mas não rende pontos.
  const total = (tab = J.tab, g = J.g) => g.a.length + g.r.length === tab.palavras.length;
  const feitas = () => J.g.a.length + J.g.r.length;

  // ---------- Desenho ----------
  L.telas.jogo = (tela) => {
    if (!J) return L.ir('inicio', true);
    L.fundo(J.modo === 'jornada' ? J.mundo : J.modo === 'relogio' ? 'carnaval' : J.modo === 'diario' ? 'ladeira' : 'floresta');
    const titulo = J.modo === 'jornada' ? `${L.mundo(J.mundo).nome} ${J.fase + 1}` : J.modo === 'relogio' ? `Rodada ${J.g.rodada}` : NOMES[J.modo];
    const n = J.tab.letras.length, relogio = J.modo === 'relogio';
    tela.innerHTML = `<div class="jogo">
<div class="jt"><button class="redondo" data-j="sair" aria-label="Voltar">${L.icone('voltar')}</button><h1>${titulo}</h1><span class="ficha">${L.icone('semente')}<span class="num" id="sementes">${L.fmt(E.s.sementes)}</span></span><button class="redondo" data-j="pausa" aria-label="Pausa e ajustes">${L.icone('pausa')}</button></div>
<section class="placar painel" aria-label="Placar"></section>
<section class="quadro painel" aria-label="Palavras do quadro"></section>
<section class="mesa" aria-label="Suas letras">
<div class="dono">${L.lero({ poleiro: false }).replace('viewBox="0 -34 250 384"', 'viewBox="20 -20 215 300"')}<p class="fala" aria-live="polite"></p><button class="bt pequeno folha seguir" data-j="seguir" hidden></button></div>
<div class="escrita" aria-live="off"></div>
<div class="letras ${n > 6 ? '' : 'uma'}" style="--n:${n};--col:${n > 6 ? Math.ceil(n / 2) : n}"></div>
<div class="acoes"><button class="bt claro" data-j="apagar" aria-label="Apagar">${L.icone('apagar')}</button><button class="bt mar" data-j="embaralhar" aria-label="Embaralhar">${L.icone('embaralhar')}</button><button class="bt" data-j="enviar">Enviar</button></div>
<div class="dicas"><button data-j="letra" aria-label="Uma letra, ${L.PRECO_DICA.letra} sementes">${L.icone('letra')}Letra <span class="preco">${L.icone('semente')}${L.PRECO_DICA.letra}</span></button><button data-j="letras" aria-label="Três letras ao acaso, ${L.PRECO_DICA.letras} sementes">${L.icone('pecas')}3 letras <span class="preco">${L.icone('semente')}${L.PRECO_DICA.letras}</span></button><button data-j="palavra">${L.icone('palavra')}Palavra <span class="preco">${L.icone('semente')}${L.PRECO_DICA.palavra}</span></button>${relogio ? `<button data-j="tempo">${L.icone('relogio')}+20 s <span class="preco">${L.icone('semente')}${L.PRECO_DICA.tempo}</span></button>` : ''}</div>
<p class="atalhos"><kbd>Enter</kbd> envia, <kbd>Espaço</kbd> embaralha, <kbd>Backspace</kbd> apaga</p>
</section></div>`;
    tela.onclick = (e) => {
      const p = e.target.closest('.letras .peca');
      if (p) return tocarPeca(+p.dataset.i);
      if (e.target.closest('.escrita .peca')) return apagar(+e.target.closest('.peca').dataset.p);
      const ate = e.target.closest('[data-ate]');
      if (ate) { const q = $('.quadro'), gr = $(`[data-tam="${ate.dataset.ate}"]`, q); return q.scrollTo({ top: gr.offsetTop - q.offsetTop - $('.resumo', q).offsetHeight - 8, behavior: L.calmo() ? 'auto' : 'smooth' }); }
      const b = e.target.closest('[data-j]');
      if (b) ACOES[b.dataset.j]?.();
      else if (e.target.closest('.lero')) { L.som.tocar('lero'); L.humor(tela, 'feliz falando'); }
    };
    pintarQuadro();
    pintarLetras();
    pintarEscrita();
    pintarPlacar();
    pintarSeguir();
    L.dizer(tela, feitas() ? `Faltam ${J.tab.palavras.length - feitas()}. Bora!` : J.desafio.texto ? `${J.desafio.nome}! ${J.desafio.texto(J.desafio)}` : J.modo === 'jornada' && J.fase === 0 ? L.mundo(J.mundo).fala : relogio ? `${J.tab.palavras.length} palavras. Valendo!` : `São ${J.tab.palavras.length} palavras aí.`);
    if (!L.calmo()) gsap.from('.letras .peca', { y: 80, opacity: 0, rotation: () => gsap.utils.random(-40, 40), duration: 0.5, stagger: 0.045, ease: 'back.out(1.6)', clearProps: 'all' });
    if (!E.s.tutorial) L.comoJogar(ligar); else ligar();
  };

  const pintarQuadro = (fim = false) => {
    const { tab, g } = J;
    const q = $('.quadro');
    q.dataset.porte = tab.palavras.length <= 12 ? 'p' : tab.palavras.length <= 24 ? 'm' : 'g';
    const temDe = (gr) => gr.palavras.filter((n) => g.a.includes(n) || g.r.includes(n)).length;
    // Quadro grande não cabe na tela: o resumo fixo mostra a conta de cada tamanho e leva até ele.
    const resumo = q.dataset.porte !== 'g' ? '' : `<div class="resumo">${tab.grupos.map((gr) => `<button data-ate="${gr.tamanho}" class="${temDe(gr) === gr.palavras.length ? 'completo' : ''}" aria-label="${gr.tamanho} letras: ${temDe(gr)} de ${gr.palavras.length}"><b>${gr.tamanho}</b>${temDe(gr)}/${gr.palavras.length}</button>`).join('')}</div>`;
    q.innerHTML = resumo + tab.grupos.map((gr) => {
      const tem = temDe(gr), falta = gr.palavras.length - tem;
      return `<div class="grupo ${falta ? '' : 'completo'}" data-tam="${gr.tamanho}"><h2><em>${gr.palavras.length}</em>${gr.palavras.length > 1 ? 'palavras' : 'palavra'} de ${gr.tamanho} letras<span>${falta ? (falta > 1 ? `faltam ${falta}` : 'falta 1') : 'completo'}</span></h2><div class="vagas">${gr.palavras.map((n) => vaga(n, fim)).join('')}</div></div>`;
    }).join('') + `<p class="extras" ${g.b.length ? '' : 'hidden'}>${plural(g.b.length, 'bônus', 'bônus')}: ${g.b.map(L.escrever).join(', ')}</p>`;
  };
  // Posições que já aparecem: as das dicas e a que o desafio da fase entrega.
  const abertas = (n) => {
    const deGraca = { iniciais: 0, finais: n.length - 1 }[J.desafio.tipo], d = J.g.d[n] || [];
    return deGraca === undefined || d.includes(deGraca) ? d : [...d, deGraca];
  };
  const vaga = (n, fim) => {
    const { g, tab } = J, achada = g.a.includes(n), revelada = g.r.includes(n), mostra = achada || revelada || fim;
    const letras = [...L.escrever(n)], dicas = abertas(n);
    const classe = achada ? 'achada' + (n.length === tab.letras.length ? ' toda' : '') : revelada ? 'revelada' : fim ? 'perdida' : J.desafio.palavras?.includes(n) ? 'dourada' : '';
    return `<span class="vaga ${classe}" data-n="${mostra ? n : ''}" ${mostra ? `role="img" aria-label="${L.escrever(n)}"` : 'aria-hidden="true"'}>${letras.map((l, i) => `<i class="${!mostra && dicas.includes(i) ? 'dica' : ''}">${mostra || dicas.includes(i) ? l : ''}</i>`).join('')}</span>`;
  };
  const elVaga = (n) => {
    const i = J.tab.palavras.indexOf(n);
    return document.querySelectorAll('.quadro .vaga')[i];
  };

  // Letra misteriosa: a peça mostra “?” até aparecer numa palavra do quadro.
  const oculta = (l) => J.desafio.tipo === 'misterio' && l === J.desafio.letra && !J.fim && ![...J.g.a, ...J.g.r].some((n) => n.includes(l));
  const face = (l) => (oculta(l) ? '?' : l);
  const pintarLetras = () => {
    $('.letras').innerHTML = [...J.ordem].map((l, i) => `<button class="peca ${E.s.loja.peca} ${J.dedo.includes(i) ? 'usada' : ''} ${oculta(l) ? 'oculta' : ''}" data-i="${i}" aria-label="Letra ${oculta(l) ? 'misteriosa' : l.toUpperCase()}">${face(l)}</button>`).join('');
  };
  const pintarEscrita = () => {
    const el = $('.escrita');
    el.innerHTML = J.dedo.length ? J.dedo.map((i, p) => `<button class="peca ${E.s.loja.peca}" data-p="${p}" aria-label="Tirar ${oculta(J.ordem[i]) ? 'a misteriosa' : J.ordem[i].toUpperCase()}">${face(J.ordem[i])}</button>`).join('') : '<span class="vazio">Toque nas letras ou digite</span>';
    document.querySelectorAll('.letras .peca').forEach((p, i) => p.classList.toggle('usada', J.dedo.includes(i)));
  };
  const pintarPlacar = () => {
    const el = $('.placar');
    if (!el || !J) return;
    const t = J.tab.palavras.length, f = feitas();
    if (J.modo === 'relogio') {
      const passou = L.passouRodada(J.tab, J.g.a);
      el.innerHTML = `<span class="tempo num" id="tempo"></span><div><div class="barra" style="--p:${Math.min(100, (J.g.a.length / Math.ceil(t / 2)) * 100)};--cor:${passou ? 'var(--folha)' : 'var(--coral)'}"><i></i></div><small>${passou ? 'Rodada garantida!' : `Ache ${Math.ceil(t / 2)} palavras ou uma letroca`}</small></div><span class="grande num">${L.fmt(J.g.total + J.g.p)}</span><div class="combo"></div>`;
      pintarTempo();
    } else {
      el.innerHTML = `<span><span class="grande num">${f}</span><small> de ${t}</small></span><div class="metas" style="--p:${(f / t) * 100}"><i></i>${L.METAS_ESTRELAS.map((m, i) => L.icone('estrela').replace('class="ic', `style="left:${m * 100}%" class="ic ${J.g.e > i ? 'tem' : ''}`)).join('')}</div><span class="grande num">${L.fmt(J.g.p)}</span>${J.desafio.texto ? '<p class="desafio"></p>' : ''}<div class="combo"></div>`;
      pintarDesafio();
    }
    pintarCombo();
  };
  const pintarDesafio = () => {
    const el = $('.desafio'), { desafio: d, g } = J;
    if (!el) return;
    const resta = Math.ceil(L.TEMPO_CORRIDA - g.t);
    const conta = g.m && d.meta ? 'Cumprido!' : d.tipo === 'ouro' ? `${d.palavras.filter((n) => g.a.includes(n)).length} de 3`
      : d.tipo === 'corrida' ? (resta > 0 ? `${Math.min(g.a.length, d.meta)} de ${d.meta}, ${resta} s` : 'O tempo acabou, a fase não')
      : d.tipo === 'pedido' ? `${Math.min(L.progressoDoDesafio(d, g), d.meta)} de ${d.meta} com ${d.letra.toUpperCase()}` : d.tipo === 'embalo' ? `combo ${d.meta}` : d.tipo === 'grandes' ? '4 letras ou mais' : '';
    el.classList.toggle('cumprido', !!(g.m && d.meta));
    el.innerHTML = `${L.icone(d.icone)}<b>${d.nome}</b>${conta ? `<span>${conta}</span>` : ''}`;
  };
  // Paga a meta do desafio, uma vez por fase.
  const conferirDesafio = () => {
    const { desafio: d, g } = J;
    if (g.m || !L.cumpriuDesafio(d, g, J.combo)) return false;
    g.m = 1;
    J.xp += L.PREMIO_DESAFIO.xp;
    J.sementes += L.PREMIO_DESAFIO.sementes;
    E.ganhar(L.PREMIO_DESAFIO);
    return true;
  };
  const pintarCombo = () => {
    const el = $('.combo');
    if (!el) return;
    const vivo = J.combo > 1;
    el.classList.toggle('vivo', vivo);
    if (vivo) el.innerHTML = `Combo ${J.combo} <span>×${L.multiplicador(J.combo).toLocaleString('pt-BR')}</span><div class="barra"><i></i></div>`;
  };
  const pintarTempo = () => {
    const el = $('#tempo');
    if (!el) return;
    const s = Math.ceil(J.g.tempo);
    el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    el.classList.toggle('pressa', s <= 15);
  };
  const pintarSeguir = () => {
    const b = $('.seguir');
    if (!b) return;
    const pode = J.modo === 'relogio' ? L.passouRodada(J.tab, J.g.a) : J.modo === 'treino' ? feitas() > 0 : J.g.e > 0;
    b.hidden = !pode;
    b.innerHTML = `${J.modo === 'relogio' ? 'Próxima' : J.modo === 'treino' ? 'Encerrar' : 'Concluir'} ${L.icone('avancar')}`;
  };

  // ---------- Escrever ----------
  const tocarPeca = (i) => {
    if (J.fim) return;
    const p = J.dedo.indexOf(i);
    if (p >= 0) return apagar(p);
    L.som.tocar('peca', J.dedo.length);
    L.vibrar(8);
    J.dedo.push(i);
    pintarEscrita();
    if (!L.calmo()) gsap.from('.escrita .peca:last-child', { scale: 0.4, y: 26, duration: 0.24, ease: 'back.out(2.2)' });
  };
  const apagar = (p = J.dedo.length - 1) => {
    if (p < 0 || J.fim) return;
    J.dedo.splice(p, 1);
    L.som.tocar('apagar');
    pintarEscrita();
  };
  const embaralhar = () => {
    if (J.fim) return;
    L.som.tocar('embaralhar');
    const escrito = J.dedo.map((i) => J.ordem[i]);
    J.ordem = L.embaralharLetras(J.tab.letras, J.ordem);
    // O que já estava escrito continua escrito, agora apontando para as novas posições.
    const livres = [...J.ordem].map((l, i) => [l, i]);
    J.dedo = escrito.map((l) => livres.splice(livres.findIndex(([x]) => x === l), 1)[0][1]);
    pintarLetras();
    pintarEscrita();
    if (!L.calmo()) gsap.from('.letras .peca', { x: () => gsap.utils.random(-90, 90), y: () => gsap.utils.random(-30, 30), rotation: () => gsap.utils.random(-180, 180), duration: 0.42, ease: 'back.out(1.5)', clearProps: 'transform' });
  };

  // ---------- Enviar ----------
  const enviar = () => {
    if (J.fim || !J.dedo.length) return;
    const n = J.dedo.map((i) => J.ordem[i]).join(''), tela = $('#tela');
    const tipo = J.g.r.includes(n) ? 'repetida' : L.avaliar(J.tab, n, J.g.a, J.g.b);
    if (tipo === 'alvo' || tipo === 'letroca' || tipo === 'bonus') return acertar(n, tipo);

    L.som.tocar(tipo === 'repetida' ? 'repetida' : tipo === 'palavrao' ? 'lero' : 'erro');
    L.vibrar(tipo === 'repetida' ? 20 : [30, 40, 30]);
    L.dizer(tela, tipo === 'curta' ? `Precisa de ${J.tab.minimo} letras ou mais.` : um(FALAS[tipo]), 'ruim');
    L.humor(tela, tipo === 'palavrao' ? 'tapado' : 'nega', tipo === 'palavrao' ? 1800 : 600);
    if (tipo === 'desconhecida') { J.combo = 0; pintarCombo(); }
    if (tipo === 'palavrao') { E.s.stats.palavroes++; E.conferirMedalhas(); E.salvar(); }
    if (tipo === 'repetida') { const v = J.tab.conjunto.has(n) && elVaga(n); if (v) { rolarAte(v); v.classList.remove('pisca'); void v.offsetWidth; v.classList.add('pisca'); } }
    const esc = $('.escrita');
    esc.classList.remove('treme'); void esc.offsetWidth; esc.classList.add('treme');
    const quem = J;
    if (tipo !== 'curta') setTimeout(() => { if (J === quem && J.dedo.map((i) => J.ordem[i]).join('') === n) { J.dedo = []; pintarEscrita(); } }, 330);
  };

  const rolarAte = (v) => {
    const q = $('.quadro'), y = v.getBoundingClientRect().top - q.getBoundingClientRect().top + q.scrollTop - q.clientHeight / 2 + 15;
    q.scrollTo({ top: y, behavior: 'auto' });
  };

  const acertar = (n, tipo) => {
    const agora = Date.now(), tela = $('#tela'), s = E.s.stats;
    L.falar(L.escrever(n)); // antes de tudo: a fala cala os efeitos
    J.combo = tipo === 'bonus' ? J.combo : agora < J.comboAte ? J.combo + 1 : 1;
    J.comboAte = agora + L.JANELA_COMBO;
    const pontos = L.pontuar(n, tipo, J.combo);
    // Repetir uma fase já completa rende um quarto do XP.
    const xp = Math.max(1, Math.round((pontos / 10) * (J.g.rep ? 0.25 : 1)));
    const sementes = J.g.rep ? 0 : tipo === 'letroca' ? 5 : tipo === 'bonus' ? 2 : (n.length >= 5 ? 1 : 0) + (J.desafio.palavras?.includes(n) ? L.SEMENTES_OURO : 0);
    const misteriosa = J.desafio.tipo === 'misterio' && oculta(J.desafio.letra);
    const origem = [...document.querySelectorAll('.escrita .peca')].map((p) => p.getBoundingClientRect());

    J.g.p += pontos;
    J.xp += xp;
    J.sementes += sementes;
    (tipo === 'bonus' ? J.g.b : J.g.a).push(n);
    J.dedo = [];
    E.marcarDia();
    E.ganhar({ xp, sementes });
    s.pontos += pontos;
    if (tipo === 'bonus') { s.bonus++; E.evento('bonus', { n }); } else {
      s.palavras++;
      if (n.length >= 7) s.longas++;
      E.evento('palavra', { n });
      if (tipo === 'letroca') { s.letrocas++; E.evento('letroca', { n }); }
      s.comboMax = Math.max(s.comboMax, J.combo);
      E.evento('combo', { combo: J.combo });
      J.acertos.push(agora);
      if (J.acertos.length >= 5 && agora - J.acertos[J.acertos.length - 5] <= 10000) s.raio = 1;
      if (new Date().getHours() < 5) s.madrugada = 1;
    }
    E.evento('pontos', { pontos });
    if (J.modo === 'relogio') J.g.tempo = Math.min(300, J.g.tempo + L.segundosPorPalavra(n));

    const estrelas = J.modo === 'relogio' ? 0 : L.estrelas(feitas(), J.tab.palavras.length);
    const novas = darEstrelas(estrelas), cumpriu = conferirDesafio(), descobriu = misteriosa && !oculta(J.desafio.letra);

    // Som e animação
    if (descobriu) pintarLetras();
    pintarEscrita();
    pintarQuadro();
    pintarPlacar();
    pintarSeguir();
    $('#sementes').textContent = L.fmt(E.s.sementes);
    if (tipo === 'letroca') gritar(n); else { L.som.tocar(tipo === 'bonus' ? 'bonus' : 'certo', n.length, J.combo); L.vibrar(18); }
    const faltam = J.tab.palavras.length - feitas();
    L.dizer(tela, cumpriu ? `Desafio cumprido! +${L.PREMIO_DESAFIO.sementes} sementes` : tipo === 'letroca' ? 'LETROCA!' : tipo === 'bonus' ? `“${L.escrever(n)}” é bônus! +2 sementes` : descobriu ? `A misteriosa era ${J.desafio.letra.toUpperCase()}!` : J.desafio.palavras?.includes(n) && !J.g.rep ? `Palavra de ouro! +${L.SEMENTES_OURO} sementes` : faltam === 1 ? 'Só falta uma!' : J.combo > 2 ? `Combo ${J.combo}!` : um(FALAS.alvo), cumpriu || tipo === 'letroca' ? 'top' : 'bom');
    L.humor(tela, 'feliz falando');
    voar(n, tipo, origem, pontos);
    if (cumpriu) { L.festa(0.5); setTimeout(() => L.som.tocar('moeda'), 450); }
    novas.forEach((i, k) => setTimeout(() => {
      L.som.tocar('estrela', i);
      const ic = document.querySelectorAll('.metas .ic')[i];
      if (ic && !L.calmo()) gsap.from(ic, { scale: 3, rotation: 180, duration: 0.6, ease: 'back.out(2)' });
    }, 500 + k * 250));

    E.conferirMedalhas();
    E.salvar();
    if (faltam === 0) concluirQuadro();
  };

  // Estrelas valem uma vez só: quem volta e melhora recebe a diferença.
  const darEstrelas = (estrelas) => {
    const novas = [];
    if (J.modo === 'relogio' || J.modo === 'treino') { J.g.e = Math.max(J.g.e, estrelas); return novas; }
    for (let i = J.g.e; i < estrelas; i++) {
      novas.push(i);
      J.xp += 25;
      J.sementes += 8;
      E.ganhar({ xp: 25, sementes: 8 });
      if (J.modo === 'jornada') E.evento('estrela', {});
      if (i === 0 && J.modo === 'diario') { E.s.stats.diarios++; E.evento('diario', {}); }
      if (i === 2 && !J.g.dicas) E.s.stats.semDica++;
    }
    J.g.e = Math.max(J.g.e, estrelas);
    return novas;
  };

  const voar = (n, tipo, origem, pontos) => {
    const alvo = tipo === 'bonus' ? $('.extras') : elVaga(n);
    if (!alvo) return;
    rolarAte(alvo);
    if (L.calmo() || !origem.length) return;
    const casas = tipo === 'bonus' ? null : [...alvo.children];
    if (casas) gsap.set(casas, { opacity: 0 });
    origem.forEach((r, i) => {
      const fim = (casas ? casas[i] : alvo).getBoundingClientRect();
      const v = document.createElement('span');
      v.className = `peca voa ${E.s.loja.peca}`;
      v.textContent = n[i];
      Object.assign(v.style, { left: r.left + 'px', top: r.top + 'px' });
      v.style.setProperty('--t', r.width + 'px');
      document.body.append(v);
      const esc = (casas ? fim.width : 14) / r.width;
      gsap.to(v, { x: fim.left - r.left + (fim.width * (casas ? 1 : 0.3) - r.width) / 2, y: fim.top - r.top + (fim.height - r.height) / 2, scale: esc, rotation: gsap.utils.random(-25, 25), duration: 0.42, delay: i * 0.028, ease: 'power2.in', onComplete: () => {
        v.remove();
        if (casas?.[i]) gsap.fromTo(casas[i], { opacity: 1, scale: 1.7 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', clearProps: 'all' });
      } });
    });
    const e = $('.escrita').getBoundingClientRect(), m = document.createElement('span');
    m.className = 'mais';
    m.textContent = `+${pontos}`;
    Object.assign(m.style, { left: e.left + e.width / 2 + 'px', top: e.top - 6 + 'px' });
    document.body.append(m);
    gsap.fromTo(m, { xPercent: -50, scale: 0.4 }, { y: -70, scale: 1 + Math.min(J.combo, 8) * 0.06, duration: 0.5, ease: 'back.out(2)' });
    gsap.to(m, { opacity: 0, y: -110, delay: 0.55, duration: 0.3, onComplete: () => m.remove() });
  };

  const gritar = (n) => {
    L.som.tocar('letroca');
    L.vibrar([30, 40, 30, 40, 80]);
    L.festa(1, 0.55);
    if (L.calmo()) return;
    const d = document.createElement('div');
    d.className = 'grito';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = [...L.escrever(n)].map((l) => `<span class="peca">${l}</span>`).join('');
    d.style.setProperty('--t', `min(96px, calc((100vw - 48px - ${n.length * 5}px) / ${n.length}))`);
    document.body.append(d);
    gsap.timeline({ onComplete: () => d.remove() })
      .from(d.children, { scale: 0, rotation: -120, stagger: 0.05, duration: 0.5, ease: 'back.out(2)' })
      .to(d.children, { y: -26, stagger: 0.04, duration: 0.16, yoyo: true, repeat: 1, ease: 'sine.out' })
      .to(d.children, { y: -190, opacity: 0, stagger: 0.03, duration: 0.3, ease: 'back.in(1.5)' }, '+=0.15');
  };

  // ---------- Dicas ----------
  const pagar = (preco) => {
    if (E.gastar(preco)) { $('#sementes').textContent = L.fmt(E.s.sementes); return true; }
    L.som.tocar('erro');
    L.dizer($('#tela'), 'Faltam sementes! Missões dão bastante.', 'ruim');
    L.humor($('#tela'), 'nega', 600);
    return false;
  };
  const faltando = () => J.tab.palavras.filter((n) => !J.g.a.includes(n) && !J.g.r.includes(n));
  const dicaLetra = () => {
    if (J.fim) return;
    // Continua a palavra que já tem mais letras abertas; senão, a mais curta.
    const c = faltando().filter((n) => abertas(n).length < n.length - 1).sort((a, b) => abertas(b).length - abertas(a).length || a.length - b.length)[0];
    if (!c) return L.dizer($('#tela'), 'Já dei letra demais!', 'ruim');
    if (!pagar(L.PRECO_DICA.letra)) return;
    (J.g.d[c] ||= []).push([...c].findIndex((_, i) => !abertas(c).includes(i)));
    J.g.dicas++;
    L.som.tocar('dica');
    pintarQuadro();
    const v = elVaga(c);
    rolarAte(v);
    v.classList.add('pisca');
    L.dizer($('#tela'), 'Uma letrinha no capricho.', 'bom');
    E.salvar();
  };
  const dicaLetras = () => {
    if (J.fim) return;
    const saem = L.sortearLetras(faltando(), abertas, 3);
    if (!saem.length) return L.dizer($('#tela'), 'Já dei letra demais!', 'ruim');
    if (!pagar(L.PRECO_DICA.letras)) return;
    for (const [n, i] of saem) (J.g.d[n] ||= []).push(i);
    J.g.dicas++;
    L.som.tocar('dica');
    pintarQuadro();
    rolarAte(elVaga(saem[0][0]));
    for (const [n] of saem) elVaga(n).classList.add('pisca');
    L.dizer($('#tela'), saem.length > 1 ? `${saem.length} letras ao vento!` : 'Só sobrou uma letra para dar.', 'bom');
    E.salvar();
  };
  const dicaPalavra = () => {
    if (J.fim) return;
    const f = faltando(), n = f[Math.floor(Math.random() * f.length)];
    if (!n || !pagar(L.PRECO_DICA.palavra)) return;
    L.falar(L.escrever(n)); // antes de tudo: a fala cala os efeitos
    J.g.r.push(n);
    J.g.dicas++;
    darEstrelas(J.modo === 'relogio' ? 0 : L.estrelas(feitas(), J.tab.palavras.length));
    L.som.tocar('dica');
    pintarLetras();
    pintarEscrita();
    pintarQuadro();
    pintarPlacar();
    pintarSeguir();
    const v = elVaga(n);
    rolarAte(v);
    v.classList.add('pisca');
    L.dizer($('#tela'), `Era “${L.escrever(n)}”.`, 'bom');
    E.conferirMedalhas();
    E.salvar();
    if (!faltando().length) concluirQuadro();
  };
  const dicaTempo = () => {
    if (J.fim || J.modo !== 'relogio' || !pagar(L.PRECO_DICA.tempo)) return;
    J.g.tempo += 20;
    L.som.tocar('dica');
    pintarTempo();
    E.salvar();
  };

  // ---------- Relógio do jogo ----------
  let quadroAnim = 0, ultimo = 0, segundo = 0, desdeSalvo = 0;
  const parar = () => { cancelAnimationFrame(quadroAnim); quadroAnim = 0; };
  const ligar = () => { parar(); if (!J || J.fim || L.rota !== 'jogo') return; ultimo = performance.now(); quadroAnim = requestAnimationFrame(bater); };
  const bater = (t) => {
    if (!J || J.fim || L.rota !== 'jogo') return parar();
    const dt = Math.min(1, (t - ultimo) / 1000);
    ultimo = t;
    // Janela aberta ou aba escondida: tudo pausa, inclusive o combo.
    if (L.janelaAberta() || document.hidden) J.comboAte += dt * 1000;
    else {
      E.s.stats.tempo += dt;
      if (J.combo > 0) {
        const r = J.comboAte - Date.now();
        if (r <= 0) { J.combo = 0; pintarCombo(); } else if (J.combo > 1) $('.combo .barra')?.style.setProperty('--p', (r / L.JANELA_COMBO) * 100);
      }
      if (J.desafio.tipo === 'corrida' && !J.g.m && J.g.t < L.TEMPO_CORRIDA) {
        const antes = Math.ceil(J.g.t);
        J.g.t += dt;
        if (Math.ceil(J.g.t) !== antes) pintarDesafio();
      }
      if (J.modo === 'relogio') {
        J.g.tempo = Math.max(0, J.g.tempo - dt);
        const s = Math.ceil(J.g.tempo);
        if (s !== segundo) { segundo = s; pintarTempo(); if (s <= 10 && s > 0) L.som.tocar('tique', s <= 3); }
        if ((desdeSalvo += dt) > 5) { desdeSalvo = 0; E.salvar(); }
        if (J.g.tempo <= 0) return tempoAcabou();
      }
    }
    quadroAnim = requestAnimationFrame(bater);
  };

  // ---------- Fim ----------
  const ganhos = (xp, sementes, pontos) => `<div class="ganhos">${pontos === undefined ? '' : `<span>${L.fmt(pontos)} pontos</span>`}<span style="color:var(--roxo)">+${L.fmt(xp)} XP</span><span>${L.icone('semente')} +${L.fmt(sementes)}</span></div>`;
  const tres = (e) => `<div class="tres" role="img" aria-label="${e} de 3 estrelas">${[1, 2, 3].map((n) => L.icone('estrela').replace('class="ic', `class="ic ${e >= n ? 'tem' : ''}`)).join('')}</div>`;
  const animarTres = () => { if (!L.calmo()) gsap.from('.tres .ic.tem', { scale: 0, rotation: -200, stagger: 0.18, duration: 0.6, delay: 0.2, ease: 'back.out(2)' }); };

  const concluirQuadro = () => {
    J.fim = true;
    parar();
    // Conta como tabuleiro completo só quem achou, não quem comprou tudo.
    if (!J.g.r.length && !J.g.rep) { E.s.stats.perfeitas++; }
    if (J.modo === 'relogio') J.g.p += 500;
    E.conferirMedalhas();
    E.salvar();
    const quem = J;
    setTimeout(() => { if (J === quem && L.rota === 'jogo') (J.modo === 'relogio' ? proximaRodada : resultado)(); }, L.calmo() ? 500 : 1700);
  };

  const resultado = () => {
    J.fim = true;
    parar();
    const { g, tab } = J, t = tab.palavras.length, f = feitas(), tudo = f === t, jornada = J.modo === 'jornada';
    if (tudo) L.festa(1.4);
    [0, 1, 2].slice(0, g.e).forEach((i) => setTimeout(() => L.som.tocar('estrela', i), 250 + i * 190));
    const i = jornada ? L.MUNDOS.findIndex((m) => m.id === J.mundo) : 0;
    const seguinte = !jornada ? null : J.fase < L.FASES_POR_MUNDO - 1 ? { mundo: J.mundo, fase: J.fase + 1 } : L.MUNDOS[i + 1] && { mundo: L.MUNDOS[i + 1].id, fase: 0 };
    const novoMundo = seguinte && seguinte.mundo !== J.mundo;
    const falta = g.e < 3 ? L.faltamPara(g.e + 1, f, t) : 0;
    const texto = tudo ? 'Você achou tudo! O Lero está sem palavras.' : `${f} de ${t} palavras. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`} para a próxima estrela.`;
    const depois = seguinte && L.DESAFIOS[L.tipoDaFase(seguinte.mundo, seguinte.fase)];
    const perdidas = J.modo === 'treino' ? faltando() : [];
    const bt = [];
    if (J.modo === 'treino') bt.push('<button class="bt" data-acao="outro">Outras letras</button>', '<button class="bt claro" data-acao="tamanho">Mudar o tamanho</button>');
    else {
      if (seguinte) bt.push(`<button class="bt" data-acao="proxima">${novoMundo ? `Ir para ${L.mundo(seguinte.mundo).nome}` : 'Próxima fase'}</button>`);
      if (J.modo === 'diario') bt.push('<button class="bt" data-acao="copiar">Copiar resultado</button>');
      if (!tudo) bt.push('<button class="bt mar" data-acao="voltar">Continuar procurando</button>');
      if (tudo && jornada) bt.push('<button class="bt claro" data-acao="repetir">Jogar de novo</button>');
    }
    bt.push(`<button class="bt claro" data-acao="sair">${jornada ? 'Ver o mapa' : 'Início'}</button>`);
    L.janela(`<h2>${tudo ? 'Quadro completo!' : g.e === 2 ? 'Muito bom!' : g.e ? 'Passou!' : 'Fim de treino'}</h2>${tres(g.e)}<p>${texto}${g.m ? ' Desafio cumprido!' : ''}</p>${ganhos(J.xp, J.sementes, g.p)}${depois?.icone ? `<p class="aseguir">${L.icone(depois.icone)} A seguir: <b>${depois.nome}</b></p>` : ''}${perdidas.length ? `<div class="falta">${perdidas.map((n) => `<span>${L.escrever(n)}</span>`).join('')}</div>` : ''}<div class="botoes">${bt.join('')}</div>`, {
      classe: 'centro', obrigatoria: true,
      acoes: {
        proxima: () => { L.fecharJanela(); L.jogar({ modo: 'jornada', ...seguinte }); },
        voltar: () => { L.fecharJanela(); J.fim = false; ligar(); },
        repetir: () => { L.fecharJanela(); Object.assign(g, { a: [], b: [], r: [], d: {}, p: 0, t: 0, rep: (g.rep || 0) + 1 }); L.jogar({ modo: 'jornada', mundo: J.mundo, fase: J.fase }); },
        outro: () => { L.fecharJanela(); L.jogar({ modo: 'treino', nova: true, tamanho: g.tamanho }); },
        tamanho: () => { E.s.andamento.treino = null; L.escolherTreino(true); },
        copiar: async (b) => {
          const [, mes, dia] = L.diaDe().split('-');
          const txt = `Letroca ${dia}/${mes}: ${'★'.repeat(g.e)}${'☆'.repeat(3 - g.e)}\n${f} de ${t} palavras, ${L.fmt(g.p)} pontos${E.sequenciaAtual() > 1 ? `\n${E.sequenciaAtual()} dias seguidos` : ''}`;
          b.textContent = (await L.copiar(txt)) ? 'Copiado!' : 'Não deu para copiar';
        },
        sair: () => { L.fecharJanela(); if (J.modo === 'treino') E.s.andamento.treino = null; E.salvar(); L.ir(jornada ? 'jornada' : 'inicio'); },
      },
    });
    animarTres();
  };

  // ---------- Contra o relógio ----------
  const proximaRodada = () => {
    const g = J.g, rodada = g.rodada + 1, tamanho = L.tamanhoDaRodada(rodada), feitos = g.p;
    E.evento('rodada', {});
    E.s.stats.rodadaMax = Math.max(E.s.stats.rodadaMax, rodada);
    const sobra = Math.round(Math.min(40, g.tempo * 0.4)), palavra = L.sortearPalavra(tamanho, g.usadas), perdidas = faltando();
    E.ganhar({ xp: 30, sementes: 5 });
    const xp = J.xp + 30, sementes = J.sementes + 5;
    E.s.andamento.relogio = { ...vazio(), palavra, tamanho, rodada, total: g.total + feitos, tempo: L.TEMPO_RODADA + sobra, usadas: [...g.usadas, palavra].slice(-60), xp: (g.xp || 0) + xp, sementes: (g.sementes || 0) + sementes };
    E.s.recordes.relogio = Math.max(E.s.recordes.relogio, g.total + feitos);
    E.conferirMedalhas();
    E.salvar();
    J.fim = true;
    parar();
    L.som.tocar('rodada');
    L.festa(0.7);
    L.janela(`<h2>Rodada ${rodada - 1} vencida!</h2>${ganhos(xp, sementes, g.total + feitos)}<p>${sobra ? `${plural(sobra, 'segundo', 'segundos')} de sobra ${sobra === 1 ? 'vai' : 'vão'} com você. ` : ''}Agora são ${tamanho} letras.</p>${perdidas.length ? `<div class="falta">${perdidas.map((n) => `<span>${L.escrever(n)}</span>`).join('')}</div>` : ''}<div class="botoes"><button class="bt" data-acao="ir">Valendo!</button></div>`, {
      classe: 'centro', obrigatoria: true, acoes: { ir: () => { L.fecharJanela(); L.jogar({ modo: 'relogio' }); } },
    });
  };
  const tempoAcabou = () => {
    if (L.passouRodada(J.tab, J.g.a)) return proximaRodada();
    const g = J.g, pontos = g.total + g.p, antes = E.s.recordes.relogio, recorde = pontos > antes && pontos > 0;
    J.fim = true;
    parar();
    L.som.tocar('fim');
    L.humor($('#tela'), 'nega');
    E.s.recordes.relogio = Math.max(antes, pontos);
    E.s.andamento.relogio = null;
    E.salvar();
    J.dedo = [];
    pintarEscrita();
    pintarQuadro(true);
    const perdidas = faltando();
    if (recorde && antes) L.festa(1.2);
    L.janela(`<h2>${recorde && antes ? 'Recorde novo!' : 'Acabou o tempo!'}</h2><p>Você chegou à rodada ${g.rodada}.${recorde || !antes ? '' : ` Seu recorde é ${L.fmt(antes)}.`}</p>${ganhos((g.xp || 0) + J.xp, (g.sementes || 0) + J.sementes, pontos)}<p><b>Ficaram faltando:</b></p><div class="falta">${perdidas.map((n) => `<span>${L.escrever(n)}</span>`).join('')}</div><div class="botoes"><button class="bt" data-acao="de-novo">Tentar de novo</button><button class="bt claro" data-acao="sair">Início</button></div>`, {
      classe: 'centro', obrigatoria: true,
      acoes: { 'de-novo': () => { L.fecharJanela(); L.jogar({ modo: 'relogio', nova: true }); }, sair: () => { L.fecharJanela(); L.ir('inicio'); } },
    });
  };

  // ---------- Entradas dos outros modos ----------
  L.escolherTreino = (nova) => {
    const a = E.s.andamento.treino;
    L.janela(`<h2>Treino</h2><p>Sem relógio e sem limite. Quantas letras?</p><div class="trio" style="grid-template-columns:repeat(4,minmax(0,1fr))">${L.TAMANHOS_TREINO.map((n) => `<button data-acao="n${n}" aria-label="${n} letras" style="display:grid;justify-items:center;padding:4px 0 12px"><span class="peca ${E.s.loja.peca}" style="--t:62px">${n}</span></button>`).join('')}</div>${a && !nova ? `<div class="botoes"><button class="bt mar" data-acao="retomar">Voltar ao treino aberto</button></div>` : ''}`, {
      aoFechar: () => { if (nova) L.ir('inicio'); },
      acoes: {
        ...Object.fromEntries(L.TAMANHOS_TREINO.map((n) => ['n' + n, () => { L.fecharSemAviso(); L.jogar({ modo: 'treino', nova: true, tamanho: n }); }])),
        retomar: () => { L.fecharSemAviso(); L.jogar({ modo: 'treino' }); },
      },
    });
  };
  L.escolherRelogio = () => {
    const a = E.s.andamento.relogio;
    if (!a) return L.jogar({ modo: 'relogio', nova: true });
    L.janela(`<h2>Contra o relógio</h2><p>Você parou na rodada ${a.rodada}, com ${Math.ceil(a.tempo)} segundos e ${L.fmt(a.total + a.p)} pontos.</p><div class="botoes"><button class="bt" data-acao="retomar">Continuar</button><button class="bt claro" data-acao="nova">Começar do zero</button></div>`, {
      acoes: { retomar: () => { L.fecharJanela(); L.jogar({ modo: 'relogio' }); }, nova: () => { L.fecharJanela(); L.jogar({ modo: 'relogio', nova: true }); } },
    });
  };

  const pausa = () => {
    if (J.fim) return;
    L.som.tocar('clique');
    L.abrirAjustes();
  };
  const seguir = () => {
    if (J.fim) return;
    L.som.tocar('clique');
    if (J.modo === 'relogio') proximaRodada(); else resultado();
  };
  const sair = () => { L.som.tocar('clique'); L.ir(J.modo === 'jornada' ? 'jornada' : 'inicio'); };
  const ACOES = { sair, pausa, seguir, apagar: () => apagar(), embaralhar, enviar, letra: dicaLetra, letras: dicaLetras, palavra: dicaPalavra, tempo: dicaTempo };

  // Teclado do computador
  document.addEventListener('keydown', (e) => {
    if (L.rota !== 'jogo' || !J || J.fim || L.janelaAberta() || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'Enter') { if (e.target.closest?.('[data-j]') && !J.dedo.length) return; e.preventDefault(); enviar(); }
    else if (k === ' ') { e.preventDefault(); embaralhar(); }
    else if (k === 'Backspace') { e.preventDefault(); apagar(); }
    else if (k === 'Escape') { if (J.dedo.length) { J.dedo = []; pintarEscrita(); } else pausa(); }
    else if (k.length === 1) {
      const l = L.normalizar(k);
      const i = [...J.ordem].findIndex((x, p) => x === l && !J.dedo.includes(p));
      if (i >= 0) tocarPeca(i);
      else if (/^[a-z]$/.test(l)) { L.som.tocar('apagar'); $('.escrita').classList.remove('treme'); void $('.escrita').offsetWidth; $('.escrita').classList.add('treme'); }
    }
  });

  L.sairDoJogo = () => { parar(); E.salvar(); };
  L.temPartida = () => !!J;
  L.religar = ligar;
  L._jogo = () => J; // para os testes
})();
