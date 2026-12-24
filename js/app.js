// Liga tudo: rotas pelo #, botões gerais, áudio no primeiro toque e instalação offline.
(function () {
  const L = Letroca, E = L.estado, $ = L.$;
  const ROTAS = ['inicio', 'jornada', 'missoes', 'medalhas', 'lojinha', 'perfil', 'jogo'];

  L.mostrar = () => {
    const pedida = location.hash.slice(1), rota = ROTAS.includes(pedida) ? pedida : 'inicio', tela = $('#tela');
    if (L.rota === 'jogo') L.sairDoJogo();
    L.fecharSemAviso();
    L.rota = rota;
    if (rota === 'jogo' && !L.temPartida()) {
      const u = E.s.ultima;
      const existe = u && (u.modo === 'diario' || (u.modo === 'jornada' ? E.faseAberta(u.mundo, u.fase) : E.s.andamento[u.modo]));
      return existe ? L.jogar(u) : L.ir('inicio', true);
    }
    document.body.classList.toggle('jogando', rota === 'jogo');
    document.body.classList.toggle('recuado', !['inicio', 'jogo'].includes(rota));
    tela.onclick = null;
    tela.scrollTop = 0;
    if (!['inicio', 'jornada', 'jogo'].includes(rota)) L.fundo(E.proximaFase()?.mundo || 'espaco');
    L.pintarTopo();
    L.telas[rota](tela);
  };
  L.ir = (rota, substituir) => {
    if (location.hash === '#' + rota) return L.mostrar();
    if (substituir) { history.replaceState(null, '', '#' + rota); L.mostrar(); } else location.hash = rota;
  };
  addEventListener('hashchange', () => { L.mostrar(); if (L.rota !== 'jogo') $('#tela').focus({ preventScroll: true }); });

  const FAZER = {
    jogar: () => { const p = E.proximaFase(); if (p) L.jogar({ modo: 'jornada', ...p }); else L.ir('jornada'); },
    diario: () => L.jogar({ modo: 'diario' }),
    relogio: () => L.escolherRelogio(),
    treino: () => L.escolherTreino(),
    ajustes: () => L.abrirAjustes(),
  };
  $('#app').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir], [data-fazer], #menu a');
    if (!b) return;
    L.som.tocar('clique');
    if (b.dataset.ir) L.ir(b.dataset.ir);
    if (b.dataset.fazer) FAZER[b.dataset.fazer]();
  });

  // O navegador só libera som depois de um gesto.
  const acordar = () => {
    L.som.iniciar()?.then(() => { if (L.som.pronto) for (const ev of ['pointerup', 'keydown']) removeEventListener(ev, acordar, true); });
  };
  for (const ev of ['pointerup', 'keydown']) addEventListener(ev, acordar, true);
  document.addEventListener('visibilitychange', () => { L.som.dormir(document.hidden); if (document.hidden) E.salvar(); });

  E.aoMudar(() => { if (L.rota !== 'jogo') L.pintarTopo(); });
  // Outra aba do mesmo navegador salvou: usa o que ela guardou, sem sobrescrever.
  addEventListener('storage', (e) => { if (e.key === 'letroca:v1' && e.newValue && L.rota !== 'jogo') { try { E.s = JSON.parse(e.newValue); L.mostrar(); } catch { /* ignora */ } } });

  L.aplicarAjustes();
  L.mostrar();

  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
