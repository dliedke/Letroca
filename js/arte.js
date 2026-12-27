// Desenhos em SVG: ícones, o papagaio Lero, os cenários dos mundos e as medalhas.
(function () {
  const L = Letroca;

  // ---------- Ícones (grade de 24) ----------
  const TRACO = {
    macaco: '<circle cx="12" cy="12.500" r="6.500"/><path d="M5.700 11a2.500 2.500 0 1 0 .3 4M18.300 11a2.500 2.500 0 1 1-.3 4"/><path d="M9.800 11.300v.2M14.200 11.300v.2M9.500 15.200c1.600 1.300 3.400 1.300 5 0"/>',
    onda: '<path d="M2.500 9c2.400-3 4.800-3 6.300 0s4 3 6.300 0 4.600-3 6.400 0M2.500 16c2.400-3 4.800-3 6.300 0s4 3 6.300 0 4.600-3 6.400 0"/>',
    nevoa: '<path d="M7 13.500a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.400 3.400 3.400 0 0 1 .2 6.600z"/><path d="M4 17h12M8 20.500h12"/>',
    corrente: '<path d="M10 14a4 4 0 0 0 5.700 0l3.100-3.100a4 4 0 0 0-5.700-5.700L11.800 6.500"/><path d="M14 10a4 4 0 0 0-5.700 0l-3.100 3.100a4 4 0 0 0 5.700 5.700l1.300-1.300"/>',
    duvida: '<path d="M8 8.500C8 5.500 9.800 4 12.200 4s4.300 1.600 4.300 4c0 3.300-4.300 3.400-4.300 7"/><path d="M12.200 19.800v.2"/>',
    brilho: '<path d="M11 3.500l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2L9 9z"/><path d="M18.500 16.500v4M16.500 18.500h4"/>',
    escudo: '<path d="M12 3.500l7.500 2.700v5.300c0 4.300-3 7.600-7.500 9-4.500-1.400-7.500-4.700-7.500-9V6.200z"/><path d="m8.800 11.800 2.400 2.400 4.200-4.400"/>',
    chefe: '<path d="M5 5l11 11M19 5 8 16"/><path d="M4 14.500 9.500 20M20 14.500 14.500 20M6.500 17.500 4 20M17.500 17.500 20 20"/>',
    curinga: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="m12 7.500 1.400 2.900 3.100.4-2.300 2.200.6 3.100-2.800-1.500-2.800 1.500.6-3.100-2.300-2.200 3.100-.4z"/>',
    paleta: '<path d="M12 3.500a8.500 8.500 0 0 0 0 17c1.700 0 2.200-1.200 1.500-2.400-.8-1.500.2-3.100 2-3.100h2.200c1.700 0 2.800-1.200 2.800-3C20.500 7.200 16.700 3.500 12 3.500z"/><path d="M8 10.500v.1M12 7.700v.1M16 10v.1M7.800 14.700v.1"/>',
    boca: '<path d="M2.500 12C6 7 9 6 12 8c3-2 6-1 9.500 4-3 5-6 7-9.500 7s-6.500-2-9.500-7z"/><path d="M6.500 12h11"/>',
    mala: '<rect x="3.500" y="8" width="17" height="12" rx="2.500"/><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8M7.500 8v12M16.500 8v12"/>',
    lupa: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    vassoura: '<path d="M19.500 3.500 12.500 11"/><path d="M9.500 9.500 14.500 14.500 11 20.500 3.500 13z"/><path d="m7 16.500 2-2"/>',
    cofre: '<rect x="3.500" y="4" width="17" height="14.500" rx="2.500"/><circle cx="12" cy="11.200" r="3.300"/><path d="M12 7.900V6.800M12 15.600v-1.100M7 18.500V21M17 18.500V21"/>',
    gemeas: '<circle cx="8" cy="8" r="3.500"/><circle cx="16" cy="8" r="3.500"/><path d="M2.500 19.500c0-4 2-6 5.500-6 1.800 0 3.100.5 4 1.500.9-1 2.200-1.500 4-1.500 3.500 0 5.500 2 5.500 6"/>',
    bingo: '<rect x="3.500" y="3.500" width="17" height="17" rx="2.500"/><path d="M3.500 9.200h17M3.500 14.800h17M9.200 3.500v17M14.800 3.500v17"/>',
    domino: '<rect x="7" y="2.500" width="10" height="19" rx="2.200" transform="rotate(14 12 12)"/><path d="m7.300 10.900 9.400 2.300"/><path d="M13.300 6.800v.1M8.700 15.500v.1M12.700 18.300v.1"/>',
    moeda: '<circle cx="9.500" cy="9.500" r="6"/><path d="M9.500 7v5"/><path d="m13 20.500 2-2.200 1.800 1.700 2-2.300 1.700 1.500M15.500 14.500l1.500-1.200 1.500 1.200"/>',
    festa: '<path d="M12 2.500c3.400 0 6 2.700 6 6.300s-3.200 7-6 7-6-3.400-6-7 2.600-6.300 6-6.300z"/><path d="m12 15.800-1.500 2h3zM12 17.800c0 2-2 1.700-2 3.700M9 8.500A3.200 3.200 0 0 1 11.500 5.500"/>',
    floco: '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4 12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>',
    casa: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/><path d="M10.5 19.500v-5h3v5"/>',
    mapa: '<path d="M4 6.500 9.500 4l5 2.500L20 4v13.500L14.500 20l-5-2.500L4 20z"/><path d="M9.500 4v13.500M14.500 6.500V20"/>',
    alvo: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.200"/><circle cx="12" cy="12" r=".6"/>',
    medalha: '<circle cx="12" cy="14.500" r="5.500"/><path d="M8.500 10 5.500 3.500h4L12 8.500l2.500-5h4L15.500 10"/>',
    loja: '<path d="M5 9.500V20h14V9.500"/><path d="M3.500 9.500 5 4h14l1.500 5.500c0 1.500-1.200 2.500-2.800 2.500S15 11 15 9.500c0 1.500-1.300 2.500-3 2.500S9 11 9 9.500C9 11 7.900 12 6.300 12S3.500 11 3.500 9.500z"/><path d="M10 20v-4.500h4V20"/>',
    voltar: '<path d="M14.500 5 8 12l6.500 7"/>', avancar: '<path d="M9.500 5 16 12l-6.500 7"/>',
    ajustes: '<path d="M4 7h9M18.500 7H20M4 17h1.500M11 17h9"/><circle cx="15.800" cy="7" r="2.600"/><circle cx="8.200" cy="17" r="2.600"/>',
    cadeado: '<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8.300 10.500V8a3.700 3.700 0 0 1 7.400 0v2.500"/>',
    embaralhar: '<path d="M3.500 7h3.200c2 0 3 .8 4.100 2.600l2.400 4.300c1 1.800 2.100 2.600 4.100 2.600h3"/><path d="M3.500 16.500h3.200c1.500 0 2.500-.5 3.400-1.600M13.500 8.700c.9-1.200 2-1.700 3.800-1.700h3"/><path d="m18 4.200 2.800 2.800L18 9.800M18 13.700l2.800 2.800-2.800 2.800"/>',
    apagar: '<path d="M8.500 5.500H20v13H8.500L3 12z"/><path d="m11.500 9.500 5 5M16.500 9.500l-5 5"/>',
    enviar: '<path d="m4.500 12.500 5 5.200L19.500 6.500"/>',
    relogio: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.600 1.700M9.500 3h5M12 3v3"/>',
    fechar: '<path d="m6 6 12 12M18 6 6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>',
    copiar: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/>',
    sol: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"/>',
    rede: '<path d="M3 5v14M21 5v14"/><path d="M3 8c4.500 9 13.500 9 18 0"/><path d="M3 8c4.500 5 13.500 5 18 0M8 11.700v2.200M12 12.200v2.600M16 11.700v2.200"/>',
    bau: '<path d="M4 11V9.500A4.500 4.500 0 0 1 8.500 5h7A4.500 4.500 0 0 1 20 9.500V11"/><path d="M3.500 11h17v8.500h-17z"/><path d="M10 11v3h4v-3"/>',
    lapis: '<path d="M4.500 19.500 5.500 15 16 4.500l3.500 3.500L9 18.500z"/>',
    livro: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>',
    pecas: '<rect x="3.500" y="9" width="10" height="10" rx="2.200"/><path d="m10 6 1-1.500 9 2.500-2.500 9-1.500-.3"/><path d="m6.500 16.500 2-5 2 5M7.200 15h2.600"/>',
    pente: '<path d="M3.500 6h17v5h-17z"/><path d="M5 11v7.500M8.500 11v7.500M12 11v7.500M15.500 11v7.500M19 11v7.500"/>',
    cabeca: '<path d="M9 20.500v-3H6.500V14L4.500 13l2-3.500a6.500 6.500 0 1 1 10 5.300l.5 5.700"/><path d="M11 9.500a2 2 0 1 1 2.500 2v1.200"/>',
    diamante: '<path d="M7 4.500h10l4 5.500-9 10.500L3 10z"/><path d="M3 10h18M9 10l3 10.500L15 10l-3-5.500z"/>',
    calendario: '<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8.500 14.500l2.300 2.300 4.500-4.300"/>',
    regua: '<rect x="2.500" y="8" width="19" height="8" rx="1.500"/><path d="M6.500 8v3.500M10.200 8v3.500M13.800 8v3.500M17.500 8v3.500"/>',
    coroa: '<path d="M4 18.500 3 8l5 4 4-7 4 7 5-4-1 10.500z"/>', lua: '<path d="M19.500 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9.500 10z"/>',
    raio: '<path d="M13.500 3 5 13.500h6L10 21l8.500-10.500h-6z"/>', balao: '<path d="M4 5h16v11h-8l-4.500 4V16H4z"/><path d="M12 7.500v3.500M12 13.300v.1"/>',
    coracao: '<path d="M12 20S3.500 15 3.500 9.200A4.400 4.400 0 0 1 12 7.500a4.400 4.400 0 0 1 8.500 1.700C20.500 15 12 20 12 20z"/>',
    nuvem: '<path d="M7 19a4.500 4.500 0 0 1-.6-9A6 6 0 0 1 18 9.300 4.900 4.900 0 0 1 17.300 19z"/>',
    pausa: '<path d="M8 5v14M16 5v14"/>', teclado: '<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><path d="M6.500 10h.1M10 10h.1M14 10h.1M17.500 10h.1M8 14h8"/>',
  };
  const CHEIO = {
    estrela: '<path d="M12 2.300l2.900 6 6.600.9-4.800 4.600 1.200 6.600L12 17.200l-5.900 3.200 1.200-6.600L2.500 9.200l6.600-.9z"/>',
    semente: '<path d="M18.800 4.200C11 3.300 4.700 8 4.600 15.300c0 2.700 1.500 4.300 4.200 4.400C16.200 19.800 20.300 12.600 18.800 4.200z"/><path d="M15.800 7.300C11.800 8.600 8.600 11.900 7.600 16.300" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.600" stroke-linecap="round"/>',
    fogo: '<path d="M12.500 2c.6 3.800 5.900 6 5.900 12A6.400 6.400 0 0 1 12 20.800 6.400 6.400 0 0 1 5.600 14c0-2.700 1.300-4.600 2.700-6 .2 1.700 1 2.700 2 3.200C10 7.700 10.700 4.500 12.500 2z"/>',
  };
  L.icone = (n) => CHEIO[n]
    ? `<svg class="ic ic-${n}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${CHEIO[n]}</svg>`
    : `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACO[n]}</svg>`;

  // ---------- Lero, o papagaio ----------
  const ACESSORIO = {
    nada: '',
    palha: '<g><ellipse cx="112" cy="50" rx="82" ry="15" fill="#e0a63a"/><path d="M66 48C66 14 84 2 112 2s46 12 46 46c-28 9-64 9-92 0z" fill="#f4c65a"/><path d="M66 48c0-5 .4-9 1-13 28 9 62 9 90 0 .7 4 1 8 1 13-28 9-64 9-92 0z" fill="#d8402f"/><path d="M80 24c18 5 46 5 64 0M88 11c14 4 34 4 48 0" stroke="#d99a2e" stroke-width="3" fill="none"/></g>',
    oculos: '<g><path d="M66 78 186 76" stroke="#22122c" stroke-width="7"/><path d="M121 70h57c2 26-8 39-27 39-20 0-31-13-30-39z" fill="#22122c"/><path d="M131 76h16l-11 22c-4-5-5-13-5-22z" fill="#fff" opacity=".28"/></g>',
    laco: '<g transform="translate(92 38) rotate(-14)"><path d="M0 0C-16-24-44-22-42 0s26 24 42 0z" fill="#ff4f8b"/><path d="M0 0C16-24 44-22 42 0S16 24 0 0z" fill="#ff4f8b"/><path d="M0 0C-10-8-26-10-34-4 -24 2-12 4 0 0zM0 0C10-8 26-10 34-4 24 2 12 4 0 0z" fill="#d42a68"/><circle r="9" fill="#ff86b0"/></g>',
    couro: '<g><path d="M34 58C40 12 74-4 112-4s74 16 82 62c-20-14-50-20-82-20S54 44 34 58z" fill="#9a5a2a"/><path d="M34 58c20-14 46-20 78-20s62 6 82 20c-1-7-2-12-4-17-22-13-48-19-78-19s-54 6-74 19c-2 5-3 10-4 17z" fill="#7a4119"/><g fill="#ffd36b"><path d="m112 2 4 8 9 1-6.500 6 1.500 9-8-4.300-8 4.300 1.500-9-6.500-6 9-1z"/><circle cx="72" cy="22" r="5"/><circle cx="152" cy="22" r="5"/><circle cx="50" cy="42" r="4"/><circle cx="174" cy="42" r="4"/></g></g>',
    cartola: '<g transform="rotate(-9 112 40)"><ellipse cx="112" cy="42" rx="66" ry="12" fill="#22122c"/><path d="M72 40-0 40" stroke="none"/><path d="M74 42 68-26c26-8 62-8 88 0l-6 68c-22 7-54 7-76 0z" fill="#3a2048"/><path d="M73 34 71.500 16c24 7 57 7 81 0L151 34c-22 7-56 7-78 0z" fill="#ff5a3c"/><path d="M84-24 88 12" stroke="#fff" stroke-opacity=".2" stroke-width="8" stroke-linecap="round"/></g>',
    coroa: '<g transform="rotate(-6 112 40)"><path d="M66 48 56-8l30 24 26-34 26 34 30-24-10 56c-28 8-64 8-92 0z" fill="#ffc83a"/><path d="M66 48c-1-6-2-11-3-16 30 9 68 9 98 0l-3 16c-28 8-64 8-92 0z" fill="#e79a17"/><circle cx="112" cy="40" r="7" fill="#ff4f6b"/><circle cx="84" cy="37" r="5" fill="#33c4b8"/><circle cx="140" cy="37" r="5" fill="#33c4b8"/><circle cx="56" cy="-8" r="6" fill="#fff2c2"/><circle cx="112" cy="-18" r="7" fill="#fff2c2"/><circle cx="168" cy="-8" r="6" fill="#fff2c2"/></g>',
    capacete: '<g><circle cx="128" cy="90" r="88" fill="#bfeaff" opacity=".26"/><circle cx="128" cy="90" r="88" fill="none" stroke="#fff" stroke-width="8"/><path d="M66 46c12-16 28-25 46-28" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/><path d="M62 156c40 26 92 26 132 0l4 16c-44 26-96 26-140 0z" fill="#e8e4f2"/><circle cx="128" cy="178" r="6" fill="#ff5a3c"/></g>',
  };
  L.acessorioSvg = (id) => ACESSORIO[id] || '';
  let conta = 0;
  L.lero = ({ acessorio = L.estado.s.loja.acessorio, poleiro = true } = {}) => {
    const u = 'l' + ++conta;
    return `<svg class="lero" viewBox="0 -34 250 384" role="img" aria-label="Lero, o papagaio">
<defs><clipPath id="${u}c"><circle cx="118" cy="92" r="62"/></clipPath><clipPath id="${u}b"><path d="M62 128C40 190 58 262 118 272c58-6 78-74 58-146z"/></clipPath>
<linearGradient id="${u}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ad06a"/><stop offset="1" stop-color="#1f9d55"/></linearGradient></defs>
<g class="lero-corpo">
<g class="lero-rabo"><path d="M92 238 62 338c-2 9 8 12 13 5l44-88z" fill="#1c7fc4"/><path d="M104 246 88 346c0 8 11 9 14 2l30-92z" fill="#e8413a"/><path d="M118 250l-2 86c1 8 11 7 13 0l14-84z" fill="#168048"/></g>
<path d="M62 128C40 190 58 262 118 272c58-6 78-74 58-146z" fill="url(#${u}v)"/>
<g clip-path="url(#${u}b)"><ellipse cx="152" cy="204" rx="42" ry="66" fill="#c8ea6a"/><path d="M128 178q10 9 20 0q10 9 20 0q10 9 20 0M122 200q10 9 20 0q10 9 20 0q10 9 20 0M128 222q10 9 20 0q10 9 20 0q10 9 20 0" stroke="#93cf4e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 118h160v26c-50 20-110 20-160 0z" fill="#137a42" opacity=".45"/></g>
<g class="lero-asa"><path d="M72 146C34 176 30 232 74 268c10 4 16-3 14-12 10 2 15-5 12-14 9 0 13-8 9-16 14-26 8-62-14-80-7-6-16-6-23 0z" fill="#16874a"/><path d="M72 146c-10 8-17 18-22 29 16 10 42 10 60-6-3-9-8-17-15-23-7-6-16-6-23 0z" fill="#e8413a"/><path d="M47 182c-8 26-2 54 27 86 10 4 16-3 14-12 10 2 15-5 12-14 9 0 13-8 9-16 3-6 5-13 6-20-24 4-50-4-68-24z" fill="#1c7fc4"/><path d="M62 214c4 16 12 30 22 42M82 216c3 10 8 19 15 26" stroke="#0f5c96" stroke-width="4" stroke-linecap="round" fill="none"/></g>
<g class="lero-cabeca">
<path d="M96 40C84 22 84 6 92-6c8 8 14 18 16 30C112 8 120-4 132-10c4 14 0 28-8 40 8-8 18-13 30-13-3 14-13 24-28 30z" fill="#ffc21a"/>
<circle cx="118" cy="92" r="62" fill="url(#${u}v)"/>
<g clip-path="url(#${u}c)"><path d="M100 26c40-10 84 16 84 56-22-16-60-18-84-56z" fill="#2aa7e0"/><path d="M182 58c-40-6-72 12-70 44 2 30 34 48 72 40z" fill="#ffd84a"/><path d="M50 116c10 34 50 50 92 40l-10 20-90-10z" fill="#137a42" opacity=".5"/></g>
<g class="lero-bico-baixo"><path d="M170 116c14 2 24 10 20 26-14 2-26-6-28-18z" fill="#2c1836"/></g>
<path d="M168 72c34-6 60 20 46 62-3 7-9 6-11 0-4-12-16-17-36-17-10-16-8-34 1-45z" fill="#4b2c58"/><path d="M174 80c18-3 32 7 34 22" stroke="#8a679a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="178" cy="92" r="3.500" fill="#2c1836"/>
<g class="lero-olho"><circle cx="146" cy="84" r="19" fill="#fff"/><g class="lero-pupila"><circle cx="150" cy="85" r="11" fill="#22122c"/><circle cx="154" cy="80" r="4" fill="#fff"/></g></g>
<path class="lero-palpebra" d="M126 84a20 20 0 0 1 40 0z" fill="#f2b92c"/>
<path class="lero-riso" d="M129 90c4-15 29-15 33 0" stroke="#22122c" stroke-width="6.500" stroke-linecap="round" fill="none"/>
<ellipse cx="126" cy="116" rx="12" ry="7" fill="#ff8a5c" opacity=".75"/>
<g class="lero-acessorio">${ACESSORIO[acessorio] || ''}</g>
</g>
<path class="lero-tapa" d="M70 176C76 120 110 66 168 56c12 0 14 12 6 18 10 2 10 14 1 18 7 5 4 15-6 16C150 150 116 184 92 196z" fill="#16874a"/>
</g>
${poleiro ? '<path d="M6 282c70-10 160-10 238 2 5 1 5 15 0 15-78-8-168-8-238 1-6 0-6-17 0-18z" fill="#8a4b2a"/><path d="M8 292c70-8 160-8 236 1v5c-78-7-168-7-238 2z" fill="#5f2f1c"/>' : ''}
<g fill="#5a3a68"><path d="M96 262c-8 8-10 20-6 30h8l2-14 3 15h8l-1-15 6 12 7-4c-2-12-8-20-16-26zM140 262c-8 8-10 20-6 30h8l2-14 3 15h8l-1-15 6 12 7-4c-2-12-8-20-16-26z"/></g>
</svg>`;
  };

  // ---------- Chefões e o macaco ladrão (grade de 100) ----------
  const olhos = (x1, x2, y, r = 8, cor = '#fff', bravo = true) => [x1, x2].map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/><circle cx="${x + (x < 50 ? 1.5 : -1.5)}" cy="${y + 1}" r="${r * 0.5}" fill="#22122c"/>`).join('') +
    (bravo ? `<path d="M${x1 - r - 2} ${y - r - 4}l${r * 2 + 3} 6M${x2 + r + 2} ${y - r - 4}l${-r * 2 - 3} 6" stroke="#22122c" stroke-width="5" stroke-linecap="round"/>` : '');
  const RIVAL = {
    praia: () => `<path d="M24 62 8 74M28 72 16 88M76 62l16 12M72 72l12 16" stroke="#b7321f" stroke-width="6" stroke-linecap="round"/><path d="M24 54C14 50 10 42 13 34M76 54c10-4 14-12 11-20" stroke="#d9432b" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M14 38C0 34 0 14 12 8l2 14 9-11c7 9 4 24-9 27zM86 38c14-4 14-24 2-30l-2 14-9-11c-7 9-4 24 9 27z" fill="#f0573a"/><path d="M38 46V32M62 46V32" stroke="#d9432b" stroke-width="6"/><ellipse cx="50" cy="62" rx="32" ry="23" fill="#f0573a"/><ellipse cx="50" cy="55" rx="22" ry="9" fill="#ff8a66"/>${olhos(38, 62, 29)}<path d="M38 72q12-9 24 0" stroke="#22122c" stroke-width="4.500" stroke-linecap="round" fill="none"/>`,
    floresta: () => `<circle cx="20" cy="24" r="13" fill="#e59a1f"/><circle cx="80" cy="24" r="13" fill="#e59a1f"/><circle cx="20" cy="24" r="6" fill="#5b2c12"/><circle cx="80" cy="24" r="6" fill="#5b2c12"/><circle cx="50" cy="53" r="38" fill="#ffb732"/><g fill="none" stroke="#5b2c12" stroke-width="4"><circle cx="50" cy="24" r="4"/><circle cx="33" cy="27" r="3.500"/><circle cx="67" cy="27" r="3.500"/><circle cx="19" cy="56" r="4"/><circle cx="81" cy="56" r="4"/><circle cx="25" cy="70" r="3"/><circle cx="75" cy="70" r="3"/></g><ellipse cx="50" cy="71" rx="20" ry="15" fill="#fff3d8"/>${olhos(35, 65, 49, 8, '#d9f26a')}<path d="M42 60h16l-8 9z" fill="#5b2c12"/><path d="M38 75q12 7 24 0" stroke="#5b2c12" stroke-width="4" fill="none"/><path d="M41 76l3 8 3-6zM59 76l-3 8-3-6z" fill="#fff"/>`,
    sertao: () => `<path d="M20 96C16 70 26 56 50 56s34 14 30 40z" fill="#4a2f22"/><path d="M28 74q22 14 44 0l-4-22H32z" fill="#fff3dc"/><circle cx="46" cy="42" r="28" fill="#fff3dc"/><path d="M16 36C18 14 36 6 54 12c18 5 24 16 22 26-20-8-40-10-60-2z" fill="#2c1a14"/><path d="M18 24 4 18l12-4-8-8 18 6z" fill="#2c1a14"/><path d="M54 34c14-3 24 0 28 8L58 58c-8-6-9-16-4-24z" fill="#f2762e"/><path d="M72 36c18 0 26 12 20 28-3-8-10-11-22-10z" fill="#9fb6c4"/>${olhos(36, 60, 40, 7)}`,
    ladeira: () => `<path d="M14 46 16 8l24 18zM86 46 84 8 60 26z" fill="#4a4560"/><path d="M20 32l2-13 11 9zM80 32l-2-13-11 9z" fill="#ff9ab0"/><circle cx="50" cy="54" r="38" fill="#5d5778"/><path d="M50 16v16M40 18l2 12M60 18l-2 12" stroke="#3a3550" stroke-width="5" stroke-linecap="round"/>${olhos(34, 66, 50, 9, '#ffe14a')}<ellipse cx="50" cy="72" rx="16" ry="11" fill="#e6e2f2"/><path d="M45 64h10l-5 6z" fill="#ff7d98"/><path d="M50 70v4q-5 6-10 2M50 74q5 6 10 2" stroke="#22122c" stroke-width="3" fill="none"/><path d="M28 68 6 64M28 74 8 78M72 68l22-4M72 74l20 4" stroke="#e6e2f2" stroke-width="3" stroke-linecap="round"/>`,
    arraial: () => `<path d="M26 32C8 34 2 20 8 6c4 12 12 14 24 14zM74 32c18 2 24-12 18-26-4 12-12 14-24 14z" fill="#fff0d0"/><path d="M22 42 4 40c2 12 10 16 20 14zM78 42l18-2c-2 12-10 16-20 14z" fill="#5a2320"/><path d="M22 34C26 16 74 16 78 34l-8 40c-4 14-36 14-40 0z" fill="#7a2f2a"/><path d="M50 18l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#ffd23f"/>${olhos(34, 66, 50, 7)}<ellipse cx="50" cy="77" rx="25" ry="16" fill="#f0b69c"/><ellipse cx="41" cy="75" rx="4" ry="5" fill="#5a2320"/><ellipse cx="59" cy="75" rx="4" ry="5" fill="#5a2320"/><path d="M41 82a9 9 0 0 0 18 0" stroke="#ffc21a" stroke-width="4" fill="none"/>`,
    pantanal: () => `<path d="M20 40C20 24 80 24 80 40l12 30c4 18-88 18-84 0z" fill="#4fa04a"/><circle cx="32" cy="24" r="14" fill="#4fa04a"/><circle cx="68" cy="24" r="14" fill="#4fa04a"/>${olhos(32, 68, 24, 9, '#ffe14a')}<path d="M10 70c20 10 60 10 80 0v6c-16 14-64 14-80 0z" fill="#2f6e33"/><path d="M16 73l5 11 6-8 6 10 6-9 6 10 5-9 5 9 6-10 6 9 6-10 6 8 5-11c-22 8-46 8-68 0z" fill="#fff"/><circle cx="42" cy="54" r="3.500" fill="#22552a"/><circle cx="58" cy="54" r="3.500" fill="#22552a"/><path d="M24 48l5 5M76 48l-5 5M20 60l6 2M80 60l-6 2" stroke="#2f6e33" stroke-width="4" stroke-linecap="round"/>`,
    carnaval: () => `<circle cx="50" cy="60" r="34" fill="#e8a578"/><path d="M16 38 12 6l20 16L50 2l18 20L88 6l-4 32z" fill="#ffc21a"/><path d="M16 34h68v9H16z" fill="#e8413a"/><circle cx="50" cy="38" r="4" fill="#fff"/><circle cx="29" cy="38" r="3" fill="#7de0d3"/><circle cx="71" cy="38" r="3" fill="#7de0d3"/>${olhos(36, 64, 59, 7, '#fff', false)}<circle cx="27" cy="71" r="6" fill="#f2766a"/><circle cx="73" cy="71" r="6" fill="#f2766a"/><circle cx="50" cy="67" r="6" fill="#d98a5e"/><path d="M50 74c-8-5-16-2-22 5 8 4 16 4 22-1 6 5 14 5 22 1-6-7-14-10-22-5z" fill="#4a2616"/><path d="M42 84q8 6 16 0" stroke="#8c2a2a" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    espaco: () => `<path d="M34 26 24 8M66 26 76 8" stroke="#4fae5b" stroke-width="5"/><circle cx="23" cy="8" r="6" fill="#ff6fae"/><circle cx="77" cy="8" r="6" fill="#ff6fae"/><path d="M50 18C18 18 8 44 18 64c8 16 22 30 32 30s24-14 32-30c10-20 0-46-32-46z" fill="#7fdc7a"/><ellipse cx="32" cy="52" rx="13" ry="17" transform="rotate(-24 32 52)" fill="#22122c"/><ellipse cx="68" cy="52" rx="13" ry="17" transform="rotate(24 68 52)" fill="#22122c"/><circle cx="29" cy="45" r="4.500" fill="#fff"/><circle cx="65" cy="45" r="4.500" fill="#fff"/><path d="M42 80q8-6 16 0" stroke="#22122c" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    macaco: () => `<circle cx="14" cy="50" r="13" fill="#7a4526"/><circle cx="86" cy="50" r="13" fill="#7a4526"/><circle cx="14" cy="50" r="6" fill="#f0c49a"/><circle cx="86" cy="50" r="6" fill="#f0c49a"/><circle cx="50" cy="48" r="36" fill="#7a4526"/><path d="M50 34c-9-12-29-4-26 14 2 9 8 10 7 17 2 14 36 14 38 0-1-7 5-8 7-17 3-18-17-26-26-14z" fill="#f0c49a"/>${olhos(38, 62, 46, 7, '#fff', false)}<path d="M36 66q14 15 28 0z" fill="#8c2a2a"/><path d="M42 12q8-10 16 0" stroke="#7a4526" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  };
  const BALOES = [['#ff5a3c', '#c93a20'], ['#ffc21a', '#d18f00'], ['#1aa39b', '#0b6f69']];
  L.balao = (i) => `<svg viewBox="0 0 80 130" aria-hidden="true"><path d="M40 94c0 12-9 12-7 22 1 6 6 7 5 13" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path d="m40 84-8 13h16z" fill="${BALOES[i][1]}"/><path d="M40 3c22 0 36 16 36 38S55 89 40 89 4 63 4 41 18 3 40 3z" fill="${BALOES[i][0]}"/><path d="M76 41C76 63 55 89 40 89c-6 0-13-4-19-10 26 2 44-22 41-68 9 7 14 17 14 30z" fill="${BALOES[i][1]}" opacity=".55"/><path d="M16 36c1-10 6-16 13-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/><text x="40" y="58" text-anchor="middle" font-family="Bagel Fat One, sans-serif" font-size="34" fill="#fff">?</text></svg>`;
  L.rival = (id) => `<svg class="rival" viewBox="0 0 100 100" aria-hidden="true">${RIVAL[id]()}</svg>`;

  // ---------- Cenários ----------
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const nuvem = (x, y, s, c, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-24 0-28-30-4-33C0-60 40-62 48-40c22-10 44 6 36 24 18 2 16 16 2 16z" fill="${c}" opacity="${o}"/>`;
  const folhaPalma = (a, c, t = 1) => `<path transform="rotate(${a}) scale(${t})" d="M0 0C24-30 76-38 116-6 84-14 60-8 44-2 60 0 70 6 78 14 48 4 22 6 0 0z" fill="${c}"/>`;
  const coqueiro = (x, y, s, tronco, claro, escuro, vira = 1) => `<g transform="translate(${x} ${y}) scale(${s * vira} ${s})"><path d="M-10 0C-4-90 10-190 52-290l16 5C38-190 24-90 18 0z" fill="${tronco}"/><path d="M4-60l16 3M10-110l16 4M20-160l15 5M32-210l14 6" stroke="#0003" stroke-width="6"/><g transform="translate(60 -290)">${[200, 160, 235, 20, 60, -25].map((a, i) => folhaPalma(a, i < 3 ? escuro : claro, 1.15)).join('')}<circle r="13" cx="-6" cy="12" fill="#7a3b1e"/><circle r="13" cx="14" cy="14" fill="#5f2c17"/></g></g>`;
  const ceuEstrelado = (n, sem, h = 520, c = '#fff') => { const r = L.sorteador(sem); return rep(n, () => `<circle cx="${(r() * 1200).toFixed()}" cy="${(r() * h).toFixed()}" r="${(0.8 + r() * 2.2).toFixed(1)}" fill="${c}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`); };
  const varal = (x1, y1, x2, y2, queda, n, cores) => {
    const pt = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + queda * 4 * t * (1 - t)];
    return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + queda * 2} ${x2} ${y2}" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/>` +
      rep(n, (i) => { const [x, y] = pt((i + 0.5) / n); return `<path d="M${(x - 15).toFixed()} ${y.toFixed()}h30v42l-15-13-15 13z" fill="${cores[i % cores.length]}"/>`; });
  };
  const mandacaru = (x, y, s, c, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0v-190a20 20 0 0 1 40 0V0zM-20-60h-34c-16 0-26-10-26-26v-50a15 15 0 0 1 30 0v42h30zM20-90h34c16 0 26-10 26-26v-60a15 15 0 0 0-30 0v52H20z" fill="${c}"/><path d="M4 0v-196M58-110v-60M-66-90v-40" stroke="${c2}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-212" r="9" fill="#ff4f6b"/><circle cx="65" cy="-192" r="7" fill="#ff4f6b"/></g>`;
  const casario = (x, y, w, h, parede, cor) => `<g transform="translate(${x} ${y})"><path d="M0 0V${-h}h${w}V0z" fill="${parede}"/><path d="M${w * 0.7} 0V${-h}h${w * 0.3}V0z" fill="#32123a" opacity=".1"/><path d="M-10 ${-h}h${w + 20}l-16-34H6z" fill="#c9502e"/><path d="M-10 ${-h}h${w + 20}v9h${-w - 20}z" fill="#8f3320"/><path d="M0-10h${w}V0H0z" fill="${cor}"/>${rep(2, (i) => { const jx = w * (0.14 + i * 0.44), jw = w * 0.27; return `<path d="M${jx} ${-h + 72}v-32a${jw / 2} ${jw / 2.6} 0 0 1 ${jw} 0v32z" fill="${cor}"/><path d="M${jx + 6} ${-h + 66}v-26a${jw / 2 - 6} ${jw / 2.6 - 4} 0 0 1 ${jw - 12} 0v26z" fill="#ffe9a8"/><path d="M${jx + jw / 2} ${-h + 28}v40" stroke="${cor}" stroke-width="4"/>`; })}<path d="M${w * 0.14} 0v${-h * 0.34}h${w * 0.27}V0z" fill="${cor}"/><path d="M${w * 0.58} ${-h * 0.14}v${-h * 0.22}h${w * 0.27}v${h * 0.22}z" fill="${cor}"/></g>`;
  const vitoria = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${s * 0.32})"><path d="M0 0 60-14A62 62 0 1 1 60 14z" fill="#2f9e5d"/><path d="M0 0 50-10A50 50 0 1 1 50 10z" fill="#4fbf6b" transform="scale(.8)"/></g>`;
  const mata = (y, amp, c, sem, n = 14) => { const r = L.sorteador(sem); let d = `M-20 820V${y}`; for (let i = 0; i <= n; i++) { const x = -20 + (i * 1240) / n, x2 = x + 1240 / n; d += `Q${(x + 620 / n).toFixed()} ${(y - amp - r() * amp).toFixed()} ${x2.toFixed()} ${(y + (r() - 0.5) * amp * 0.5).toFixed()}`; } return `<path d="${d}V820z" fill="${c}"/>`; };
  const folhona = (x, y, s, a, c, n) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-70-60-80-170 0-250 80-170 70-60 0 0z" fill="${c}"/><path d="M0 0V-230M0-50l-42-40M0-50l42-40M0-100l-48-44M0-100l48-44M0-150l-36-36M0-150l36-36" stroke="${n}" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;

  const CENAS = {
    praia: () => ({
      ceu: ['#ff6f59', '#ffc860'],
      arte: `<circle cx="600" cy="430" r="150" fill="#ffe08a" opacity=".45"/><circle cx="600" cy="430" r="104" fill="#fff3bf"/>
${nuvem(200, 190, 1.5, '#fff', 0.55)}${nuvem(870, 130, 1.8, '#fff', 0.5)}${nuvem(500, 230, 1, '#fff', 0.4)}
<path d="M-20 560C90 480 170 500 260 520c40-110 80-190 120-196 44-6 66 110 96 200 60-30 150-10 230 60V620H-20z" fill="#d2497a"/><path d="M380 324c44-6 66 110 96 200l10 80H400c10-90 10-190-20-280z" fill="#a83470"/>
<path d="M620 560c60-30 100-90 160-100 70-12 100 60 160 60 90 0 150-70 280-60v160H620z" fill="#a83470"/><path d="M850 620c50-70 130-150 210-160 60-8 110 0 160 2v158z" fill="#7d2566"/>
<path d="M-20 560h1240v260H-20z" fill="#1aa3a3"/><path d="M-20 600h1240v220H-20z" fill="#128a96"/><path d="M520 566h160M500 584h200M540 604h130M480 626h240M556 646h110" stroke="#ffe9a0" stroke-width="7" stroke-linecap="round" opacity=".8"/>
<g transform="translate(320 596)"><path d="M-60 0h130l-18 24h-90z" fill="#fff"/><path d="M0-4V-110L70-14zM-8-4v-84l-48 74z" fill="#fff6e0"/><path d="M0-4V-110L70-14z" fill="#ffc21a"/></g>
<path d="M-20 690c200-50 420-30 620-6s420 20 620-20v160H-20z" fill="#e8fbf4" opacity=".85"/><path d="M-20 706c200-46 420-28 620-4s420 20 620-20v160H-20z" fill="#ffdc96"/><path d="M-20 760c240-30 480 10 700 0s360-20 540-20v90H-20z" fill="#f7bf6a"/>
${coqueiro(96, 790, 1.35, '#8f4a2a', '#2aa85a', '#127a4c')}${coqueiro(1130, 800, 1.55, '#8f4a2a', '#2aa85a', '#127a4c', -1)}
<g transform="translate(640 792) scale(.86)"><path d="M0 0V-120" stroke="#fff" stroke-width="7"/><path d="M-86-104a88 74 0 0 1 172 0z" fill="#fff"/><path d="M-86-104a88 74 0 0 1 40-62 150 150 0 0 0-4 62zM50-104a150 150 0 0 0-4-62 88 74 0 0 1 40 62zM-20-104c0-30 6-56 20-74 14 18 20 44 20 74z" fill="#ff4a3c"/></g>`,
    }),
    floresta: () => ({
      ceu: ['#5cc07a', '#e4f29a'],
      arte: `<circle cx="640" cy="250" r="120" fill="#fbffd0" opacity=".8"/>${rep(5, (i) => `<path d="M640 250 ${380 + i * 120} 820h70z" fill="#fff" opacity=".12"/>`)}
${mata(400, 60, '#7ecb74', 'm1')}${mata(480, 70, '#4db36a', 'm2', 11)}
<path d="M560 480c60 60-30 130 40 200s180 60 160 150H480c-20-80 60-90 40-170s-30-120 40-180z" fill="#8fe0d8"/><path d="M590 560c20 50-20 80 30 130s110 60 110 130" stroke="#fff" stroke-width="6" opacity=".6" fill="none"/>
${mata(590, 60, '#279a5b', 'm3', 9)}
<path d="M150 820c10-200 0-460-40-820h90c0 300 10 560 60 820z" fill="#5b3524"/><path d="M200 0c0 300 10 560 60 820h-36C180 560 170 300 166 0z" fill="#432318"/><path d="M1010 820c40-240 40-520 30-820h100c-10 320 0 600 40 820z" fill="#5b3524"/><path d="M1100 0c-8 320 0 600 34 820h46c-40-220-50-500-40-820z" fill="#432318"/>
<path d="M190 60c80 120 180 150 290 110M1060 90c-90 110-200 120-300 60" stroke="#1d7a48" stroke-width="10" fill="none"/>
<path d="M-20-10h460c-40 90-120 60-160 110-60-40-90 40-150 20-40 60-110 20-150 60zM1220-10H760c30 80 110 60 150 110 60-40 100 40 150 10 50 60 110 10 160 50z" fill="#126b43"/>
${mata(720, 40, '#0f6a45', 'm4', 12)}
${folhona(60, 850, 1.25, 18, '#1a8a52', '#0d5c39')}${folhona(230, 860, 0.95, -20, '#38b060', '#1a7a48')}${folhona(1160, 850, 1.3, -20, '#1a8a52', '#0d5c39')}${folhona(980, 860, 0.9, 16, '#38b060', '#1a7a48')}${folhona(620, 880, 0.6, -8, '#2a9c58', '#126b43')}
<g fill="#ff5a7a"><circle cx="330" cy="742" r="13"/><circle cx="352" cy="756" r="13"/><circle cx="334" cy="768" r="13"/><circle cx="342" cy="754" r="7" fill="#ffe07a"/></g><g fill="#ff9d2e"><circle cx="860" cy="752" r="13"/><circle cx="882" cy="766" r="13"/><circle cx="862" cy="778" r="13"/><circle cx="871" cy="765" r="7" fill="#fff"/></g>`,
    }),
    sertao: () => ({
      ceu: ['#ff8a3a', '#ffe38f'],
      arte: `<circle cx="640" cy="330" r="190" fill="#ffd35c" opacity=".5"/><circle cx="640" cy="330" r="140" fill="#ff5436"/>
<path d="M-20 560l90-120h220l60 90h110l50 60h720v240H-20z" fill="#e0702e"/><path d="M290 440l60 90h110l50 60H240c40-40 60-90 50-150z" fill="#bd5226"/><path d="M700 590l80-130h180l30-40h130l100 170v230H700z" fill="#cf5f2a"/><path d="M1120 420l100 170v60H960c80-40 150-120 160-230z" fill="#a84524"/>
<path d="M-20 600c240-30 480 0 660-8s380-20 580 8v220H-20z" fill="#e9993f"/><path d="M-20 660c260-26 500 16 740 0s340-10 500 6v160H-20z" fill="#c9672c"/>
<g transform="translate(700 640)"><path d="M-70 0v-74h150V0z" fill="#fff4dc"/><path d="M30 0v-74h50V0z" fill="#e8c79a"/><path d="M-86-70 5-122 96-70z" fill="#b83f25"/><path d="M-20 0v-46h34V0z" fill="#1c7fc4"/><path d="M36-28v-24h26v24z" fill="#1c7fc4"/></g>
<path d="M-20 740c260-40 560 10 800-10s300-10 440 0v100H-20z" fill="#94381f"/>
${mandacaru(180, 760, 1.35, '#2f8a55', '#1f6a40')}${mandacaru(1040, 775, 1.6, '#2f8a55', '#1f6a40')}${mandacaru(450, 690, 0.55, '#3f9a5f', '#2a7a4a')}${mandacaru(880, 680, 0.45, '#3f9a5f', '#2a7a4a')}
<g fill="none" stroke="#7a2a18" stroke-width="6" stroke-linecap="round"><path d="M330 210q14-16 28 0q14-16 28 0M420 160q11-13 22 0q11-13 22 0"/></g>
<g fill="#6d2413"><ellipse cx="560" cy="790" rx="60" ry="12"/><ellipse cx="780" cy="776" rx="40" ry="8"/></g>`,
    }),
    ladeira: () => ({
      ceu: ['#2f86e6', '#a6e3ff'],
      arte: `${nuvem(160, 170, 1.7, '#fff', 0.95)}${nuvem(760, 120, 1.4, '#fff', 0.95)}${nuvem(1000, 240, 1.1, '#fff', 0.85)}
<path d="M-20 520C120 380 260 360 420 460c120-120 300-150 460-20 100-60 240-40 360 60v320H-20z" fill="#3f9f6a"/><path d="M-20 600c200-110 380-70 560-20 200-80 460-60 680 20v220H-20z" fill="#2a8357"/>
<g transform="translate(600 500)"><path d="M-90 0v-150h180V0z" fill="#fffaf0"/><path d="M30 0v-150h60V0z" fill="#e6d9c4"/><path d="M-90-150C-60-150-50-210 0-224c50 14 60 74 90 74z" fill="#fffaf0"/><path d="M-94-150h188v10H-94z" fill="#ffb52e"/><path d="M-138 0v-210h48V0zM90 0v-210h48V0z" fill="#fffaf0"/><path d="M118 0v-210h20V0z" fill="#e6d9c4"/><path d="M-142-210h56l-10-34a18 18 0 0 0-36 0zM86-210h56l-10-34a18 18 0 0 0-36 0z" fill="#c9502e"/><path d="M-142-214h56v10h-56zM86-214h56v10H86z" fill="#ffb52e"/><path d="M-126-176v-12a12 12 0 0 1 24 0v12zM102-176v-12a12 12 0 0 1 24 0v12z" fill="#32123a"/><path d="M-26 0v-62a26 26 0 0 1 52 0V0z" fill="#1f63b8"/><circle cy="-176" r="14" fill="#1f63b8"/><path d="M0-224v-34M-11-246h22" stroke="#ffb52e" stroke-width="6"/><path d="M-66-60v-34h24v34zM42-60v-34h24v34z" fill="#1f63b8"/></g>
<path d="M440 820c40-150 90-240 130-330h70c40 110 100 210 150 330z" fill="#d9b98c"/><path d="M516 640h200M490 700h250M466 760h300M544 580h140M560 540h100" stroke="#b08c5e" stroke-width="6"/>
${casario(-30, 640, 150, 190, '#fffaf0', '#1f63b8')}${casario(130, 660, 150, 170, '#ffe39a', '#d8402f')}${casario(290, 690, 160, 180, '#fffaf0', '#1f8a55')}${casario(780, 690, 160, 185, '#ffd0c2', '#8a2f6c')}${casario(945, 662, 150, 170, '#fffaf0', '#ff8a1c')}${casario(1100, 640, 150, 200, '#cfeee0', '#1f63b8')}
<path d="M-20 820v-184c160 10 330 40 480 60-10 40-20 80-34 124zM1220 820V636c-160 14-300 38-444 56 16 46 30 88 42 128z" fill="#c4a072"/><path d="M-20 820v-150c160 10 310 36 454 56-6 32-12 62-20 94zM1220 820V670c-150 12-290 34-424 52l28 98z" fill="#a27d50"/>
<g transform="translate(470 740)"><path d="M0 60V-150" stroke="#32123a" stroke-width="9"/><path d="M-20-150h40l-7-44h-26z" fill="#ffe08a"/><path d="M-24-150h48M-17-196h34l-17-16z" fill="#32123a" stroke="#32123a" stroke-width="6" stroke-linejoin="round"/></g>`,
    }),
    arraial: () => ({
      ceu: ['#2a1466', '#a4347f'],
      arte: `${ceuEstrelado(70, 'arraial', 460, '#ffe9b0')}<circle cx="930" cy="150" r="56" fill="#fff0c0"/><circle cx="908" cy="138" r="50" fill="#4a1d78" opacity=".55"/>
<path d="M-20 600C140 500 300 520 440 570c180-90 420-90 780 10v240H-20z" fill="#5a1d6e"/>
<g transform="translate(250 640)"><path d="M-90 0v-120h180V0z" fill="#ff8a3c"/><path d="M-108-116l24-62H84l24 62z" fill="#d8402f"/>${rep(6, (i) => `<path d="M${-108 + i * 36}-116h36v14a18 14 0 0 1-36 0z" fill="${i % 2 ? '#fff' : '#ffc21a'}"/>`)}<path d="M-90-50H90v50H-90z" fill="#8a2f6c"/></g>
<g transform="translate(970 640)"><path d="M-90 0v-120h180V0z" fill="#33b7a8"/><path d="M-108-116l24-62H84l24 62z" fill="#ffc21a"/>${rep(6, (i) => `<path d="M${-108 + i * 36}-116h36v14a18 14 0 0 1-36 0z" fill="${i % 2 ? '#fff' : '#ff4f8b'}"/>`)}<path d="M-90-50H90v50H-90z" fill="#1f5fa8"/></g>
<path d="M-20 640c260-30 480-20 640-16s400-20 600 10v190H-20z" fill="#7a2a4a"/><path d="M-20 720c260-20 520 6 700 0s360-10 540 0v110H-20z" fill="#4f1a3c"/>
<ellipse cx="600" cy="700" rx="230" ry="44" fill="#ffb52e" opacity=".3"/>
<g transform="translate(600 700)"><path d="M0-170C70-100 74-50 40-6H-44C-82-60-40-90-30-134c14 12 20 24 22 38 8-22 12-46 8-74z" fill="#ff5a2c"/><path d="M4-104C44-60 44-30 26-6h-52c-22-36 4-54 10-78 10 8 14 18 14 26 6-12 8-28 6-46z" fill="#ffb52e"/><path d="M2-50c18 20 18 32 10 44h-24c-10-18 6-26 14-44z" fill="#fff3bf"/><path d="M-90 6 84-22M-84-22 90 6M-70 14H74" stroke="#7a3b1e" stroke-width="18" stroke-linecap="round"/></g>
${varal(-20, 60, 620, 90, 60, 13, ['#ff4f4f', '#ffc21a', '#33c4b8', '#fff', '#ff8a3c'])}${varal(560, 60, 1220, 40, 70, 13, ['#33c4b8', '#fff', '#ff4f8b', '#ffc21a', '#7ad05a'])}${varal(-20, 210, 460, 160, 50, 10, ['#ffc21a', '#ff4f8b', '#fff', '#33c4b8'])}${varal(760, 170, 1220, 230, 50, 10, ['#fff', '#ff8a3c', '#33c4b8', '#ff4f4f'])}
${[[380, 330, '#ff8a3c'], [820, 350, '#ff4f8b'], [600, 250, '#ffc21a']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0-120v72" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><path d="M-26-48h52l18 30-18 46h-52l-18-46z" fill="${c}"/><path d="M4-48h22l18 30-18 46H4z" fill="#32123a" opacity=".18"/><path d="M-14 28v26M0 28v32M14 28v26" stroke="${c}" stroke-width="6"/></g>`).join('')}`,
    }),
    pantanal: () => ({
      ceu: ['#21a7a8', '#ffd9a0'],
      arte: `<circle cx="560" cy="440" r="86" fill="#fff4cf"/>${nuvem(180, 220, 1.5, '#fff', 0.45)}${nuvem(820, 170, 1.7, '#fff', 0.45)}
<path d="M-20 500c140-30 220-10 340-20s180-30 320-14 340-20 600 10v80H-20z" fill="#3c8f72"/><path d="M-20 516c180-14 400 4 620-4s400-4 620 4v40H-20z" fill="#246e5a"/>
<path d="M-20 530h1240v290H-20z" fill="#4fc0b4"/><path d="M-20 530h1240v60H-20z" fill="#ffd9a0" opacity=".45"/><path d="M500 548h120M480 570h160M516 594h100M470 620h180" stroke="#fff4cf" stroke-width="7" stroke-linecap="round" opacity=".85"/>
<path d="M-20 640h1240v180H-20z" fill="#2a9c98" opacity=".6"/>
<g transform="translate(830 600)"><path d="M0 60C-6-40-20-120-60-180M-10-20c30-50 60-60 90-90" stroke="#4a2c22" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M-130-170c0-60 90-80 130-40 60-30 130 0 120 50 20 50-60 60-90 40-40 24-90 14-100-6-40 6-60-14-60-44z" fill="#2f8a55"/><path d="M-60-130c40 24 80 0 90 10 40 10 80 0 90-40 20 50-60 60-90 40-40 24-90 14-90-10z" fill="#1c6a45"/></g>
<g transform="translate(330 700)"><path d="M-6 0v-86M16 0v-80" stroke="#32123a" stroke-width="7"/><path d="M-60-110c20-40 90-50 120-10-20 40-70 54-120 10z" fill="#fff"/><path d="M-60-110c30 20 80 20 120-10-20 40-70 54-120 10z" fill="#d8e6e2"/><path d="M44-128c26-20 26-60 24-96" stroke="#32123a" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M50-142c12-10 16-22 18-36" stroke="#e8413a" stroke-width="18" stroke-linecap="round"/><circle cx="68" cy="-226" r="17" fill="#32123a"/><path d="M78-236l74 22-74 8z" fill="#32123a"/><circle cx="73" cy="-229" r="3.500" fill="#fff"/></g>
${[[150, 700, 0.9], [560, 730, 1.1], [740, 680, 0.7], [930, 740, 1.2], [1080, 690, 0.8], [60, 770, 1.1], [440, 780, 0.8]].map((a) => vitoria(...a)).join('')}
<g transform="translate(690 716)"><path d="M0 0c-16-14-18-30 0-46 18 16 16 32 0 46z" fill="#fff"/><path d="M0 0c-26-4-34-16-32-34 20 2 32 14 32 34zM0 0c26-4 34-16 32-34-20 2-32 14-32 34z" fill="#ff86b0"/></g>
<g transform="translate(1000 646)"><path d="M-120 10C-60-16 20-22 70-14c10-16 32-14 36 0 30 2 60 8 84 20-60 16-240 20-310 4z" fill="#3c6b3a"/><path d="M-60-8l10-10 10 8 10-12 10 10 10-11 12 9" fill="#2c5230"/><circle cx="88" cy="-14" r="5" fill="#ffd84a"/></g>
<g stroke="#1c6a45" stroke-width="8" stroke-linecap="round" fill="none"><path d="M30 820C30 740 40 700 20 640M60 820c4-60 10-120 40-160M1150 820c0-70-10-130 10-190M1184 820c0-60 6-90 20-130"/></g><g fill="#7a3b1e"><rect x="10" y="596" width="20" height="56" rx="10"/><rect x="92" y="616" width="18" height="52" rx="9"/><rect x="1150" y="584" width="20" height="56" rx="10"/></g>`,
    }),
    carnaval: () => {
      const r = L.sorteador('confete'), cores = ['#ffd23c', '#33d0c4', '#fff', '#7a4ae0', '#ff8a3c', '#5ad06a'];
      return {
        ceu: ['#d81b72', '#ff9a4a'],
        arte: `${rep(9, (i) => `<path d="M600 640 ${-500 + i * 260}-100h110z" fill="#fff" opacity=".09"/>`)}
<g transform="translate(0 40)"><path d="M-20 600V360h1240v240z" fill="#fff6ea"/><path d="M-20 360h1240v16H-20z" fill="#e8cdb4"/>${rep(11, (i) => `<path d="M${i * 116 - 20} 470v-28a38 38 0 0 1 76 0v28zM${i * 116 - 20} 620V528a38 38 0 0 1 76 0v92z" fill="#b8166a"/>`)}</g>
<path d="M-20 640h1240v180H-20z" fill="#6a1a6e"/><path d="M-20 700h1240v120H-20z" fill="#4a1258"/>
<path d="M-10 90c120 20 40 110 150 120s60 110 170 110 40 90 130 100" stroke="#ffd23c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M1220 60c-130 30-50 120-160 130s-50 120-160 120-30 80-110 100" stroke="#33d0c4" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M420-20c-10 90 80 70 70 150s70 60 80 130" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".85"/>
${rep(110, () => { const x = r() * 1200, y = r() * 640, a = r() * 360, c = cores[Math.floor(r() * 6)]; return r() < 0.5 ? `<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="${(4 + r() * 5).toFixed()}" fill="${c}"/>` : `<rect transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${a.toFixed()})" width="15" height="8" rx="2" fill="${c}"/>`; })}
${[[210, 770, 1.15, '#ffd23c', '#d8402f'], [1000, 780, 1.25, '#33d0c4', '#7a4ae0']].map(([x, y, s, a, b]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80-110h160l-14 120c-40 16-92 16-132 0z" fill="${a}"/><path d="M20-110h60l-14 120c-20 8-40 12-60 12z" fill="#32123a" opacity=".16"/><path d="M-76-90-40 14 0-90 40 14 76-90" stroke="${b}" stroke-width="7" fill="none"/><ellipse cy="-110" rx="80" ry="20" fill="#fff"/><path d="M-80-110a80 20 0 0 0 160 0v12a80 20 0 0 1-160 0z" fill="${b}"/><path d="M-30-124-90-190M34-124l66-60" stroke="#7a3b1e" stroke-width="8" stroke-linecap="round"/><circle cx="-92" cy="-192" r="11" fill="#fff"/><circle cx="102" cy="-186" r="11" fill="#fff"/></g>`).join('')}
<g transform="translate(610 740)"><path d="M0 0C-50-46-130-40-140 10c-4 34 40 60 80 44 24-10 44-20 60-20s36 10 60 20c40 16 84-10 80-44C130-40 50-46 0 0z" fill="#33d0c4"/><path d="M-96 12c10-22 44-22 58 2-18 16-48 16-58-2zM96 12c-10-22-44-22-58 2 18 16 48 16 58-2z" fill="#4a1258"/><path d="M0-8C-14-60-60-90-90-88c10 40 40 74 90 80zM0-8c14-52 60-82 90-80-10 40-40 74-90 80z" fill="#ff4f8b"/><path d="M0-6C-20-60-14-110 0-130c14 20 20 70 0 124z" fill="#ffd23c"/><circle cy="2" r="10" fill="#fff"/></g>`,
      };
    },
    espaco: () => ({
      ceu: ['#120a3e', '#5a2a9a'],
      arte: `${ceuEstrelado(130, 'espaco', 700)}<g transform="translate(830 230)"><circle r="112" fill="#ff8a5c"/><path d="M-112 0A112 112 0 0 0 80 79C10 84-60 40-80-78-100-58-112-30-112 0z" fill="#c9446a"/><path d="M-100-20c60 20 140 10 208-14M-108 20c70 26 150 18 216-10" stroke="#ffc08a" stroke-width="11" fill="none" stroke-linecap="round" opacity=".65"/><path d="M-104 44C-190 90-206 116-190 128c30 22 200-30 300-94s120-96 100-110c-14-10-56 0-110 24" fill="none" stroke="#ffe08a" stroke-width="15" stroke-linecap="round"/></g>
<g transform="translate(240 190)"><circle r="50" fill="#33d0c4"/><path d="M-50 0A50 50 0 0 0 36 35C0 36-30 10-36-35-46-26-50-14-50 0z" fill="#1a8f98"/><path d="M-16-22c14-8 26 0 40-6M-6 6c14 6 24 0 34 4" stroke="#b8fff0" stroke-width="7" stroke-linecap="round"/></g>
<path d="M330 60l-90 60M1110 420l-110 70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<g transform="translate(560 560) rotate(18)"><path d="M-34 60C-40 110-14 150 0 190c14-40 40-80 34-130z" fill="#ff8a3c"/><path d="M-18 60c-4 30 8 54 18 80 10-26 22-50 18-80z" fill="#fff0a8"/><path d="M-50 20-92 78c0 10 6 12 14 8l40-20zM50 20l42 58c0 10-6 12-14 8L38 66z" fill="#e8413a"/><path d="M0-170c60 50 70 150 44 236h-88C-70-20-60-120 0-170z" fill="#fffaf0"/><path d="M0-170c60 50 70 150 44 236H14C36-20 34-110 0-170z" fill="#d9cfe6"/><path d="M0-170c22 18 38 44 47 74h-94c9-30 25-56 47-74z" fill="#e8413a"/><circle cy="-44" r="25" fill="#32123a"/><circle cy="-44" r="18" fill="#6fd8ff"/><path d="M-10-52c4-6 8-8 14-8" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></g>
<path d="M-20 700c180-60 380-70 620-60s460 0 620 60v120H-20z" fill="#8f7ac4"/><path d="M-20 750c240-40 480-30 700-26s360 0 540 30v70H-20z" fill="#6a55a4"/><g fill="#55428c"><ellipse cx="220" cy="712" rx="70" ry="16"/><ellipse cx="880" cy="704" rx="90" ry="18"/><ellipse cx="1080" cy="762" rx="60" ry="14"/><ellipse cx="470" cy="776" rx="80" ry="15"/></g><g fill="#a896d8"><path d="M150 712a70 16 0 0 0 140 0 70 10 0 0 1-140 0zM790 704a90 18 0 0 0 180 0 90 11 0 0 1-180 0z"/></g>`,
    }),
  };
  L.cena = (id) => {
    const u = 'c' + ++conta, c = CENAS[id]();
    return `<svg class="cena" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${u}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="800"><stop offset="0" stop-color="${c.ceu[0]}"/><stop offset=".72" stop-color="${c.ceu[1]}"/></linearGradient></defs><path d="M0-1200h1200V800H0z" fill="url(#${u})"/><path d="M0-1200h1200V0H0z" fill="${c.ceu[0]}"/>${c.arte}</svg>`;
  };
  L.corDoCeu = (id) => CENAS[id]().ceu[0];

  // ---------- Medalhas ----------
  const METAL = { bronze: ['#e39a5e', '#a85a2c', '#ffd2a8'], prata: ['#d5dbe8', '#8b94ab', '#ffffff'], ouro: ['#ffd04a', '#d08a10', '#fff3bf'], vazia: ['#e6dccb', '#c9baa4', '#f4ecdf'] };
  L.medalhaSvg = (desenho, grau) => {
    const [a, b, c] = METAL[grau || 'vazia'], fita = { bronze: ['#1aa39b', '#0d7a75'], prata: ['#ff5a3c', '#c93a20'], ouro: ['#8a2f8f', '#5e1c66'] }[grau] || ['#d9ccb8', '#c4b49c'];
    const traco = TRACO[desenho] || CHEIO[desenho], cheio = !!CHEIO[desenho];
    return `<svg class="medalha" viewBox="0 0 120 140" aria-hidden="true"><path d="M30 4h26l14 44H44z" fill="${fita[0]}"/><path d="M90 4H64L50 48h26z" fill="${fita[1]}"/><circle cx="60" cy="88" r="48" fill="${b}"/><circle cx="60" cy="85" r="48" fill="${a}"/><path d="M60 37a48 48 0 0 1 34 82L26 51a48 48 0 0 1 34-14z" fill="${c}" opacity=".45"/><circle cx="60" cy="85" r="36" fill="${b}" opacity=".35"/><circle cx="60" cy="86" r="35" fill="${a}"/><g transform="translate(34 60) scale(2.170)" ${cheio ? 'fill="#4a2418"' : 'fill="none" stroke="#4a2418" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"'} opacity="${grau ? 1 : 0.35}">${traco}</g></svg>`;
  };
})();
