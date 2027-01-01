# Letroca

Um monte de letras embaralhadas, um papagaio tagarela e uma missão: formar **todas** as palavras possíveis. O quadro mostra quantas palavras existem de cada tamanho e quantas ainda faltam.

## [▶ Jogar agora](https://dliedke.github.io/Letroca/)

Funciona no celular e no computador, direto no navegador. Dá para instalar na tela inicial e jogar sem internet.

![Tela inicial do Letroca, com o papagaio Lero numa praia ao pôr do sol](capturas/inicio.jpg)

| No computador | No celular |
| --- | --- |
| ![Partida no mundo Ladeira](capturas/jogo.jpg) | <img src="capturas/celular.jpg" width="230" alt="Partida no mundo Espaço, no celular"> |

## O que tem

- **Jornada**: 96 fases em 8 mundos brasileiros (Praia, Floresta, Sertão, Ladeira, Arraial, Pantanal, Carnaval e Espaço). Cada fase esconde uma palavra do tema, quase todas têm uma variação (são 28, de letra curinga e balões a raspadinha, macaco ladrão, cofre e bingo) e cada mundo termina com um chefão. As palavras vão crescendo ao longo de cada mundo, da primeira fase ao chefão, e chegam a 10 letras.

- **Desafio do dia**: o mesmo quadro para todo mundo, com resultado para copiar e mandar aos amigos.

- **Contra o relógio**: rodadas cada vez maiores, e cada palavra devolve segundos.

- **Treino**: de 5 a 8 letras, sem pressa.

- **Progresso**: XP e níveis, missões do dia e da semana, 19 medalhas (4 secretas), combos e dias seguidos.

- **Lojinha**: troque sementes por peças novas e roupas para o Lero.

- **Música**: sete músicas calmas, algumas com mar ou chuva ao fundo, e quatro mais animadas. Troca a cada fase; em Ajustes dá para escolher uma, deixar variar, mudar o volume ou desligar.

- **Som**: efeitos e música gerados na hora, sem arquivos de áudio. O Lero também repete as palavras em voz alta (dá para desligar em Ajustes).

## Como jogar

Toque nas letras ou digite. No teclado: <kbd>Enter</kbd> envia, <kbd>Espaço</kbd> embaralha, <kbd>Backspace</kbd> apaga, <kbd>Esc</kbd> limpa a palavra (ou pausa, se não houver nenhuma), <kbd>1</kbd> dá letras, <kbd>2</kbd> conta uma charada, <kbd>3</kbd> dá mais 20 segundos no Contra o relógio e <kbd>→</kbd> conclui a fase. Nas janelas de resultado, <kbd>Enter</kbd> segue em frente.

- Valem palavras de 3 letras ou mais. Acento e cedilha não contam: C vale Ç, A vale Ã.

- Verbo só vale no infinitivo: *cantar* vale, *cantou* não. Plural e feminino valem.

- 40% das palavras dão uma estrela e abrem a próxima fase, 70% dão duas, todas dão três.

- Usar todas as letras é uma **letroca** e vale muito mais.

- Palavra válida que não está no quadro vira bônus. São as raras e algumas curtas: elas se revezam, para cada fase pedir palavras diferentes.

- Na fase com **curinga**, a peça ★ vale qualquer letra, e as casas com ★ precisam dela.

- Quadro com muitas palavras já começa com algumas letras à vista.

- Toda palavra achada dá sementes. Travou? Gaste com letras ao acaso (3 sementes, e quanto maior o quadro, mais letras: de 3 a 9) ou com uma **charada** (4), em que o Lero descreve uma palavra que falta.

O progresso fica guardado no navegador. Para jogar em mais de um aparelho, entre com o Google na tela inicial ou no perfil (toque no seu nível): o jogo junta os progressos e fica com o melhor de cada um. Ele é salvo numa pasta escondida do seu Google Drive, e o jogo não vê seus outros arquivos.

## Para mexer no código

HTML, CSS e JavaScript, sem etapa de build. Baixe e abra o `index.html`, ou sirva a pasta com `npx serve`. No Visual Studio 2026, abra `Letroca.slnx` e tecle F5 (precisa do .NET 11; ele só serve a pasta, o jogo não usa .NET).

| Pasta | O que guarda |
| --- | --- |
| `js/nucleo.js` | regras: tabuleiro, pontos, níveis, sorteios |
| `js/conteudo.js` | mundos, missões, medalhas e lojinha |
| `js/desafios.js` | variações das fases e chefões |
| `js/musicas.js` | acordes e melodias das músicas |
| `js/estado.js` | progresso salvo e mescla entre aparelhos |
| `js/google.js` | login com Google e progresso no Google Drive |
| `js/jogo.js`, `js/telas.js`, `js/interface.js` | partida, telas e janelas |
| `js/som.js`, `js/arte.js` | efeitos, música tocando e desenhos |
| `dados/` | dicionário, fases e descrições da dica Charada |

Faltou uma palavra, ou sobrou alguma? Edite `dados/palavras.js`: `alvos` são as exigidas, `bonus` as que só dão prêmio. As contagens se ajustam sozinhas. As fases e suas variações ficam em `dados/fases.js`.

Testes: `node --test testes/*.test.js`

Ao publicar uma mudança, aumente o número em `CACHE` no `sw.js`.

## Créditos

- Ideia do jogo: **Carlyn Kerr**

- Bibliotecas: [GSAP](https://gsap.com) (animações), [Tone.js](https://tonejs.github.io) (sons), [canvas-confetti](https://github.com/catdad/canvas-confetti) (confete)

- Fontes: [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One) e [Figtree](https://fonts.google.com/specimen/Figtree)

- Palavras: seleção feita a partir do [VERO](https://pt-br.libreoffice.org/), corretor ortográfico do LibreOffice (LGPLv3/MPL), do br.ispell do IME-USP (GPL) e das frequências do [wordfreq](https://github.com/rspeer/wordfreq) (CC BY-SA 4.0), com revisão manual. As conjugações foram tiradas com a ajuda do [MorphoBr](https://github.com/LR-POR/MorphoBr) (Apache 2.0) e do dicionário português do [FreeLing](https://github.com/TALP-UPC/FreeLing)

As licenças das bibliotecas e fontes estão em `vendor/LICENCAS.md`.
