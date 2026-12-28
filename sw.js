// Deixa o Letroca jogável sem internet: busca a versão nova na rede e usa a cópia guardada se não houver.
const CACHE = 'letroca-17';
const ARQUIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'css/letroca.css', 'fontes/bagel-fat-one.woff2', 'fontes/figtree.woff2',
  'vendor/gsap.min.js', 'vendor/confetti.browser.js', 'vendor/Tone.js', 'dados/palavras.js', 'dados/fases.js', 'dados/descricoes.js',
  'js/nucleo.js', 'js/conteudo.js', 'js/desafios.js', 'js/musicas.js', 'js/estado.js', 'js/som.js', 'js/arte.js', 'js/interface.js', 'js/google.js', 'js/telas.js', 'js/jogo.js', 'js/app.js',
  'icones/icone.svg', 'icones/icone-192.png', 'icones/icone-512.png',
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('letroca-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request);
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await cache.match('index.html'))) || Response.error();
    }
  })());
});
