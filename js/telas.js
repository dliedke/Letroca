// Telas fora da partida: início, jornada, missões, medalhas, lojinha, perfil e ajustes.
(function () {
  const L = Letroca, E = L.estado, $ = L.$;
  const pct = (a, b) => Math.min(100, (a / b) * 100);
  const cabeca = (t, p) => `<div class="cabeca"><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>`;

  const SAUDACOES = ['Bora trocar umas letras?', 'Currupaco! Cadê as palavras?', 'Quem fala muito acha mais.', 'Tô com fome de semente!', 'Hoje eu acordei falante.', 'Louro não! Meu nome é Lero.', 'Uma letrinha não faz mal.'];
  const T = (L.telas = {});
  let cronoLogo;

  T.inicio = (tela) => {
    const p = E.proximaFase(), dia = L.diaDe(), hoje = E.s.diarios[dia], m = p && L.mundo(p.mundo);
    const mundoFundo = p ? p.mundo : 'espaco';
    L.fundo(mundoFundo);
    const cont = Object.keys(E.s.fases).length;
    tela.innerHTML = `<div class="inicio">
<h1 class="logo" aria-label="Letroca">${[...'letroca'].map((l) => `<span class="peca" aria-hidden="true">${l}</span>`).join('')}</h1>
<div class="palco"><p class="fala">${SAUDACOES[Math.floor(Math.random() * SAUDACOES.length)]}</p>${L.lero()}</div>
<div class="modos">
<button class="bt grande jogar" data-fazer="jogar">${cont ? 'Continuar' : 'Jogar'}<small>${p ? `${m.nome}, fase ${p.fase + 1}` : 'Jornada completa! Busque as estrelas'}</small></button>
<div class="trio">
<button class="modo" style="--c:var(--mar)" data-fazer="diario">${L.icone('sol')}<b>Do dia</b>${hoje?.e ? 'estrelas: ' + hoje.e + ' de 3' : 'um por dia'}</button>
<button class="modo" style="--c:var(--roxo)" data-fazer="relogio">${L.icone('relogio')}<b>Relógio</b>${E.s.recordes.relogio ? 'recorde ' + L.fmt(E.s.recordes.relogio) : 'corra!'}</button>
<button class="modo" style="--c:var(--folha)" data-fazer="treino">${L.icone('rede')}<b>Treino</b>sem pressa</button>
</div>${L.google.disponivel && !L.google.conectado() ? `<button class="entrar" data-fazer="entrar">${L.icone('nuvem')} Entrar com Google e salvar o progresso</button>` : ''}</div></div>`;
    $('.lero', tela).addEventListener('click', () => {
      E.s.stats.cafune++;
      L.humor(tela, 'feliz falando');
      L.som.tocar('lero');
      L.dizer(tela, ['Currupaco!', 'Cosquinha não!', 'Mais um cafuné!', 'Lero quer semente!', 'Rá-rá-rá!'][E.s.stats.cafune % 5]);
      E.conferirMedalhas();
      E.salvar();
    });
    // As peças do logo trocam de lugar de vez em quando: é o "troca" do Letroca.
    const troca = () => {
      const ps = [...tela.querySelectorAll('.logo .peca')];
      if (!ps[0]?.isConnected) return clearInterval(cronoLogo);
      if (L.calmo() || document.hidden) return;
      const i = Math.floor(Math.random() * 6), a = ps[i], b = ps[i + 1], d = b.offsetLeft - a.offsetLeft;
      gsap.timeline().to(a, { x: d, y: -20, duration: 0.3, ease: 'power2.inOut' }).to(b, { x: -d, y: 20, duration: 0.3, ease: 'power2.inOut' }, 0)
        .to([a, b], { y: 0, duration: 0.15 }).to(a, { x: 0, y: 20, duration: 0.3, ease: 'power2.inOut' }, 1.1).to(b, { x: 0, y: -20, duration: 0.3, ease: 'power2.inOut' }, 1.1).to([a, b], { y: 0, duration: 0.15 });
    };
    clearInterval(cronoLogo);
    cronoLogo = setInterval(troca, 4200);
    $('.logo', tela).addEventListener('click', () => { L.som.tocar('embaralhar'); troca(); });
    if (!L.calmo()) {
      gsap.from('.logo .peca', { y: -140, rotation: () => gsap.utils.random(-60, 60), duration: 0.7, stagger: 0.06, ease: 'bounce.out', clearProps: 'transform' });
      gsap.from('.palco .lero', { y: 60, opacity: 0, duration: 0.5, delay: 0.15, ease: 'back.out(1.4)' });
      gsap.from('.jogar, .modo', { y: 40, opacity: 0, duration: 0.4, stagger: 0.06, delay: 0.25, ease: 'back.out(1.5)', clearProps: 'transform,opacity' });
    }
  };

  T.jornada = (tela) => {
    const p = E.proximaFase();
    L.fundo(p ? p.mundo : 'espaco');
    tela.innerHTML = `<div class="pagina">${cabeca('Jornada', `${L.icone('estrela')} ${E.totalEstrelas()} de ${L.MUNDOS.length * L.FASES_POR_MUNDO * 3}`)}${L.MUNDOS.map((m) => `<section class="mundo" id="mundo-${m.id}">${L.cena(m.id)}
<header><h2>${m.nome}</h2><span class="ficha">${L.icone('estrela')} ${E.estrelasDoMundo(m.id)} de 36</span></header>
<div class="trilha">${L.jornada[m.id].map((w, i) => {
      const e = E.estrelasDaFase(m.id, i), aberta = E.faseAberta(m.id, i), atual = p && p.mundo === m.id && p.fase === i, d = L.DESAFIOS[L.tipoDaFase(m.id, i)];
      const chefao = L.tipoDaFase(m.id, i) === 'chefao', selo = chefao ? `<span class="tipo chefe">${L.rival(m.id)}</span>` : d.icone ? `<span class="tipo">${L.icone(d.icone)}</span>` : '';
      if (!aberta) return `<button class="fase fechada" disabled aria-label="Fase ${i + 1}, trancada${chefao ? ', chefão' : ''}">${L.icone('cadeado')}${chefao ? selo : ''}</button>`;
      return `<button class="fase ${atual ? 'atual' : e === 3 ? 'perfeita' : 'feita'}" data-fase="${m.id}-${i}" aria-label="Fase ${i + 1}, ${w.length} letras, ${d.nome}, ${e} de 3 estrelas">${i + 1}${selo}<span class="es">${[1, 2, 3].map((n) => L.icone('estrela').replace('class="ic', `class="ic ${e >= n ? 'tem' : ''}`)).join('')}</span></button>`;
    }).join('')}</div></section>`).join('')}</div>`;
    tela.onclick = (e) => {
      const b = e.target.closest('[data-fase]');
      if (!b) return;
      const [mundo, i] = b.dataset.fase.split('-');
      L.som.tocar('clique');
      L.jogar({ modo: 'jornada', mundo, fase: +i });
    };
    if (p && (p.mundo !== 'praia' || p.fase > 5)) $('#mundo-' + p.mundo, tela)?.scrollIntoView({ block: 'center' });
    if (!L.calmo() && $('.fase.atual', tela)) gsap.to($('.fase.atual', tela), { scale: 1.09, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  };

  T.missoes = (tela) => {
    const m = E.missoes(), feitas = m.dia.filter((x) => x.pega).length;
    const cartao = (x, i, tipo, premio) => `<li class="painel missao ${x.pega ? 'pega' : ''}"><h3>${x.texto}</h3><div><div class="barra" style="--p:${pct(x.prog, x.meta)};--cor:${x.pronta ? 'var(--folha)' : 'var(--coral)'}"><i></i></div></div>
<footer>${x.pega ? '<b>Resgatada</b>' : L.premioHtml(premio)}${x.pega ? L.icone('enviar') : x.pronta ? `<button class="bt pequeno folha" data-pegar="${tipo}-${i}">Resgatar</button>` : `<b class="num">${L.fmt(x.prog)} de ${L.fmt(x.meta)}</b>`}</footer></li>`;
    tela.innerHTML = `<div class="pagina">${cabeca('Missões', 'Trocam à meia-noite')}
<ul class="grade">${m.dia.map((x, i) => cartao(x, i, 'dia', L.RECOMPENSA_DIA)).join('')}
<li class="painel bau">${L.icone('bau')}<div><h3>Baú do dia</h3><p>${m.bau ? 'Aberto! Amanhã tem outro.' : `Resgate as três missões: ${feitas} de 3`}</p></div>${m.bau ? '' : L.premioHtml(L.RECOMPENSA_BAU)}${m.bau ? '' : `<button class="bt pequeno sol" data-pegar="bau-0" ${feitas < 3 ? 'disabled' : ''}>Abrir</button>`}</li></ul>
<h2 class="sub">Da semana</h2><ul class="grade">${m.semana.map((x, i) => cartao(x, i, 'semana', L.RECOMPENSA_SEMANA)).join('')}</ul></div>`;
    tela.onclick = (e) => {
      const b = e.target.closest('[data-pegar]');
      if (!b) return;
      const [tipo, i] = b.dataset.pegar.split('-');
      if (!E.pegarMissao(tipo, +i)) return;
      L.som.tocar(tipo === 'dia' ? 'moeda' : 'rodada');
      if (tipo !== 'dia') L.festa(1);
      E.conferirMedalhas();
      E.salvar();
      T.missoes(tela);
    };
  };

  T.medalhas = (tela) => {
    const ms = E.medalhas(), total = ms.reduce((t, m) => t + m.metas.length, 0), tem = ms.reduce((t, m) => t + m.grau, 0);
    tela.innerHTML = `<div class="pagina">${cabeca('Medalhas', `${tem} de ${total}`)}<ul class="medalhas">${ms.map((m) => {
      const grau = m.grau ? (m.secreta ? 'ouro' : L.GRAUS[m.grau - 1]) : null;
      const oculta = m.secreta && !m.grau;
      return `<li class="painel">${L.medalhaSvg(oculta ? 'cadeado' : m.desenho, grau)}<h3>${oculta ? 'Secreta' : m.nome}</h3><p>${oculta ? 'Descubra jogando' : m.secreta ? m.secreta : m.proxima ? m.texto(m.proxima) : 'Ouro! Nada mais a provar.'}</p>${!m.secreta && m.proxima ? `<div class="barra" style="--p:${pct(m.atual, m.proxima)}"><i></i></div><span class="num">${L.fmt(m.atual)} de ${L.fmt(m.proxima)}</span>` : ''}</li>`;
    }).join('')}</ul></div>`;
  };

  T.lojinha = (tela) => {
    const s = E.s.loja;
    const item = (x, tipo, tem, usa, vitrine) => `<li class="painel item ${usa ? 'usando' : ''}"><div class="vitrine">${vitrine}</div><h3>${x.nome}</h3>${usa ? '<button class="bt pequeno claro" disabled>Em uso</button>' : tem ? `<button class="bt pequeno mar" data-item="${tipo}:${x.id}">Usar</button>` : `<button class="bt pequeno sol" data-item="${tipo}:${x.id}" aria-label="Comprar ${x.nome} por ${x.preco} sementes" ${E.s.sementes < x.preco ? 'disabled' : ''}>${L.icone('semente')} ${x.preco}</button>`}</li>`;
    tela.innerHTML = `<div class="pagina">${cabeca('Lojinha', `${L.icone('semente')} ${L.fmt(E.s.sementes)} sementes`)}
<h2 class="sub">Peças</h2><ul class="itens">${L.PECAS.map((x) => item(x, 'peca', s.pecas.includes(x.id), s.peca === x.id, `<span class="peca ${x.id}" style="--t:78px">${x.nome[0]}</span>`)).join('')}</ul>
<h2 class="sub">Guarda-roupa do Lero</h2><ul class="itens">${L.ACESSORIOS.map((x) => item(x, 'acessorio', s.acessorios.includes(x.id), s.acessorio === x.id, L.lero({ acessorio: x.id, poleiro: false }).replace('viewBox="0 -34 250 384"', 'viewBox="6 -46 236 236"').replace('class="lero"', 'class="lero" style="overflow:hidden"'))).join('')}</ul></div>`;
    tela.onclick = (e) => {
      const b = e.target.closest('[data-item]');
      if (!b) return;
      const [tipo, id] = b.dataset.item.split(':'), lista = tipo === 'peca' ? s.pecas : s.acessorios;
      const x = (tipo === 'peca' ? L.PECAS : L.ACESSORIOS).find((y) => y.id === id);
      if (!lista.includes(id)) {
        if (!E.gastar(x.preco)) return L.som.tocar('erro');
        lista.push(id);
        L.som.tocar('rodada');
        L.festa(0.5);
      } else L.som.tocar('clique');
      s[tipo] = id;
      E.salvar();
      const y = tela.scrollTop;
      T.lojinha(tela);
      tela.scrollTop = y;
    };
  };

  T.perfil = (tela) => {
    const { nivel, atual, meta } = E.nivel(), st = E.s.stats;
    const prox = L.TITULOS.find(([n]) => n > nivel);
    const nums = [['palavras achadas', st.palavras], ['letrocas', st.letrocas], ['palavras bônus', st.bonus], ['tabuleiros completos', st.perfeitas], ['maior combo', st.comboMax], ['dias seguidos', st.sequenciaMax], ['recorde no relógio', E.s.recordes.relogio], ['missões cumpridas', st.missoes]];
    tela.innerHTML = `<div class="pagina empilha" style="max-width:760px"><section class="painel empilha"><div class="perfil-topo">${L.lero({ poleiro: false })}<div><label class="sr" for="nome">Seu nome</label><input class="nome" id="nome" maxlength="18" placeholder="Seu nome" autocomplete="nickname" value="${L.esc(E.s.nome)}"><p style="margin-top:6px;font-weight:750;line-height:1.3">${L.tituloDe(nivel)}<br>Nível ${nivel}</p></div></div>
<div><div class="barra" style="--p:${pct(atual, meta)};--cor:var(--roxo)"><i></i></div><p class="num" style="margin-top:5px;font-size:15px">Faltam ${L.fmt(meta - atual)} XP para o nível ${nivel + 1}.${prox ? ` No nível ${prox[0]} você vira ${prox[1]}.` : ''}</p></div></section>
<section class="painel"><ul class="numeros">${nums.map(([n, v]) => `<li><b class="num">${L.fmt(v)}</b>${n}</li>`).join('')}</ul></section>
${L.google.disponivel ? `<section class="painel empilha" id="conta">${L.google.painel()}</section>` : ''}</div>`;
    $('#nome', tela).addEventListener('change', (e) => { E.s.nome = e.target.value.trim(); E.salvar(); });
    tela.onclick = (e) => {
      const f = e.target.closest('[data-f]')?.dataset.f;
      if (!f) return;
      L.som.tocar('clique');
      L.google[f]();
    };
  };

  L.copiar = async (texto) => { try { await navigator.clipboard.writeText(texto); return true; } catch { return false; } };

  // ---------- Janelas ----------
  const VOZ = 'Usa a voz do seu aparelho';
  L.abrirAjustes = (aoFechar) => {
    const a = E.s.ajustes;
    const caixa = L.janela(`<h2>Ajustes</h2>
<label class="controle" for="aj-musica">Música<input type="range" id="aj-musica" min="0" max="1" step=".05" value="${a.musica}" style="--p:${a.musica * 100}%"></label>
<label class="controle" for="aj-faixa"><span>Qual toca<small id="tocando" aria-live="polite"></small></span><select id="aj-faixa"><option value="variar">Variar todas</option>${[['Calmas', false], ['Animadas', true]].map(([nome, animada]) => `<optgroup label="${nome}">${L.MUSICAS.filter((m) => !!m.animada === animada).map((m) => `<option value="${m.id}">${m.nome}</option>`).join('')}</optgroup>`).join('')}</select></label>
<label class="controle" for="aj-sons">Sons<input type="range" id="aj-sons" min="0" max="1" step=".05" value="${a.sons}" style="--p:${a.sons * 100}%"></label>
<label class="controle" for="aj-fala"><span>Lero repete as palavras<small aria-live="polite">${VOZ}</small></span><input type="checkbox" id="aj-fala" ${a.fala ? 'checked' : ''}></label>
<label class="controle" for="aj-vibrar">Vibrar<input type="checkbox" id="aj-vibrar" ${a.vibrar ? 'checked' : ''}></label>
<label class="controle" for="aj-calmo">Menos animação<input type="checkbox" id="aj-calmo" ${a.calmo ? 'checked' : ''}></label>
<div class="linha"><button class="bt pequeno claro" data-acao="regras">Como jogar</button><button class="bt pequeno claro" data-acao="apagar">Apagar progresso</button></div>`, {
      aoFechar,
      acoes: {
        regras: () => L.comoJogar(aoFechar),
        apagar: () => L.confirmar('Apagar tudo?', `Fases, XP, medalhas e sementes voltam ao zero${L.google.conectado() ? ', aqui, no Google e nos seus outros aparelhos' : ''}. Não dá para desfazer.`, 'Apagar', () => { E.apagar(L.google.conectado()); L.ir('inicio', true); }),
      },
    });
    // Variando, mostra qual é a da vez. Com a música no zero, não há o que escolher.
    const pintarMusica = () => {
      const m = a.musica && a.faixa === 'variar' && L.som.musicaAtual;
      $('#tocando', caixa).textContent = m ? `Agora: ${m.nome}` : '';
      $('#aj-faixa', caixa).disabled = !a.musica;
    };
    $('#aj-faixa', caixa).value = a.faixa;
    L.som.aoTrocar = pintarMusica;
    pintarMusica();
    caixa.addEventListener('input', (e) => {
      const k = e.target.id.slice(3);
      if (!(k in a)) return;
      a[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value;
      if (e.target.type === 'range') e.target.style.setProperty('--p', a[k] * 100 + '%');
      L.aplicarAjustes();
      pintarMusica();
      E.salvar();
    });
    caixa.addEventListener('change', (e) => {
      if (e.target.id === 'aj-sons') L.som.tocar('certo', 4, 1);
      if (e.target.id === 'aj-fala') {
        const nota = $('small', e.target.closest('.controle'));
        nota.textContent = VOZ;
        L.falar('Currupaco!', (ok) => { if (a.fala) nota.textContent = ok ? VOZ : 'A voz não respondeu neste navegador. Tente abrir o jogo no Chrome.'; });
      }
      if (e.target.id === 'aj-vibrar') L.vibrar(30);
    });
  };
  L.aplicarAjustes = () => { document.documentElement.classList.toggle('calmo', L.calmo()); L.som.volumes(); };

  L.comoJogar = (depois) => {
    E.s.tutorial = true;
    E.salvar();
    const r = (ic, c, t) => `<div class="regra">${L.icone(ic).replace('<svg', `<svg style="--c:var(--${c})"`)}<p>${t}</p></div>`;
    L.janela(`<h2>Como jogar</h2>
${r('pecas', 'coral', 'Junte as letras embaralhadas e forme <b>todas as palavras</b> que conseguir, de 3 letras para cima. O quadro mostra quantas faltam de cada tamanho.')}
${r('estrela', 'roxo', 'Com 40% das palavras você ganha uma estrela e abre a próxima fase. Com 70% são duas, e com todas são três.')}
${r('fogo', 'mar', 'Acerte em sequência para subir o <b>combo</b>. Usar todas as letras é uma <b>letroca</b> e vale muito mais.')}
${r('lapis', 'mar', 'Verbo só vale no <b>infinitivo</b>: cantar vale, cantou não. Plural e feminino valem.')}
${r('diamante', 'roxo', 'Na Jornada, o desenho no canto da fase avisa que ela tem uma <b>variação</b>: balões, raspadinha, macaco ladrão… No fim de cada mundo tem um <b>chefão</b>!')}
${r('balao', 'mar', 'Cada palavra dá sementes, que compram dicas: <b>letras</b> ao acaso (quanto maior o quadro, mais letras) ou uma <b>charada</b>, em que o Lero descreve uma palavra que falta.')}
${r('enviar', 'folha', 'Acento e cedilha não contam: C vale Ç, A vale Ã. Palavra que vale mas não está no quadro vira bônus.')}
<div class="botoes"><button class="bt" data-acao="fechar">Entendi</button></div>`, { enter: true, aoFechar: depois });
  };
})();
