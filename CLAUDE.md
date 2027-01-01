# Letroca

Jogo de formar palavras em português do Brasil, com o papagaio Lero. HTML, CSS e JavaScript puros: sem framework, sem npm e sem etapa de build. As regras do jogo para quem joga estão no `README.md`.

## Fluxo de trabalho

- Trabalhe sempre direto no `main`, sem feature branch nem pull request.
- **Ao terminar uma mudança, sempre faça commit, push e publique**, sem perguntar antes. Só com os testes passando.
- **Depois do push, espere a versão nova entrar no ar e avise que está online, já com o link do jogo**: https://dliedke.github.io/Letroca/. Confira pelo número do `CACHE` no `sw.js` publicado.
- **Push no `main` publica o jogo**: o GitHub Pages serve a raiz do `main` em https://dliedke.github.io/Letroca/. Rode os testes antes.
- Ao publicar mudança em arquivo do jogo, aumente o número de `CACHE` no `sw.js`. Arquivo novo do jogo também entra na lista `ARQUIVOS`, senão falta no modo offline.
- Textos, comentários, nomes no código e mensagens de commit são em português.

## Comandos

- Testes: `node --test testes/*.test.js`
- Rodar: abra `Letroca.slnx` no Visual Studio 2026 e tecle F5, ou `dotnet run`. Sobe em http://localhost:5080. Sem o .NET, `npx serve` ou abrir o `index.html` também serve, mas o login com Google só funciona na porta 5080.

`Letroca.csproj`, `Program.cs` e `Properties/` são só um servidor de arquivos para desenvolver (.NET 11). Nada do jogo depende deles.

## Arquitetura

Scripts clássicos, não módulos. Cada arquivo é uma função imediata que pendura o que exporta em `globalThis.Letroca` (`L` no código). A ordem das tags `<script>` no `index.html` é a ordem de dependência:

`vendor/` → `dados/palavras.js` → `dados/fases.js` → `dados/descricoes.js` → `nucleo` → `conteudo` → `desafios` → `musicas` → `estado` → `som` → `arte` → `interface` → `google` → `telas` → `jogo` → `app`

- `nucleo`, `conteudo`, `desafios`, `musicas` e `estado` não tocam no DOM, porque os testes os carregam no Node. Mantenha assim.
- `app.js` cuida das rotas pelo `#` da URL; `L.telas[rota]` desenha cada tela.
- `jogo.js` tem a partida dos quatro modos: `jornada`, `diario`, `relogio` e `treino`.

| Arquivo | O que guarda |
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

## Cuidados

