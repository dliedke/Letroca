// Peças comuns da interface: janelas, avisos, Lero, topo e menu.
(function () {
  const L = Letroca, E = L.estado;
  const $ = (s, r = document) => r.querySelector(s);
  L.$ = $;
  L.esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  L.fmt = (n) => Math.round(n).toLocaleString('pt-BR');
  L.calmo = () => E.s.ajustes.calmo || matchMedia('(prefers-reduced-motion: reduce)').matches;
  L.pecaHtml = (letra, extra = '', tag = 'span') => `<${tag} class="peca ${E.s.loja.peca} ${extra}">${letra}</${tag}>`;
  L.premioHtml = ({ xp, sementes }) => `<span class="premio">${xp ? `<span class="xp">+${xp} XP</span>` : ''}${sementes ? `<span>${L.icone('semente')} +${sementes}</span>` : ''}</span>`;

  // ---------- Janelas ----------
  let fechar = null;
  L.fecharJanela = () => fechar?.();
  L.fecharSemAviso = () => fechar?.(true);
  L.janelaAberta = () => !!fechar;
  // Fecha com X, Esc ou toque fora, a menos que seja uma decisão obrigatória.
  // Com `enter`, a tecla Enter aperta o primeiro botão. Não use em janela que apaga ou gasta alguma coisa.
  L.janela = (html, { classe = '', obrigatoria = false, enter = obrigatoria, aoFechar, acoes = {} } = {}) => {
    fechar?.(true);
    const antes = document.activeElement, veu = document.createElement('div');
    veu.className = 'veu';
    veu.innerHTML = `<div class="janela ${classe}" role="dialog" aria-modal="true" tabindex="-1">${obrigatoria ? '' : `<button class="redondo" data-acao="fechar" aria-label="Fechar">${L.icone('fechar')}</button>`}${html}</div>`;
    const caixa = veu.firstElementChild;
    const titulo = $('h2', caixa);
    if (titulo) { titulo.id = 'janela-titulo'; caixa.setAttribute('aria-labelledby', 'janela-titulo'); }
    const principal = enter && $('.botoes .bt', caixa), aberta = performance.now();
    principal?.insertAdjacentHTML('beforeend', ' <kbd>Enter</kbd>');
    const tecla = (e) => {
      if (e.key === 'Enter' && principal && !e.target.closest?.('button, a, input, select')) {
        e.preventDefault();
        e.stopPropagation();
        // Quem ainda estava enviando palavra quando a janela abriu não pode pular o resultado sem ver.
        if (!e.repeat && performance.now() - aberta > 800) principal.click();
        return;
      }
      if (e.key === 'Escape' && !obrigatoria) { e.stopPropagation(); fechar(); }
      if (e.key !== 'Tab') return;
      const f = [...caixa.querySelectorAll('button:not(:disabled), input, select:not(:disabled), textarea, a[href]')];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    fechar = (semAviso) => {
      fechar = null;
      document.removeEventListener('keydown', tecla, true);
      veu.remove();
      if (antes?.isConnected) antes.focus?.({ preventScroll: true });
      if (semAviso !== true) aoFechar?.();
    };
    veu.addEventListener('click', (e) => {
      if (e.target === veu && !obrigatoria) return fechar();
      const b = e.target.closest('[data-acao]');
      if (!b) return;
      L.som.tocar('clique');
      if (b.dataset.acao === 'fechar') return fechar();
      acoes[b.dataset.acao]?.(b);
    });
    document.addEventListener('keydown', tecla, true);
    $('#camada').append(veu);
    caixa.focus({ preventScroll: true });
    if (!L.calmo()) {
      gsap.from(veu, { opacity: 0, duration: 0.18 });
      gsap.from(caixa, { scale: 0.85, y: 34, duration: 0.42, ease: 'back.out(1.7)' });
    }
    return caixa;
  };
  L.confirmar = (titulo, texto, sim, acao) =>
    L.janela(`<h2>${titulo}</h2><p>${texto}</p><div class="botoes"><button class="bt" data-acao="sim">${sim}</button><button class="bt claro" data-acao="fechar">Cancelar</button></div>`, {
      acoes: { sim: () => { L.fecharJanela(); acao(); } },
    });

  // ---------- Avisos no topo, um de cada vez ----------
  const fila = [];
  let mostrando = false;
  const proximo = () => {
    const a = fila.shift();
    if (!a) { mostrando = false; return; }
    mostrando = true;
    const d = document.createElement('div');
    d.className = 'aviso';
    d.innerHTML = a.html;
    $('#avisos').append(d);
    L.som.tocar(a.som);
    if (!L.calmo()) gsap.from(d, { y: -70, opacity: 0, duration: 0.45, ease: 'back.out(1.5)' });
    setTimeout(() => { d.remove(); proximo(); }, fila.length ? 1700 : 2700);
  };
  const aviso = (html, som) => { fila.push({ html, som }); if (!mostrando) proximo(); };
  L.avisar = {
    simples: (titulo, texto, icone = 'estrela', som = 'missao') => aviso(`${L.icone(icone)}<div><b>${titulo}</b>${texto}</div>`, som),
    missao: (texto) => aviso(`${L.icone('alvo')}<div><b>Missão cumprida!</b>${texto}</div>`, 'missao'),
    medalha: (m, g, premio) => aviso(`${L.medalhaSvg(m.desenho, m.secreta ? 'ouro' : L.GRAUS[g])}<div><b>${m.nome}</b>${m.secreta ? 'Medalha secreta!' : `Medalha de ${L.GRAUS[g]}`} +${premio} ${L.icone('semente')}</div>`, 'medalha'),
    nivel: (nivel, premio) => {
      aviso(`${L.icone('coroa')}<div><b>Nível ${nivel}!</b>${L.tituloDe(nivel)} +${premio} ${L.icone('semente')}</div>`, 'nivel');
      L.festa(0.5);
    },
  };

  // ---------- Festa ----------
  const CORES = ['#ff5a3c', '#ffc21a', '#35c9bd', '#ffffff', '#ff4f8b', '#5ad06a'];
  L.festa = (forca = 1, y = 0.5) => {
    if (L.calmo() || typeof confetti !== 'function') return;
    const tiro = (o) => confetti({ colors: CORES, zIndex: 40, disableForReducedMotion: true, ...o });
    tiro({ particleCount: 70 * forca, spread: 80, origin: { x: 0.2, y }, angle: 60, startVelocity: 48 });
    tiro({ particleCount: 70 * forca, spread: 80, origin: { x: 0.8, y }, angle: 120, startVelocity: 48 });
  };

  // ---------- Lero ----------
  L.humor = (raiz, humor, ms = 900) => {
    const l = $('.lero', raiz);
    if (!l) return;
    l.classList.remove('feliz', 'falando', 'nega', 'tapado');
    void l.getBoundingClientRect();
    l.classList.add(...humor.split(' '));
    clearTimeout(l._t);
    l._t = setTimeout(() => l.classList.remove('feliz', 'falando', 'nega', 'tapado'), ms);
  };
  L.dizer = (raiz, texto, tipo = '') => {
    const f = $('.fala', raiz);
    if (!f) return;
    f.className = 'fala ' + tipo;
    f.textContent = texto;
    f._em = performance.now();
    if (!L.calmo()) gsap.fromTo(f, { scale: 0.8 }, { scale: 1, duration: 0.3, ease: 'back.out(2.5)', transformOrigin: '0% 100%', overwrite: true });
  };

  // ---------- Cenário de fundo ----------
  let cenaAtual = '';
  L.fundo = (id) => {
    if (id === cenaAtual) return;
    cenaAtual = id;
    $('#fundo').innerHTML = L.cena(id);
    const cor = L.corDoCeu(id);
    document.body.style.background = cor;
    $('meta[name=theme-color]')?.setAttribute('content', cor);
    if (!L.calmo()) gsap.from('#fundo .cena', { opacity: 0.2, scale: 1.05, duration: 0.6 });
  };

  // ---------- Topo e menu ----------
  const ITENS = [['inicio', 'Início', 'casa'], ['jornada', 'Jornada', 'mapa'], ['missoes', 'Missões', 'alvo'], ['medalhas', 'Medalhas', 'medalha'], ['lojinha', 'Lojinha', 'loja']];
  L.pintarTopo = () => {
    const { nivel, atual, meta } = E.nivel(), dias = E.sequenciaAtual(), n = E.missoesParaPegar();
    $('#topo').innerHTML = `<button class="ficha perfil" data-ir="perfil" aria-label="Seu perfil, nível ${nivel}"><span class="anel" style="--p:${(atual / meta) * 100}%">${nivel}</span><span>Nível</span></button><span class="espaco"></span>
${dias ? `<span class="ficha" title="Dias seguidos jogando"><span style="color:var(--coral)">${L.icone('fogo')}</span><span class="num">${dias}<span class="sr"> dias seguidos</span></span></span>` : ''}
<button class="ficha" data-ir="lojinha" aria-label="${E.s.sementes} sementes">${L.icone('semente')}<span class="num">${L.fmt(E.s.sementes)}</span></button>
<button class="redondo" data-fazer="ajustes" aria-label="Ajustes">${L.icone('ajustes')}</button>`;
    $('#menu').innerHTML = ITENS.map(([id, nome, ic]) => `<a href="#${id}" ${L.rota === id ? 'aria-current="page"' : ''}>${L.icone(ic)}${nome}${id === 'missoes' && n ? `<span class="bolinha">${n}<span class="sr"> para resgatar</span></span>` : ''}</a>`).join('');
  };
})();
