// Login com Google: guarda o progresso numa pasta escondida do Google Drive da própria pessoa e junta com o deste aparelho.
// Não há servidor. O navegador continua sendo a fonte do jogo, e a nuvem só é mesclada nele (L.juntar, em estado.js).
// O login é por redirecionamento e vale cerca de 1 hora. Depois é renovado sem tela, ao abrir o jogo ou sair da partida.
(function () {
  const L = Letroca, E = L.estado, $ = L.$;
  // Cliente OAuth "Letroca", no mesmo projeto do Google Cloud que o do neon-dungeon. Só o ID é público: o "client secret" nunca entra aqui.
  const CLIENTE = '737867009905-iceaarv2q6l8lkj8gga52kn06jgq8oak.apps.googleusercontent.com';
  const ESCOPO = 'https://www.googleapis.com/auth/drive.appdata';
  // Tem de ser igual ao "URI de redirecionamento autorizado" no Google Cloud, sem barra no fim.
  const VOLTA = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
  const ARQUIVO = 'letroca.json';
  const DRIVE = 'https://www.googleapis.com/drive/v3/files', ENVIO = 'https://www.googleapis.com/upload/drive/v3/files';
  const CHAVE = 'letroca:google', PEDIDO = 'letroca:google-pedido', TENTOU = 'letroca:google-tentou';
  const MINUTO = 60000;

  let conta = null;     // { nome, email, token, vence, junto: já sincronizou neste aparelho }
  let estado = '';      // '', 'indo', 'ok', 'erro', 'vencido', 'negado'
  let enviado = -1;     // E.s.em do que já está na nuvem
  let falta = false;    // chegou coisa da nuvem durante a partida, ainda por aplicar
  let relogio = 0, marcado = 0, rodando = null;

  const texto = (x) => (typeof x === 'string' ? x.slice(0, 120) : '');
  const lerConta = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CHAVE));
      return c && typeof c === 'object' ? { nome: texto(c.nome), email: texto(c.email), token: typeof c.token === 'string' ? c.token : '', vence: Number(c.vence) || 0, junto: c.junto === true } : null;
    } catch { return null; }
  };
  const guardarConta = () => { try { if (conta) localStorage.setItem(CHAVE, JSON.stringify(conta)); else localStorage.removeItem(CHAVE); } catch { /* vale só nesta visita */ } };
  const valido = (folga = 0) => !!conta?.token && Date.now() < conta.vence - folga;
  // Nada muda debaixo de quem está jogando, decidindo numa janela ou digitando.
  const livre = () => L.rota !== 'jogo' && !L.janelaAberta() && !document.activeElement?.matches('input, textarea');

  // ---------- Login ----------
  const irAoGoogle = (quieto) => {
    const senha = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
    try { sessionStorage.setItem(PEDIDO, JSON.stringify({ senha, quieto, rota: location.hash.slice(1) })); } catch { return L.avisar.simples('Não deu para entrar', 'O navegador está bloqueando os dados do site.', 'fechar', 'erro'); }
    const p = new URLSearchParams({ client_id: CLIENTE, redirect_uri: VOLTA, response_type: 'token', scope: `openid email profile ${ESCOPO}`, state: senha });
    if (conta?.email) p.set('login_hint', conta.email);
    if (quieto) p.set('prompt', 'none'); else if (!conta) p.set('prompt', 'select_account');
    location[quieto ? 'replace' : 'assign']('https://accounts.google.com/o/oauth2/v2/auth?' + p);
  };
  // Na volta, o Google põe a resposta depois do #. Lê, tira da URL e devolve a rota que estava aberta.
  const lerVolta = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.has('state')) return null;
    let pedido = null;
    try { pedido = JSON.parse(sessionStorage.getItem(PEDIDO)); sessionStorage.removeItem(PEDIDO); } catch { /* segue sem pedido */ }
    history.replaceState(null, '', location.pathname + location.search + '#' + (pedido?.rota || 'inicio'));
    if (!pedido || pedido.senha !== p.get('state')) return null; // não fomos nós que pedimos
    const erro = p.get('error') || (!p.get('access_token') ? 'erro' : !(p.get('scope') || '').split(' ').includes(ESCOPO) ? 'escopo' : '');
    return { quieto: pedido.quieto, erro, token: p.get('access_token'), vence: Date.now() + (Number(p.get('expires_in')) || 3600) * 1000 - MINUTO };
  };

  // Renova sem tela: vai ao Google e volta. Uma tentativa a cada 4 minutos; se ele recusar, só depois de 6 horas.
  const podeTentar = () => {
    try { return Date.now() > (Number(localStorage.getItem(TENTOU)) || 0); } catch { return false; }
  };
  const naoTentarPor = (ms) => { try { localStorage.setItem(TENTOU, Date.now() + ms); } catch { /* segue */ } };
  // Confere antes se o Google responde, para não trocar o jogo por uma página de erro.
  const googleResponde = () => fetch('https://accounts.google.com/generate_204', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(2500) }).then(() => true, () => false);
  const renovar = async (pode) => {
    if (!conta || !navigator.onLine || document.hidden || !podeTentar() || !(await googleResponde()) || !pode()) return false;
    naoTentarPor(4 * MINUTO);
    irAoGoogle(true);
    return true;
  };

  const receberLogin = async (volta) => {
    if (volta.erro) {
      if (volta.quieto) naoTentarPor(6 * 60 * MINUTO);
      else if (volta.erro === 'escopo') L.avisar.simples('Faltou uma permissão', 'Entre de novo e marque a opção do Google Drive.', 'nuvem', 'erro');
      else L.avisar.simples('Login cancelado', 'O progresso continua neste aparelho.', 'nuvem', 'erro');
      return;
    }
    const antes = conta;
    conta = { nome: '', email: '', junto: false, ...antes, token: volta.token, vence: volta.vence };
    guardarConta();
    if (volta.quieto) return;
    const c = conta;
    try {
      const u = await (await pedir(c, 'https://openidconnect.googleapis.com/v1/userinfo')).json();
      const email = texto(u.email);
      Object.assign(c, { nome: texto(u.name), email, junto: c.junto && email === antes?.email });
    } catch { if (!antes) c.junto = false; }
    if (conta !== c) return;
    guardarConta();
    if (!antes) L.avisar.simples('Conectado!', 'Seu progresso vai junto para todo aparelho.', 'nuvem', 'nivel');
  };

  // ---------- Google Drive ----------
  const pedir = async (c, url, opcoes = {}) => {
    const r = await fetch(url, { ...opcoes, headers: { Authorization: `Bearer ${c.token}`, ...opcoes.headers } });
    if (conta !== c) throw new Error('saiu da conta');
    if (r.status === 401) { c.vence = 0; guardarConta(); }
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return r;
  };
  const buscar = async (c) => {
    const q = encodeURIComponent(`name='${ARQUIVO}' and trashed=false`);
    const { files = [] } = await (await pedir(c, `${DRIVE}?spaces=appDataFolder&q=${q}&orderBy=createdTime&fields=files(id)`)).json();
    let nuvem = null;
    for (const { id } of files) {
      // Queda de rede no meio tem de parar tudo aqui; só arquivo estragado pode ser ignorado e regravado.
      const corpo = await (await pedir(c, `${DRIVE}/${id}?alt=media`)).text();
      let dados = null;
      try { dados = JSON.parse(corpo); } catch { /* estragado */ }
      if (dados && typeof dados === 'object') nuvem = nuvem ? L.juntar(dados, nuvem) : dados;
    }
    return { ids: files.map((f) => f.id), nuvem };
  };
  const enviar = async (c, ids, dados) => {
    const corpo = JSON.stringify(L.paraNuvem(dados)), json = { type: 'application/json' };
    if (ids.length) await pedir(c, `${ENVIO}/${ids[0]}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': json.type }, body: corpo });
    else {
      const f = new FormData();
      f.append('metadata', new Blob([JSON.stringify({ name: ARQUIVO, parents: ['appDataFolder'] })], json));
      f.append('file', new Blob([corpo], json));
      await pedir(c, `${ENVIO}?uploadType=multipart&fields=id`, { method: 'POST', body: f });
    }
    // Dois aparelhos podem ter criado o arquivo ao mesmo tempo: já foram juntados, fica só o primeiro.
    for (const id of ids.slice(1)) await pedir(c, `${DRIVE}/${id}`, { method: 'DELETE' });
  };

  const aplicar = (junto) => {
    if (L.mesmoProgresso(E.s, junto)) return;
    E.trocar(junto);
    const tela = $('#tela'), y = tela.scrollTop;
    L.mostrar();
    tela.scrollTop = y;
  };

  const sincronizar = () => {
    clearTimeout(relogio);
    relogio = 0;
    if (!conta) return Promise.resolve();
    if (!valido()) { mudar('vencido'); return Promise.resolve(); }
    if (rodando) return rodando;
    const c = conta;
    mudar('indo');
    return (rodando = (async () => {
      try {
        const { ids, nuvem } = await buscar(c);
        const junto = nuvem ? L.juntar(E.s, nuvem, !c.junto) : E.s, atrasada = !nuvem || !L.mesmoProgresso(nuvem, junto);
        // Durante a partida só envia; o que veio da nuvem entra quando ela acabar.
        falta = !livre() && !L.mesmoProgresso(E.s, junto);
        const mandar = JSON.parse(JSON.stringify(junto));
        if (!falta) { enviado = junto.em; aplicar(junto); }
        const em = E.s.em;
        if (atrasada || ids.length > 1) await enviar(c, ids, mandar);
        enviado = em;
        // Com algo por aplicar, este aparelho ainda não está junto de verdade.
        if (!falta && !c.junto) { c.junto = true; guardarConta(); }
        mudar('ok');
      } catch (e) {
        enviado = -1;
        if (conta === c) {
          mudar(!valido() ? 'vencido' : e.status === 403 ? 'negado' : 'erro');
          if (estado === 'erro') agendar(MINUTO);
        }
      }
      rodando = null;
      if (conta && estado === 'ok' && (E.s.em !== enviado || (falta && L.rota !== 'jogo'))) agendar(falta ? 15000 : undefined);
    })());
  };
  // Junta várias gravações num envio só. Um envio já marcado para antes não é adiado.
  const agendar = (espera = L.rota === 'jogo' ? 30000 : 3000) => {
    if (!conta || (relogio && marcado <= Date.now() + espera)) return;
    clearTimeout(relogio);
    marcado = Date.now() + espera;
    relogio = setTimeout(sincronizar, espera);
  };

  // ---------- Tela ----------
  const RECADOS = {
    indo: 'Sincronizando…', ok: 'Progresso sincronizado.', erro: 'Sem conexão com o Google. Tento de novo daqui a pouco.',
    vencido: 'O login venceu. Toque em Reconectar para voltar a sincronizar.', negado: 'O Google recusou o acesso ao Drive. Saia e entre de novo.',
  };
  const mudar = (novo) => {
    estado = novo;
    const caixa = $('#conta');
    if (!caixa) return;
    const foco = caixa.contains(document.activeElement) && document.activeElement.dataset.f;
    caixa.innerHTML = L.google.painel();
    if (foco) $(`[data-f="${foco}"]`, caixa)?.focus({ preventScroll: true });
  };

  L.google = {
    // Aberto direto do disco ou dentro de outra página, o Google não aceita o login.
    disponivel: /^https?:$/.test(location.protocol) && window.top === window.self,
    conectado: () => !!conta,
    entrar: () => irAoGoogle(false),
    sincronizar,
    async sair() {
      if (valido() && E.s.em !== enviado) await Promise.race([sincronizar(), new Promise((r) => setTimeout(r, 4000))]);
      // O acesso não é revogado no Google porque a permissão vale para o projeto inteiro e isso também desligaria o neon-dungeon.
      conta = null;
      falta = false;
      enviado = -1;
      clearTimeout(relogio);
      relogio = 0;
      guardarConta();
      mudar('');
      L.avisar.simples('Você saiu', 'O progresso continua neste aparelho.', 'nuvem');
    },
    painel: () => `<h2>${L.icone('nuvem')} Progresso no Google</h2>${!conta
      ? `<p>Entre com o Google para jogar no celular e no computador com o mesmo progresso. Se os dois forem diferentes, fica sempre o melhor de cada um.</p><div class="linha"><button class="bt pequeno mar" data-f="entrar">Entrar com Google</button></div><p class="miudo">Fica numa pasta escondida do seu Google Drive. O jogo não vê seus outros arquivos.</p>`
      : `<p><b>${L.esc(conta.nome || conta.email || 'Conta do Google')}</b>${conta.nome && conta.email ? `<br>${L.esc(conta.email)}` : ''}</p><p aria-live="polite">${RECADOS[estado] || ''}</p><div class="linha">${estado === 'vencido' ? '<button class="bt pequeno mar" data-f="entrar">Reconectar</button>' : '<button class="bt pequeno mar" data-f="sincronizar">Sincronizar agora</button>'}<button class="bt pequeno claro" data-f="sair">Sair da conta</button></div>`}`,
    // Saiu da partida ou voltou para o jogo: hora boa para renovar o login e aplicar o que ficou esperando.
    async conferir() {
      if (!conta) return;
      if (!valido(5 * MINUTO) && (await renovar(livre))) return;
      if (falta || E.s.em !== enviado || !valido()) sincronizar();
    },
    // Chama `abrir` quando a tela já pode ser desenhada.
    async iniciar(abrir) {
      if (!L.google.disponivel) return abrir();
      conta = lerConta();
      const volta = lerVolta();
      if (!volta && conta && !valido() && (await renovar(() => true))) return;
      abrir();
      if (volta) await receberLogin(volta);
      sincronizar();
      E.aoMudar(() => { if (E.s.em !== enviado) agendar(); });
      addEventListener('online', () => L.google.conferir());
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) L.google.conferir();
        else if (conta && valido() && E.s.em !== enviado) sincronizar();
      });
      // Entrou ou saiu da conta em outra aba.
      addEventListener('storage', (e) => { if (e.key === CHAVE) { conta = lerConta(); mudar(conta ? estado || 'ok' : ''); } });
    },
  };
})();