- **Palavras**: por dentro circulam sem acento e em minúsculas (`L.normalizar`). Para mostrar ou falar, use `L.escrever(n)`.
- **Dicionário** (`dados/palavras.js`): uma linha por tamanho, em ordem alfabética (`alvos` de 3 a 10 letras, `bonus` de 3 a 8) e sem repetição entre `alvos` e `bonus`. `alvos` são exigidas no quadro; `bonus` só dão prêmio. As contagens se ajustam sozinhas. **Conjugação de verbo não entra**: só o infinitivo e as formas que também são substantivo, adjetivo ou outra palavra (`canto`, `casa`, `cansado`).
- **Revezamento das curtas** (`revezar` em `js/desafios.js`): palavra de 3 ou 4 letras cabe em muito quadro, e antes "ira" saía em 21 das 96 fases. Quem acabou de sair em uma fase descansa nas 12 seguintes e ali vale como bônus. Fica sempre pelo menos metade das que cabem, e a fase `gemeas` não reveza. Nos outros modos vale um sorteio fixo pelas letras. Por isso `L.montarTabuleiro` dá todas as palavras que cabem, e o quadro de verdade vem de `L.montarFase` e `L.montarLivre`. Palavra nova deve ser conhecida de qualquer pessoa: mais variedade de 3 e 4 letras foi pedido de quem joga.
- **Variações das fases**: uma por fase em `LETROCA_FASES.desafios`, com os tipos em `L.DESAFIOS` e a montagem em `L.montarFase` (`js/desafios.js`). A fase 12 de cada mundo é sempre `chefao`. Fase `adivinha` precisa de charada em `LETROCA_FASES.charadas`. Os tipos com meta gravam `m: 1` ao pagar: trocar o tipo de uma fase já paga por outro com meta a deixa como cumprida. Nenhuma pode travar o avanço: estrela vem só das palavras do quadro.
- **Tamanho das palavras-chave**: até 10 letras. Elas crescem ao longo de cada mundo, da fase 1 à 12: de uma fase para a outra o tamanho fica igual ou aumenta uma letra, no máximo 4 fases seguidas com o mesmo tamanho, e a do chefão é a maior do mundo. As de 9 e 10 letras só existem no dicionário para isso. Mais que 10 não cabe na faixa da palavra escrita no celular.
- **Peças da mesa**: `L.mesa(d, tab, g)` diz quais letras estão na mesa agora (`*` é o curinga); `curinga`, `visita`, `intrusa` e `faxina` mudam essa conta. O tamanho da letroca é `tab.tamanho`, não `tab.letras.length`. `curinga`, `visita` e `intrusa` põem uma peça a mais, então só em fase com palavra-chave de até 7 letras. Com curinga, palavra do dicionário que não está no quadro dá `'fora'` e não paga, para ninguém juntar bônus sem fim.
- **Mudou o dicionário ou uma fase?** Quem já joga tem palavras salvas do quadro antigo; `abrir()` em `jogo.js` descarta as que saíram. Não mude a ordem das fases nem a quantidade de palavras de 7 letras do sorteio (troca o desafio do dia).
- **Facilidade**: o jogo tem que ser fácil e generoso. Toda palavra dá semente (`L.sementesDaPalavra`), as dicas são baratas (`L.PRECO_DICA`) e a de letras abre mais em quadro grande, pelo mesmo preço (`L.letrasDaDica`). Não crie variação que esconda as letras da mesa: já houve duas, e saíram porque frustravam quem joga.
- **Letras de presente** (`L.presentear`): quadro de 12 palavras ou mais já começa com letras à vista. Saem de sorteio fixo e ficam em `desafio.presentes`, não no progresso salvo. `L.entregues` junta tudo o que a fase dá de graça.
- **Partida salva**: `g.d` guarda as posições abertas de cada palavra. `g.r` são palavras reveladas por uma dica que não existe mais: nada novo entra ali, mas partida antiga ainda pode ter.
- **Descrições da dica Charada** (`dados/descricoes.js`): `palavra|descrição`, até 62 letras e sem a própria palavra. Toda palavra de quadro da Jornada precisa ter a sua (os testes conferem); nos outros modos a dica só sorteia entre as que têm.
- **Progresso salvo** (`localStorage`, chave `letroca:v1`): não quebre o de quem já joga. Campo novo entra em `novo()` e também em `completar()`, que refaz cada campo no tipo certo.
- **Mescla entre aparelhos** (`L.juntar` em `js/estado.js`): fica o melhor de cada lado, e juntar de novo o mesmo progresso não pode mudar nada. Campo novo do progresso entra também aqui, com teste. Semente gasta soma em `gastas` (use `E.gastar`), senão a nuvem devolve o que foi gasto. `ajustes` e `ultima` são de cada aparelho e não vão para a nuvem.
- **Login com Google** (`js/google.js`): OAuth por redirecionamento, sem servidor, com o cliente "Letroca", que é próprio do jogo mas fica no mesmo projeto do Google Cloud que o do neon-dungeon. Só o Client ID vai no código, **nunca o client secret**. Os URIs autorizados no Google Cloud são `https://dliedke.github.io/Letroca` e `http://localhost:5080`, sem barra no fim: mudou o endereço ou a porta, cadastre lá. Durante a partida só envia, nunca troca o progresso nem redireciona. Não revogue o token ao sair, porque a permissão é do projeto inteiro e isso desconecta o neon-dungeon.
- **Segurança**: as telas montam HTML com texto, e o progresso e o nome da conta vêm de fora. Valide em `completar()` e use `L.esc()` em texto livre, como o nome.
- **Sorteios do dia e da semana** usam `L.sorteador(semente)` para saírem iguais para todo mundo. Não troque por `Math.random`.
- **Som**: tudo gerado na hora com Tone.js e Web Audio, sem arquivos de áudio. Prefira sons suaves, inclusive no erro. O celular pode suspender o áudio a qualquer hora: `L.som.acordar()` precisa continuar rodando em todo toque, não só no primeiro.
- **Música**: sete calmas e quatro animadas, em `js/musicas.js` (`L.MUSICAS` e `L.comporCompasso` decidem as notas; `js/som.js` toca). É para relaxar: baixinha e só em dó, ré ou sol, para combinar com os efeitos. As calmas são lentas e sem percussão; as animadas têm só percussão macia e nunca vêm duas seguidas. No "Variar todas", cada quadro novo troca a música (`L.som.novaFase`). A primeira versão, com bandas de samba e baião, foi tirada porque era ruim: não volte àquilo. Mexeu num instrumento ou numa música? Grave no navegador e confira se todas continuam com o mesmo volume.
- **Fala**: enquanto o Lero fala uma palavra, a música baixa e nenhum efeito toca. Por isso `L.falar()` vem antes de qualquer `L.som.tocar()` do mesmo lance.
- **Atalhos de teclado**: letra é sempre para escrever, então atalho só em número, seta ou tecla especial (`TECLAS` em `js/jogo.js`). O que gasta semente ignora `e.repeat`. Nas janelas, `enter: true` faz o Enter apertar o primeiro botão: nunca em janela que apaga algo. As teclas só aparecem nos botões em computador com mouse.
- **Animação**: respeite `L.calmo()` (ajuste "Menos animação" e preferência do sistema).
- `vendor/` são bibliotecas de terceiros: não edite.
