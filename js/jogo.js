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
    fora: ['Essa existe, mas não está no quadro.', 'Boa ideia, mas o quadro quer outra.'],
    palavrao: ['Opa! Tem criança no ninho!', 'Olha essa boca!', 'Tapa o ouvido, Lero!'],
  };
  const um = (l) => l[Math.floor(Math.random() * l.length)];
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

  // Onde cada modo guarda o tabuleiro. Mesmo formato em todos: e, a, b, r, d, p.
  const vazio = () => ({ e: 0, a: [], b: [], r: [], c: [], d: {}, p: 0, dicas: 0, m: 0, t: 0 });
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
    L.som.novaFase([o.modo, o.mundo, o.fase, palavra].join(' '));
    E.salvar();
    if (L.rota !== 'jogo') L.ir('jogo'); else L.mostrar();
  };

  const abrir = (o, palavra) => {
    parar();
    const g = guardado(o);
    const { tab, desafio } = o.modo === 'jornada' ? L.montarFase(o.mundo, o.fase) : L.montarLivre(palavra);
    // O dicionário e as fases mudam com o tempo: do progresso antigo fica só o que ainda está no quadro.
    for (const k of ['a', 'r', 'c']) g[k] = g[k].filter((n) => tab.conjunto.has(n));
    g.b = g.b.filter((n) => L.avaliar(tab, n, [], []) === 'bonus');
    J = { ...o, g, tab, desafio, ordem: L.embaralharLetras(L.mesa(desafio, tab, g) || tab.letras), dedo: [], virou: '', baloes: false, combo: 0, comboAte: 0, xp: 0, sementes: 0, acertos: [], inicio: Date.now(), certas: 0, dobro: 0, premiada: '', roubada: -1, espera: desafio.tipo === 'mare' ? L.TEMPO_MARE : L.MACACO.chega, estrelasAntes: g.e, festejou: total(tab, g) };
    sortearPremiada();
    if (feitas()) darEstrelas(o.modo === 'relogio' ? 0 : L.estrelas(feitas(), tab.palavras.length));
  };
  // g.r são palavras reveladas por uma dica que não existe mais: quem já as tinha continua com elas no quadro.
  const total = (tab = J.tab, g = J.g) => g.a.length + g.r.length === tab.palavras.length;
  const feitas = () => J.g.a.length + J.g.r.length;

  // ---------- Desenho ----------
  L.telas.jogo = (tela) => {
    if (!J) return L.ir('inicio', true);
    L.fundo(J.modo === 'jornada' ? J.mundo : J.modo === 'relogio' ? 'carnaval' : J.modo === 'diario' ? 'ladeira' : 'floresta');
    const titulo = J.modo === 'jornada' ? `${L.mundo(J.mundo).nome} ${J.fase + 1}` : J.modo === 'relogio' ? `Rodada ${J.g.rodada}` : NOMES[J.modo];
    const relogio = J.modo === 'relogio', preco = (k) => `<span class="preco">${L.icone('semente')}${L.PRECO_DICA[k]}</span>`;
    J.baloes = false;
    tela.innerHTML = `<div class="jogo ${J.tab.letras.length > 8 ? 'longa' : ''}">
<div class="jt"><button class="redondo" data-j="sair" aria-label="Voltar">${L.icone('voltar')}</button><h1>${titulo}</h1><span class="ficha">${L.icone('semente')}<span class="num" id="sementes">${L.fmt(E.s.sementes)}</span></span><button class="redondo" data-j="pausa" aria-label="Pausa e ajustes">${L.icone('pausa')}</button></div>
<section class="placar painel" aria-label="Placar"></section>
<section class="quadro painel" aria-label="Palavras do quadro"></section>
<section class="mesa" aria-label="Suas letras">
<div class="dono">${L.lero({ poleiro: false }).replace('viewBox="0 -34 250 384"', 'viewBox="20 -20 215 300"')}<p class="fala" aria-live="polite"></p><button class="bt pequeno folha seguir" data-j="seguir" aria-keyshortcuts="ArrowRight" hidden></button></div>
<div class="escrita" aria-live="off"></div>
<div class="letras"></div>
<div class="acoes"><button class="bt claro" data-j="apagar" aria-label="Apagar">${L.icone('apagar')}</button><button class="bt mar" data-j="embaralhar" aria-label="Embaralhar">${L.icone('embaralhar')}</button><button class="bt" data-j="enviar">Enviar</button></div>
<div class="dicas"><button data-j="letras" aria-keyshortcuts="1" aria-label="${letrasDaDica()} letras ao acaso, ${L.PRECO_DICA.letras} sementes">${L.icone('pecas')}${letrasDaDica()} letras ${preco('letras')}<kbd>1</kbd></button><button data-j="charada" aria-keyshortcuts="2" aria-label="Charada: o Lero descreve uma palavra, ${L.PRECO_DICA.charada} sementes">${L.icone('balao')}Charada ${preco('charada')}<kbd>2</kbd></button>${relogio ? `<button data-j="tempo" aria-keyshortcuts="3" aria-label="Mais 20 segundos, ${L.PRECO_DICA.tempo} sementes">${L.icone('relogio')}+20 s ${preco('tempo')}<kbd>3</kbd></button>` : ''}</div>
<p class="atalhos"><kbd>Enter</kbd> envia, <kbd>Espaço</kbd> embaralha, <kbd>Backspace</kbd> apaga, <kbd>Esc</kbd> limpa</p>
</section></div>`;
    tela.onclick = (e) => {
      const p = e.target.closest('.letras .peca');
      if (p) return tocarPeca(+p.dataset.i);
      if (e.target.closest('.escrita .peca')) return apagar(+e.target.closest('.peca').dataset.p);
      const ate = e.target.closest('[data-ate]');
      if (ate) { const q = $('.quadro'), gr = $(`[data-tam="${ate.dataset.ate}"]`, q); return q.scrollTo({ top: gr.offsetTop - q.offsetTop - $('.resumo', q).offsetHeight - 8, behavior: L.calmo() ? 'auto' : 'smooth' }); }
      const balao = e.target.closest('[data-b]');
      if (balao) return estourar(balao);
      // A casa é pequena no celular: vale tocar em qualquer ponto da palavra, a não ser que ela tenha charada para ouvir.
      const v = e.target.closest('.vaga'), raspavel = v && $('.prata', v);
      if (raspavel && (raspavel === e.target || !v.dataset.c)) return raspar(J.tab.palavras[[...document.querySelectorAll('.quadro .vaga')].indexOf(v)]);
      const descrita = e.target.closest('[data-c]');
      if (descrita) return contarCharada(J.g.c[descrita.dataset.c]);
      const b = e.target.closest('[data-j]');
      if (b) ACOES[b.dataset.j]?.();
      else if (e.target.closest('.lero') && charada()) contarCharada(charada());
      else if (e.target.closest('.lero')) { L.som.tocar('lero'); L.humor(tela, 'feliz falando'); }
    };
    pintarQuadro();
    pintarLetras();
    pintarEscrita();
    pintarPlacar();
    pintarSeguir();
    L.dizer(tela, feitas() ? `Faltam ${J.tab.palavras.length - feitas()}. Bora!` : J.desafio.texto ? `${J.desafio.nome}! ${J.desafio.texto(J.desafio)}` : J.modo === 'jornada' && J.fase === 0 ? L.mundo(J.mundo).fala : relogio ? `${J.tab.palavras.length} palavras. Valendo!` : `São ${J.tab.palavras.length} palavras aí.${Object.keys(J.desafio.presentes).length ? ' Já abri umas letras!' : ''}`);
    if (!L.calmo()) gsap.from('.letras .peca', { y: 80, opacity: 0, rotation: () => gsap.utils.random(-40, 40), duration: 0.5, stagger: 0.045, ease: 'back.out(1.6)', clearProps: 'all' });
    const comecar = () => (J.desafio.rival && !feitas() ? entradaDoChefao(ligar) : ligar());
    if (!E.s.tutorial) L.comoJogar(comecar); else comecar();
  };

  const pintarQuadro = (fim = false) => {
    const { tab, g } = J;
    const q = $('.quadro');
    q.dataset.porte = tab.palavras.length <= 12 ? 'p' : tab.palavras.length <= 24 ? 'm' : 'g';
    const ve = J.desafio.tipo === 'neblina' && !fim ? L.semNeblina(tab, g) : null;
    const tamanho = (gr) => (ve && !gr.palavras.some((n) => ve.has(n)) ? '?' : gr.tamanho);
    const temDe = (gr) => gr.palavras.filter((n) => g.a.includes(n) || g.r.includes(n)).length;
    // Quadro grande não cabe na tela: o resumo fixo mostra a conta de cada tamanho e leva até ele.
    const resumo = q.dataset.porte !== 'g' ? '' : `<div class="resumo">${tab.grupos.map((gr) => `<button data-ate="${gr.tamanho}" class="${temDe(gr) === gr.palavras.length ? 'completo' : ''}" aria-label="${tamanho(gr)} letras: ${temDe(gr)} de ${gr.palavras.length}"><b>${tamanho(gr)}</b>${temDe(gr)}/${gr.palavras.length}</button>`).join('')}</div>`;
    q.innerHTML = resumo + tab.grupos.map((gr) => {
      const tem = temDe(gr), falta = gr.palavras.length - tem;
      return `<div class="grupo ${falta ? '' : 'completo'}" data-tam="${gr.tamanho}"><h2><em>${gr.palavras.length}</em>${gr.palavras.length > 1 ? 'palavras' : 'palavra'} de ${tamanho(gr)} letras<span>${falta ? (falta > 1 ? `faltam ${falta}` : 'falta 1') : 'completo'}</span></h2><div class="vagas">${gr.palavras.map((n) => (ve && !ve.has(n) ? '<span class="vaga nevoa" aria-hidden="true"><i></i></span>' : vaga(n, fim))).join('')}</div></div>`;
    }).join('') + `<p class="extras" ${g.b.length ? '' : 'hidden'}>${plural(g.b.length, 'bônus', 'bônus')}: ${g.b.map(L.escrever).join(', ')}</p>`;
  };
  // Posições que já aparecem: as das dicas e as que o desafio da fase entrega.
  const abertas = (n) => [...new Set([...(J.g.d[n] || []), ...L.entregues(J.desafio, n, J.g)])];
  const prata = (n) => L.prataDe(J.desafio, n, abertas(n));
  // Para sortear casas, a prateada conta como aberta: ela é de quem raspa.
  const semVez = (n) => [...abertas(n), prata(n)].filter((i) => i >= 0);
  const letrasDaDica = () => L.letrasDaDica(J.tab.palavras.length);
  const chegou = () => feitas() >= J.desafio.chega;
  const vaga = (n, fim) => {
    const { g, tab, desafio: d } = J, achada = g.a.includes(n), revelada = g.r.includes(n), mostra = achada || revelada || fim;
    const letras = [...L.escrever(n)], dicas = abertas(n), raspavel = mostra ? -1 : prata(n);
    const classe = achada ? 'achada' + (n.length === tab.tamanho ? ' toda' : '') : revelada ? 'revelada' : fim ? 'perdida' : d.palavras?.includes(n) ? 'dourada' : d.tipo === 'visita' && !chegou() && !L.cabe(n, d.base) ? 'espera' : '';
    const descrita = mostra ? -1 : g.c.indexOf(n);
    const par = d.familias ? d.familias.findIndex((f) => f.includes(n)) : -1, estrela = d.curingas?.includes(n) ? L.descobertas(n, tab.letras)[0] : -1;
    // Pistas de cada casa: a cor da letra, o lugar do curinga e o que bate com o segredo do cofre.
    const pista = (i) => [
      !mostra && dicas.includes(i) ? 'dica' : d.cores && !mostra ? `cor cor${d.cores[n[i]]}` : '',
      i === estrela && 'estrela', i === raspavel && 'prata', achada && d.tipo === 'cofre' && n[i] === d.chave[i] && 'certa',
    ].filter(Boolean).join(' ');
    return `<span class="vaga ${classe} ${par >= 0 ? `par par${par}` : ''} ${descrita >= 0 ? 'descrita' : ''}" ${descrita >= 0 ? `data-c="${descrita}"` : ''} data-n="${mostra ? n : ''}" ${mostra ? `role="img" aria-label="${L.escrever(n)}"` : 'aria-hidden="true"'}>${letras.map((l, i) => `<i class="${pista(i)}">${mostra || dicas.includes(i) ? l : i === estrela ? '★' : ''}</i>`).join('')}</span>`;
  };
  const elVaga = (n) => {
    const i = J.tab.palavras.indexOf(n);
    return document.querySelectorAll('.quadro .vaga')[i];
  };

  const face = (l) => (l === '*' ? J.virou || '★' : l);
  const nome = (l) => (l === '*' ? 'curinga' : l.toUpperCase());
  const daLetra = (l) => [E.s.loja.peca, l === '*' && 'curinga', J.desafio.cores && `cor${J.desafio.cores[l]}`];
  const CORES = ['vermelha, círculo', 'verde, triângulo', 'amarela, quadrado'];
  const pintarLetras = () => {
    const el = $('.letras'), t = J.ordem.length, gelo = J.desafio.tipo === 'gelo';
    // O número de peças muda no meio da partida: visita, intrusa e faxina.
    el.classList.toggle('uma', t <= 6);
    $('.mesa').style.setProperty('--n', t); // vale também para a faixa da palavra escrita
    el.style.setProperty('--col', t > 6 ? Math.ceil(t / 2) : t);
    el.innerHTML = [...J.ordem].map((l, i) => {
      const presa = i === J.roubada, classes = [...daLetra(l), J.dedo.includes(i) && 'usada', presa && (gelo ? 'gelada' : 'roubada'), l === J.premiada && 'premiada'].filter(Boolean).join(' ');
      const dito = presa ? (gelo ? `${nome(l)} congelada` : `O macaco levou o ${nome(l)}`) : l === '*' ? 'Curinga, vale qualquer letra' : `Letra ${nome(l)}${l === J.premiada ? ', vale o dobro' : ''}${J.desafio.cores ? `, ${CORES[J.desafio.cores[l]]}` : ''}`;
      return `<button class="peca ${classes}" data-i="${i}" aria-label="${dito}">${presa && !gelo ? L.rival('macaco') : l === '*' ? '★' : l}</button>`;
    }).join('');
  };
  const pintarEscrita = () => {
    const el = $('.escrita');
    el.innerHTML = J.dedo.length ? J.dedo.map((i, p) => `<button class="peca ${daLetra(J.ordem[i]).filter(Boolean).join(' ')}" data-p="${p}" aria-label="Tirar ${nome(J.ordem[i])}">${face(J.ordem[i])}</button>`).join('') : '<span class="vazio">Toque nas letras ou digite</span>';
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
      el.innerHTML = `<span><span class="grande num">${f}</span><small> de ${t}</small></span><div class="metas" style="--p:${(f / t) * 100}"><i></i>${L.METAS_ESTRELAS.map((m, i) => L.icone('estrela').replace('class="ic', `style="left:${m * 100}%" class="ic ${J.g.e > i ? 'tem' : ''}`)).join('')}</div><span class="grande num">${L.fmt(J.g.p)}</span>${J.desafio.texto ? '<button class="desafio" data-j="explicar"></button>' : ''}<div class="combo"></div>`;
      pintarDesafio();
    }
    pintarCombo();
  };
  const pintarDesafio = () => {
    const el = $('.desafio'), { desafio: d, g } = J;
    if (!el) return;
    const feito = L.progressoDoDesafio(d, g, J);
    // Ao repetir a fase o prêmio não volta, mas o chefão e a charada voltam.
    const pago = d.rival || d.chave ? feito >= d.meta : !!(g.m && d.meta);
    el.className = `desafio ${d.charada ? 'charada' : ''} ${pago ? 'cumprido' : ''}`;
    if (d.rival) {
      const vida = pago ? 0 : Math.max(0, d.meta - feito);
      el.innerHTML = `${L.rival(d.mundo)}<span class="vida"><b>${d.rival.nome}</b><span class="barra" style="--p:${(vida / d.meta) * 100}"><i></i></span></span><span class="conta">${pago ? 'Vencido!' : `${vida} de vida`}</span>`;
      return;
    }
    const conta = pago ? (d.chave ? `Era ${L.escrever(d.chave)}!` : 'Cumprido!') : CONTAS[d.tipo]?.(d, g, Math.min(feito, d.meta || 0));
    el.innerHTML = `${L.icone(d.icone)}<b>${d.nome}</b>${conta ? `<span class="conta">${conta}</span>` : ''}`;
  };
  const casinhas = (itens, feita = Boolean) => `<span class="casinhas">${itens.map((x) => `<i class="${feita(x) ? 'feita' : ''}">${x}</i>`).join('')}</span>`;
  const emDobro = () => `Dobro em ${plural(J.dobro, 'palavra', 'palavras')}`;
  // O que a faixa do desafio mostra ao lado do nome.
  const CONTAS = {
    ouro: (d, g) => `${d.palavras.filter((n) => g.a.includes(n)).length} de 3`,
    corrida: (d, g, feito) => (g.t < L.TEMPO_CORRIDA ? `${feito} de ${d.meta}, ${Math.ceil(L.TEMPO_CORRIDA - g.t)} s` : 'O tempo acabou, a fase não'),
    pedido: (d, g, feito) => `${feito} de ${d.meta} com ${d.letra.toUpperCase()}`,
    embalo: (d) => `combo ${d.meta}`,
    grandes: () => '4 letras ou mais',
    macaco: () => (J.roubada >= 0 ? `Levou o ${J.ordem[J.roubada].toUpperCase()}!` : 'De olho nas letras…'),
    mare: () => `Onda em ${Math.max(0, Math.ceil(J.espera))} s`,
    corrente: (d, g, feito) => (g.a.length ? `${feito} de ${d.meta}, agora com ${g.a.at(-1).at(-1).toUpperCase()}` : `0 de ${d.meta}`),
    adivinha: (d, g) => (g.r.includes(d.chave) ? `Era ${L.escrever(d.chave)}.` : d.charada),
    premiada: () => (J.premiada ? `${J.premiada.toUpperCase()} vale o dobro` : ''),
    tropeco: (d, g, feito) => `${feito} de ${d.meta} sem errar`,
    curinga: (d, g) => `${d.curingas.filter((n) => g.a.includes(n)).length} de ${d.curingas.length} com ★`,
    cores: () => 'cor da casa = cor da letra',
    visita: (d) => (chegou() ? `O ${d.letra.toUpperCase()} chegou!` : `Chega em ${plural(d.chega - feitas(), 'palavra', 'palavras')}`),
    intrusa: (d) => (feitas() >= d.sai ? `Era o ${d.letra.toUpperCase()}!` : `Vai embora em ${plural(d.sai - feitas(), 'palavra', 'palavras')}`),
    faxina: () => plural(J.ordem.length, 'letra na mesa', 'letras na mesa'),
    cofre: (d, g) => (g.r.includes(d.chave) ? `Era ${L.escrever(d.chave)}.` : casinhas([...L.escrever(d.chave)].map((l, i) => (L.abertasDoCofre(d.chave, g.a).includes(i) ? l : '')))),
    gemeas: (d, g, feito) => `${feito} de ${d.meta} famílias`,
    bingo: (d, g) => casinhas(J.tab.grupos.map((gr) => gr.tamanho), (t) => g.a.some((n) => n.length === t)),
    domino: () => `cada palavra derruba ${L.PEDRAS_DOMINO}`,
    raspadinha: (d, g) => plural(L.raspadas(d, g), 'raspada', 'raspadas'),
    baloes: (d, g) => (J.baloes ? 'Estoure um!' : J.dobro ? emDobro() : `Sobem em ${plural(L.BALOES_A_CADA - (g.a.length % L.BALOES_A_CADA), 'palavra', 'palavras')}`),
    gelo: () => (J.roubada >= 0 ? `O ${J.ordem[J.roubada].toUpperCase()} congelou!` : 'Que frio…'),
    bau: (d, g) => (J.dobro ? emDobro() : `Abre em ${3 - (g.a.length % 3)}`),
  };
  // Paga a meta do desafio, uma vez por fase.
  const conferirDesafio = () => {
    const { desafio: d, g } = J;
    if (g.m || !L.cumpriuDesafio(d, g, J)) return false;
    g.m = 1;
    const premio = d.premio || L.PREMIO_DESAFIO;
    J.xp += premio.xp;
    J.sementes += premio.sementes;
    E.ganhar(premio);
    return true;
  };
  const explicar = () => {
    L.som.tocar('clique');
    L.dizer($('#tela'), J.desafio.texto(J.desafio));
  };

  // ---------- Bichos e surpresas ----------
  const entradaDoChefao = (depois) => {
    const { rival, mundo } = J.desafio;
    L.som.tocar('rodada');
    L.janela(`<div class="cartaz">${L.rival(mundo)}</div><h2>${rival.nome}</h2><p>“${rival.entrada}”</p><p>Cada palavra tira vida do chefão. As longas batem mais forte, e a <b>letroca</b> é golpe especial!</p><div class="botoes"><button class="bt" data-acao="fechar">Encarar!</button></div>`, { classe: 'centro', enter: true, aoFechar: depois });
    if (!L.calmo()) gsap.from('.cartaz .rival', { scale: 0, rotation: -40, duration: 0.7, ease: 'back.out(2)' });
  };
  const golpear = (dano, caiu) => {
    const r = $('.desafio .rival');
    if (!r || L.calmo()) return;
    if (caiu) gsap.from(r, { rotation: -360, scale: 1.9, duration: 0.8, ease: 'power2.out', clearProps: 'all' });
    else gsap.fromTo(r, { x: -3 - dano }, { x: 0, duration: 0.6, ease: 'elastic.out(1.6, .25)', clearProps: 'all' });
    const p = r.getBoundingClientRect(), m = document.createElement('span');
    m.className = 'mais dano';
    m.textContent = `−${dano}`;
    Object.assign(m.style, { left: p.right + 14 + 'px', top: p.top + 'px' });
    document.body.append(m);
    gsap.fromTo(m, { scale: 0.4 }, { y: -26, scale: 1, duration: 0.45, ease: 'back.out(2)' });
    gsap.to(m, { opacity: 0, delay: 0.7, duration: 0.3, onComplete: () => m.remove() });
  };
  // O brilho vai para uma letra que ainda serve para alguma coisa.
  const sortearPremiada = () => {
    if (J.desafio.tipo !== 'premiada') return;
    const uteis = [...new Set(faltando().join(''))], outras = uteis.filter((l) => l !== J.premiada);
    J.premiada = um(outras.length ? outras : uteis) || '';
  };
  // Peças que podem sumir por um tempo sem deixar o quadro impossível.
  const dispensaveis = () => {
    const falta = faltando();
    return [...J.ordem].map((_, i) => i).filter((i) => !J.dedo.includes(i) && falta.some((n) => L.cabe(n, J.ordem.slice(0, i) + J.ordem.slice(i + 1))));
  };
  const roubar = () => {
    J.espera = L.MACACO.fica;
    const livres = dispensaveis();
    if (!livres.length) return;
    J.roubada = um(livres);
    L.som.tocar('repetida');
    L.vibrar(20);
    pintarLetras();
    pintarDesafio();
    L.dizer($('#tela'), `Ei! O macaco levou o ${J.ordem[J.roubada].toUpperCase()}!`, 'ruim');
    if (!L.calmo()) gsap.from('.letras .roubada .rival', { y: -70, rotation: 50, duration: 0.5, ease: 'back.out(1.8)' });
  };
  const devolver = () => {
    J.espera = L.MACACO.chega;
    if (J.roubada < 0) return;
    J.roubada = -1;
    pintarLetras();
    pintarDesafio();
  };
  const congelar = (n) => {
    const usadas = dispensaveis().filter((i) => n.includes(J.ordem[i]));
    if (!usadas.length) return;
    J.roubada = um(usadas);
    J.espera = L.TEMPO_GELO;
    pintarLetras();
  };
  // Põe na mesa as letras que a fase pede agora. Devolve o que o Lero tem a dizer, se algo mudou.
  const arrumar = () => {
    const mesa = L.mesa(J.desafio, J.tab, J.g), antes = J.ordem, nova = mesa && L.arrumarMesa(antes, mesa);
    if (!mesa || nova === antes) return '';
    porNaMesa(nova);
    pintarLetras();
    if (J.desafio.tipo === 'visita') {
      if (!L.calmo()) gsap.from('.letras .peca:last-child', { y: -160, rotation: 200, duration: 0.8, ease: 'bounce.out', clearProps: 'all' });
      return `Chegou o ${J.desafio.letra.toUpperCase()}! Agora tem palavra nova.`;
    }
    if (J.desafio.tipo === 'intrusa') return `A intrusa era o ${J.desafio.letra.toUpperCase()}! Já foi tarde.`;
    const foram = [...L.arrumarMesa(nova, antes).slice(nova.length).toUpperCase()];
    return `Varri o ${foram.length > 1 ? `${foram.slice(0, -1).join(', ')} e o ${foram.at(-1)}` : foram[0]}! Não ${foram.length > 1 ? 'servem' : 'serve'} mais.`;
  };
  const onda = () => {
    J.espera = L.TEMPO_MARE;
    L.som.tocar('embaralhar');
    trocarLugares();
    pintarDesafio();
    if (L.calmo()) return;
    const c = $('.letras').getBoundingClientRect(), o = document.createElement('div');
    o.className = 'onda';
    Object.assign(o.style, { top: c.top - 14 + 'px', height: c.height + 20 + 'px' });
    document.body.append(o);
    gsap.fromTo(o, { xPercent: -110 }, { xPercent: 110, duration: 1.1, ease: 'sine.inOut', onComplete: () => o.remove() });
  };
  const acharSementes = () => {
    J.sementes += L.SEMENTES_SURPRESA;
    E.ganhar({ sementes: L.SEMENTES_SURPRESA });
    setTimeout(() => L.som.tocar('moeda'), 450);
  };
  // Abre casas ao acaso no quadro. Devolve as que abriu, em pares [palavra, posição].
  const abrirLetras = (quantas) => {
    const saem = L.sortearLetras(faltando(), semVez, quantas);
    for (const [n, i] of saem) (J.g.d[n] ||= []).push(i);
    return saem;
  };
  const piscar = (saem) => { for (const [n] of saem) elVaga(n).classList.add('pisca'); };
  // Prêmio do baú e do balão: o que o Lero conta e as casas que abriram.
  const surpresa = (letras) => {
    const premio = L.sortearSurpresa(J.g.rep);
    if (premio === 'sementes') { acharSementes(); return { conta: `+${L.SEMENTES_SURPRESA} sementes!`, saem: [] }; }
    const saem = premio === 'letras' ? abrirLetras(letras) : [];
    if (saem.length) return { conta: `${plural(saem.length, 'letra', 'letras')} de graça!`, saem };
    J.dobro = 2;
    return { conta: '2 palavras em dobro!', saem };
  };
  // As letras do dominó caem uma depois da outra.
  const tombar = (saem) => {
    setTimeout(() => L.som.tocar('domino', saem.length), 380);
    if (!L.calmo()) saem.forEach(([n, i], k) => gsap.from(elVaga(n).children[i], { rotation: -100, y: -14, transformOrigin: '100% 100%', duration: 0.55, delay: 0.38 + k * 0.14, ease: 'bounce.out', clearProps: 'all' }));
  };
  const raspar = (n) => {
    if (J.fim) return;
    const { desafio: d, g } = J, tela = $('#tela');
    if (!L.raspadas(d, g)) { L.som.tocar('repetida'); return L.dizer(tela, 'Acabaram as raspadas. Ache uma palavra e ganhe outra!', 'ruim'); }
    const premiada = d.premiadas.includes(n) && !g.rep;
    (g.d[n] ||= []).push(d.prata[n]);
    L.som.tocar('raspar');
    L.vibrar([8, 20, 8]);
    if (premiada) acharSementes();
    pintarQuadro();
    pintarDesafio();
    $('#sementes').textContent = L.fmt(E.s.sementes);
    L.dizer(tela, premiada ? `Tinha +${L.SEMENTES_SURPRESA} sementes aí embaixo!` : `Raspou, achou: ${n[d.prata[n]].toUpperCase()}!`, premiada ? 'top' : 'bom');
    E.salvar();
    if (L.calmo()) return;
    const casa = elVaga(n).children[d.prata[n]], r = casa.getBoundingClientRect();
    gsap.from(casa, { scale: 1.6, rotation: 12, duration: 0.4, ease: 'back.out(2)', clearProps: 'all' });
    for (let i = 0; i < 9; i++) {
      const p = document.createElement('span');
      p.className = 'raspa';
      Object.assign(p.style, { left: r.left + r.width * Math.random() + 'px', top: r.top + r.height * Math.random() + 'px' });
      document.body.append(p);
      gsap.to(p, { x: gsap.utils.random(-38, 38), y: gsap.utils.random(20, 80), rotation: gsap.utils.random(-300, 300), opacity: 0, duration: gsap.utils.random(0.5, 0.9), ease: 'power1.in', onComplete: () => p.remove() });
    }
  };
  // Três balões sobem na frente do quadro e esperam: estoura um, os outros vão embora.
  const soltarBaloes = () => {
    const b = document.createElement('div');
    b.className = 'baloes';
    b.innerHTML = [0, 1, 2].map((i) => `<button data-b="${i}" aria-label="Estourar o balão ${i + 1}">${L.balao(i)}</button>`).join('');
    $('.jogo').append(b);
    if (!L.calmo()) gsap.from(b.children, { y: 320, opacity: 0, duration: 1.1, delay: 0.35, stagger: 0.13, ease: 'back.out(1.1)' });
  };
  const estourar = (balao) => {
    if (J.fim || !J.baloes) return;
    J.baloes = false;
    const caixa = balao.parentNode, { conta, saem } = surpresa(3), r = balao.getBoundingClientRect();
    L.som.tocar('estouro');
    L.vibrar(25);
    pintarQuadro();
    piscar(saem);
    pintarDesafio();
    $('#sementes').textContent = L.fmt(E.s.sementes);
    L.dizer($('#tela'), `Pá! ${conta}`, 'top');
    L.humor($('#tela'), 'feliz falando');
    E.salvar();
    if (L.calmo()) return caixa.remove();
    caixa.inert = true;
    gsap.killTweensOf(caixa.children);
    globalThis.confetti?.({ particleCount: 26, spread: 360, startVelocity: 15, gravity: 0.8, ticks: 60, scalar: 0.8, origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height * 0.4) / innerHeight }, disableForReducedMotion: true });
    gsap.to(balao, { scale: 1.5, opacity: 0, duration: 0.13 });
    gsap.to([...caixa.children].filter((x) => x !== balao), { y: -innerHeight, x: () => gsap.utils.random(-60, 60), duration: 1.3, stagger: 0.1, ease: 'power1.in', onComplete: () => caixa.remove() });
  };
  // Tudo isto anda pelo relógio da partida, que para quando há janela aberta.
  const VEZ = {
    mare: () => onda(),
    macaco: () => (J.roubada >= 0 ? devolver() : roubar()),
    gelo: () => devolver(),
  };
  const andarBichos = (dt) => {
    const { tipo } = J.desafio;
    if (!VEZ[tipo] || !faltando().length) return;
    const antes = Math.ceil(J.espera);
    J.espera -= dt;
    if (J.espera <= 0) VEZ[tipo](); else if (tipo === 'mare' && Math.ceil(J.espera) !== antes) pintarDesafio();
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
    b.innerHTML = `${J.modo === 'relogio' ? 'Próxima' : J.modo === 'treino' ? 'Encerrar' : 'Concluir'} ${L.icone('avancar')}<kbd>→</kbd>`;
  };

  // ---------- Escrever ----------
  const tocarPeca = (i, virou = '') => {
    if (J.fim) return;
    if (i === J.roubada) return L.dizer($('#tela'), J.desafio.tipo === 'gelo' ? 'Essa congelou! Ache outra palavra.' : 'Essa está com o macaco!', 'ruim');
    const p = J.dedo.indexOf(i);
    if (p >= 0) return apagar(p);
    if (J.ordem[i] === '*') J.virou = virou; // pelo teclado, o curinga já sabe que letra é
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
    trocarLugares();
  };
  // Troca as peças da mesa. O que já estava escrito continua escrito, apontando para as novas posições.
  const porNaMesa = (ordem) => {
    const escrito = J.dedo.map((i) => J.ordem[i]), levada = J.ordem[J.roubada], livres = [...ordem].map((l, i) => [l, i]);
    const pegar = (l) => { const k = livres.findIndex(([x]) => x === l); return k < 0 ? -1 : livres.splice(k, 1)[0][1]; };
    J.ordem = ordem;
    J.dedo = escrito.map(pegar).filter((i) => i >= 0);
    J.roubada = levada ? pegar(levada) : -1;
  };
  const trocarLugares = () => {
    porNaMesa(L.embaralharLetras(J.ordem, J.ordem));
    pintarLetras();
    pintarEscrita();
    if (!L.calmo()) gsap.from('.letras .peca', { x: () => gsap.utils.random(-90, 90), y: () => gsap.utils.random(-30, 30), rotation: () => gsap.utils.random(-180, 180), duration: 0.42, ease: 'back.out(1.5)', clearProps: 'transform' });
  };

  // ---------- Enviar ----------
  const enviar = () => {
    if (J.fim || !J.dedo.length) return;
    const escrito = J.dedo.map((i) => J.ordem[i]).join(''), tela = $('#tela');
    const n = escrito.includes('*') ? L.resolverCuringa(J.tab, escrito, [...J.g.a, ...J.g.r], J.g.b, J.virou) : escrito;
    const tipo = J.g.r.includes(n) ? 'repetida' : L.avaliar(J.tab, n, J.g.a, J.g.b);
    if (tipo === 'alvo' || tipo === 'letroca' || tipo === 'bonus') return acertar(n, tipo);

    L.som.tocar(tipo === 'repetida' || tipo === 'fora' ? 'repetida' : tipo === 'palavrao' ? 'lero' : 'erro');
    L.vibrar(tipo === 'repetida' || tipo === 'fora' ? 20 : [30, 40, 30]);
    L.dizer(tela, tipo === 'curta' ? `Precisa de ${J.tab.minimo} letras ou mais.` : um(FALAS[tipo]), 'ruim');
    L.humor(tela, tipo === 'palavrao' ? 'tapado' : 'nega', tipo === 'palavrao' ? 1800 : 600);
    if (tipo === 'desconhecida') { J.combo = 0; J.certas = 0; pintarCombo(); pintarDesafio(); }
    if (tipo === 'palavrao') { E.s.stats.palavroes++; E.conferirMedalhas(); E.salvar(); }
    if (tipo === 'repetida') { const v = J.tab.conjunto.has(n) && elVaga(n); if (v) { rolarAte(v); v.classList.remove('pisca'); void v.offsetWidth; v.classList.add('pisca'); } }
    const esc = $('.escrita');
    esc.classList.remove('treme'); void esc.offsetWidth; esc.classList.add('treme');
    const quem = J;
    if (tipo !== 'curta') setTimeout(() => { if (J === quem && J.dedo.map((i) => J.ordem[i]).join('') === escrito) { J.dedo = []; pintarEscrita(); } }, 330);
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
    const premiou = !!J.premiada && n.includes(J.premiada), elos = J.desafio.tipo === 'corrente' && tipo !== 'bonus' ? L.elos([...J.g.a, n]) : 0;
    const vezes = (premiou ? 2 : 1) * (J.dobro && tipo !== 'bonus' ? 2 : 1);
    const pontos = L.pontuar(n, tipo, J.combo) * vezes + Math.max(0, elos - 1) * L.PONTOS_ELO;
    // Repetir uma fase já completa rende um quarto do XP.
    const xp = Math.max(1, Math.round((pontos / 10) * (J.g.rep ? 0.25 : 1)));
    const sementes = J.g.rep ? 0 : L.sementesDaPalavra(n, tipo) + (J.desafio.palavras?.includes(n) ? L.SEMENTES_OURO : 0);
    const origem = [...document.querySelectorAll('.escrita .peca')].map((p) => p.getBoundingClientRect());

    const { chave } = J.desafio, doCofre = () => (J.desafio.tipo === 'cofre' ? L.abertasDoCofre(chave, J.g.a).length : 0);
    const abertasAntes = doCofre(), feitoAntes = L.progressoDoDesafio(J.desafio, J.g, J);

    J.g.p += pontos;
    J.xp += xp;
    J.sementes += sementes;
    const dePe = !!J.desafio.rival && L.progressoDoDesafio(J.desafio, J.g) < J.desafio.meta;
    (tipo === 'bonus' ? J.g.b : J.g.a).push(n);
    J.dedo = [];
    J.certas++;
    if (J.dobro && tipo !== 'bonus') J.dobro--;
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
    const novas = darEstrelas(estrelas), cumpriu = conferirDesafio();
    const devolveu = J.roubada >= 0 && J.ordem[J.roubada].toUpperCase(), dano = !J.desafio.rival ? 0 : tipo === 'bonus' ? 1 : L.golpe(n, J.desafio.tamanho);
    const abriu = doCofre() - abertasAntes, avancou = L.progressoDoDesafio(J.desafio, J.g, J) > feitoAntes;
    if (devolveu) devolver();
    if (J.desafio.tipo === 'gelo' && tipo !== 'bonus') congelar(n);
    if (tipo !== 'bonus') sortearPremiada();
    const mudouMesa = arrumar();
    // Surpresas das fases: só com palavra do quadro e enquanto ainda falta alguma.
    const naFase = (t) => J.desafio.tipo === t && tipo !== 'bonus' && faltando().length > 0;
    const bau = naFase('bau') && J.g.a.length % 3 === 0 && surpresa(1);
    const caem = naFase('domino') ? abrirLetras(L.PEDRAS_DOMINO) : [];
    const sobem = naFase('baloes') && !J.baloes && J.g.a.length % L.BALOES_A_CADA === 0;
    if (sobem) J.baloes = true;

    // Som e animação
    if (J.desafio.tipo === 'premiada') pintarLetras();
    pintarEscrita();
    pintarQuadro();
    pintarPlacar();
    pintarSeguir();
    $('#sementes').textContent = L.fmt(E.s.sementes);
    if (tipo === 'letroca') gritar(n); else { L.som.tocar(tipo === 'bonus' ? 'bonus' : 'certo', n.length, J.combo); L.vibrar(18); }
    const faltam = J.tab.palavras.length - feitas();
    const ganhou = (J.desafio.premio || L.PREMIO_DESAFIO).sementes, caiu = dePe && L.progressoDoDesafio(J.desafio, J.g) >= J.desafio.meta, golpeou = dePe && !caiu;
    // O primeiro que valer é o que o Lero fala.
    const [, recado, tom = 'bom'] = [
      [cumpriu || caiu, `${J.desafio.rival?.derrota || ({ adivinha: 'Adivinhou!', cofre: 'Abriu o cofre!', bingo: 'BINGO!' }[J.desafio.tipo] || 'Desafio cumprido!')}${cumpriu ? ` +${ganhou} sementes` : ''}`, 'top'],
      [tipo === 'letroca', golpeou ? `LETROCA! Golpe de ${dano}!` : 'LETROCA!', 'top'],
      [bau, `No baú: ${bau.conta}`, 'top'],
      [sobem, 'Olha os balões! Estoure um!', 'top'],
      [mudouMesa, mudouMesa, 'top'],
      [tipo === 'bonus', `“${L.escrever(n)}” é bônus! +2 sementes`],
      [devolveu && J.desafio.tipo === 'macaco', `O macaco devolveu o ${devolveu}!`],
      [J.desafio.palavras?.includes(n) && !J.g.rep, `Palavra de ouro! +${L.SEMENTES_OURO} sementes`],
      [faltam === 1, 'Só falta uma!'],
      [abriu > 0, abriu > 1 ? `Clique! ${abriu} casas do cofre abertas!` : 'Clique! Abriu uma casa do cofre!'],
      [avancou && J.desafio.tipo === 'gemeas', 'Família completa!'],
      [avancou && J.desafio.tipo === 'bingo', `Marquei o ${n.length} na cartela!`],
      [J.desafio.curingas?.includes(n), `Curinga virou ${L.escrever(n)[L.descobertas(n, J.tab.letras)[0]]?.toUpperCase()}!`],
      [golpeou, dano < 2 ? 'Fez cócegas!' : dano < 4 ? 'Toma essa!' : 'Que tombo!'],
      [elos > 1, `Corrente de ${elos}!`],
      [vezes > 1, 'Valeu em dobro!'],
      [J.combo > 2, `Combo ${J.combo}!`],
      [caem.length, `Tum, tum! ${caem.length > 1 ? `Caíram ${caem.length} letras` : 'Caiu 1 letra'}!`],
      [true, um(FALAS.alvo)],
    ].find(([vale]) => vale);
    L.dizer(tela, recado, tom);
    if (dePe) golpear(dano, caiu);
    if (bau) piscar(bau.saem);
    if (caem.length) tombar(caem);
    if (sobem) soltarBaloes();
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
    L.dizer($('#tela'), 'Faltam sementes! Cada palavra achada dá mais.', 'ruim');
    L.humor($('#tela'), 'nega', 600);
    return false;
  };
  const faltando = () => J.tab.palavras.filter((n) => !J.g.a.includes(n) && !J.g.r.includes(n));
  const dicaLetras = () => {
    if (J.fim) return;
    if (!L.sortearLetras(faltando(), semVez, 1).length) return L.dizer($('#tela'), 'Já dei letra demais!', 'ruim');
    if (!pagar(L.PRECO_DICA.letras)) return;
    const saem = abrirLetras(letrasDaDica());
    J.g.dicas++;
    L.som.tocar('dica');
    pintarQuadro();
    rolarAte(elVaga(saem[0][0]));
    piscar(saem);
    L.dizer($('#tela'), saem.length > 1 ? `${saem.length} letras ao vento!` : 'Só sobrou uma letra para dar.', 'bom');
    E.salvar();
  };
  // A charada da vez é a última que o Lero contou e que ainda falta achar.
  const charada = () => { const f = faltando(); return J.g.c.filter((n) => f.includes(n)).at(-1); };
  const textoDaCharada = (n) => `${n.length} letras: ${L.descrever(n)}`;
  const contarCharada = (n) => {
    J.g.c = [...J.g.c.filter((x) => x !== n), n];
    pintarQuadro();
    const v = elVaga(n);
    rolarAte(v);
    v.classList.add('pisca');
    L.humor($('#tela'), 'feliz falando');
    L.dizer($('#tela'), textoDaCharada(n), 'bom');
    E.salvar();
  };
  const dicaCharada = () => {
    if (J.fim) return;
    // A resposta da fase de adivinha fica de fora: essa charada já está na tela.
    const d = J.desafio, f = faltando().filter((n) => L.descrever(n) && !J.g.c.includes(n) && !(d.charada && n === d.chave));
    if (!f.length) return L.dizer($('#tela'), charada() ? 'Já descrevi tudo o que sei. Toque nas casas marcadas!' : 'Das que faltam eu não sei falar. Tente outra dica.', 'ruim');
    if (!pagar(L.PRECO_DICA.charada)) return;
    J.g.dicas++;
    L.som.tocar('dica');
    contarCharada(f[Math.floor(Math.random() * f.length)]);
  };
  // Depois de falar outra coisa, o Lero volta à charada até a palavra aparecer.
  const lembrarCharada = () => {
    const n = charada(), f = $('.dono .fala');
    if (n && performance.now() - f._em > 4000 && f.textContent !== textoDaCharada(n)) L.dizer($('#tela'), textoDaCharada(n), 'bom');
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
      andarBichos(dt);
      lembrarCharada();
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
    $('.baloes')?.remove();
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
    L.janela(`<h2>${tudo ? 'Quadro completo!' : g.e === 2 ? 'Muito bom!' : g.e ? 'Passou!' : 'Fim de treino'}</h2>${tres(g.e)}<p>${texto}${J.desafio.rival ? (L.progressoDoDesafio(J.desafio, g) >= J.desafio.meta ? ` ${J.desafio.rival.derrota}` : '') : g.m && J.desafio.meta ? ' Desafio cumprido!' : ''}</p>${ganhos(J.xp, J.sementes, g.p)}${depois?.icone ? `<p class="aseguir">${L.icone(depois.icone)} A seguir: <b>${depois.nome}</b></p>` : ''}${perdidas.length ? `<div class="falta">${perdidas.map((n) => `<span>${L.escrever(n)}</span>`).join('')}</div>` : ''}<div class="botoes">${bt.join('')}</div>`, {
      classe: 'centro', obrigatoria: true,
      acoes: {
        proxima: () => { L.fecharJanela(); L.jogar({ modo: 'jornada', ...seguinte }); },
        voltar: () => { L.fecharJanela(); J.fim = false; ligar(); },
        repetir: () => { L.fecharJanela(); Object.assign(g, { a: [], b: [], r: [], c: [], d: {}, p: 0, t: 0, rep: (g.rep || 0) + 1 }); L.jogar({ modo: 'jornada', mundo: J.mundo, fase: J.fase }); },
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
  const ACOES = { explicar, sair, pausa, seguir, apagar: () => apagar(), embaralhar, enviar, letras: dicaLetras, charada: dicaCharada, tempo: dicaTempo };

  // Teclado do computador. Os números são as dicas, na ordem dos botões, e a seta é o botão de concluir.
  const TECLAS = { 1: 'letras', 2: 'charada', 3: 'tempo' };
  document.addEventListener('keydown', (e) => {
    if (L.rota !== 'jogo' || !J || J.fim || L.janelaAberta() || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'Enter') { if (e.target.closest?.('[data-j], [data-b]') && !J.dedo.length) return; e.preventDefault(); enviar(); }
    else if (k === ' ') { e.preventDefault(); embaralhar(); }
    else if (k === 'Backspace') { e.preventDefault(); apagar(); }
    else if (k === 'Escape') { if (J.dedo.length) { J.dedo = []; pintarEscrita(); } else pausa(); }
    else if (TECLAS[k]) { if (!e.repeat) ACOES[TECLAS[k]](); } // segurar a tecla não pode gastar sementes sem parar
    else if (k === 'ArrowRight') { if (!e.repeat && !$('.seguir').hidden) { e.preventDefault(); seguir(); } }
    else if (k.length === 1) {
      const l = L.normalizar(k);
      const achar = (c) => [...J.ordem].findIndex((x, p) => x === c && p !== J.roubada && !J.dedo.includes(p));
      const i = achar(l), c = /^[a-z]$/.test(l) ? achar('*') : -1;
      if (i >= 0) tocarPeca(i);
      else if (c >= 0) tocarPeca(c, l);
      else if (/^[a-z]$/.test(l)) { L.som.tocar('apagar'); $('.escrita').classList.remove('treme'); void $('.escrita').offsetWidth; $('.escrita').classList.add('treme'); }
    }
  });

  L.sairDoJogo = () => { parar(); E.salvar(); };
  L.temPartida = () => !!J;
  L.religar = ligar;
  L._jogo = () => J; // para os testes
})();
