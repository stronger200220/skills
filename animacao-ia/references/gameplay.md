# Editar gameplay e gravações

Objetivo: retenção. O espectador precisa entender a promessa nos primeiros segundos e ter um motivo novo para ficar ao longo do vídeo.

## Fluxo

1. **Pergunte só o que falta:** onde está a gravação, se há webcam ou microfone separados, se é vídeo longo (horizontal) ou Short, e qual é o desafio ou a história.
2. **Projeto:** pasta com `roteiro.json` contendo `fontes` e `"cenas": []`. Os originais são só lidos, nunca alterados nem copiados.
3. **Analisar:** `node SKILL/scripts/render.mjs <projeto> --analisar jogo` mostra duração, faixas de áudio, silêncios, trechos com som e momentos mais altos, e gera `saida/analise.png`. Aproxime com `--de 60 --ate 90 --folha 25`. Use `--faixa 1` quando o microfone estiver em outra faixa: o silêncio que importa é o da voz.
4. **Sincronizar** webcam ou microfone gravados à parte: `--sincronizar jogo:1,cam:0` (fonte:faixa) devolve o `atraso`. As duas gravações precisam ter um som em comum. Se avisar resultado fraco, confira a olho.
5. **Montar** as cenas, conferir com `--folha 18` e `--quadros`, e renderizar.

Você vê os quadros e mede o volume, mas não ouve nem transcreve a fala. Não adivinhe o que foi dito: peça ao usuário os pontos importantes ou uma transcrição com tempos.

## O que faz a edição funcionar

- **Introdução planejada, palavra por palavra:** o que vai acontecer, qual é o desafio e como será feito, em 15 a 30 s. Cada frase mostra a imagem do que diz. É a parte com mais edição. Nada de "fala galera" longo nem vinheta com o nome do canal.
- **Formato com promessa:** desafio ("sem matar ninguém", "100 dias") rende mais que "jogando X". Se faltar, sugira um.
- **Corte o tédio, não a personalidade:** tire silêncios e tarefas repetitivas, ou mostre começo e fim e acelere o meio (`velocidade` 2 a 8). Preserve reações, conversa e pausas de tensão. Em jogo imersivo, corte pouco.
- **Reengajamento:** a cada 20 a 40 s, algo muda: zoom no que importa, palavra carimbada, troca de música, outro ângulo, capítulo.
- **Som faz metade do trabalho:** efeito em cada carimbo e transição; música combina com o clima e fica cerca de 10 dB abaixo da voz. Música só na introdução costuma funcionar em jogo imersivo (`"musica": false` nas outras cenas).
- **Moderação:** transição só ao mudar de assunto ou lugar, corte seco no resto. Meme raro. Efeito que não reforça a ação sai.
- **Inscreva-se** depois de um momento bom, nunca antes de entregar valor.
- **Direitos:** só música e imagens que o usuário possa usar. As trilhas e efeitos embutidos são gerados aqui.

## Formato

```json
{
  "formato": "horizontal", "musica": "misterio", "volumeJogo": 0.7,
  "fontes": { "jogo": "C:/Videos/partida.mp4", "cam": "C:/Videos/webcam.mp4" },
  "facecam": { "fonte": "cam", "atraso": 1.37, "canto": "sd", "larg": 0.22, "recorte": [0.25, 0, 0.5, 1] },
  "microfone": { "fonte": "cam", "atraso": 1.37 },
  "cenas": [
    { "id": "intro", "fala": "Narração opcional por cima.", "video": { "fonte": "jogo", "de": 80, "ate": 86 } },
    { "id": "susto", "musica": false, "transicao": "flash",
      "video": { "fonte": "jogo", "de": 6.2, "ate": 9.9, "zoom": [[0.6, 1], [0.9, 1.6]], "foco": [0.62, 0.6], "tremor": 1.0 },
      "textos": [{ "txt": "QUASE!", "em": 1.0, "dura": 1.4 }] },
    { "id": "fim", "video": { "fonte": "jogo", "de": 120, "ate": 126 }, "cta": { "em": 1 } }
  ]
}
```

Cada cena é um corte. Sem `fala`, dura (ate - de) / velocidade; com `fala`, dura a narração. Os tempos de `textos`, `zoom` etc. contam a partir do início da cena, já no vídeo final.

**video:** `fonte, de, ate, velocidade, volume, faixa`. Valor fixo ou quadros-chave `[[segundo, valor], ...]`: `zoom` (1 = normal), `foco` ([x, y] de 0 a 1), `desfoque` (px). `tremor`: segundo ou lista. `encaixe`: cobrir; `fundo` (vídeo no meio e desfocado atrás; `altura`, `y`); `dividido` (webcam em cima, jogo embaixo).

**textos:** `txt, em, dura, x, y, tam, cor, gira, estilo`: carimbo (impacto), titulo, etiqueta, rodape, capitulo (divide partes). `"som": false` silencia.
**imagens:** `arquivo` (no projeto), `em, dura, x, y, larg` (fração da tela). Combine com `desfoque` para destacar.
**cta:** `em, texto, depois, dura, x, y`: botão animado com cursor.
**facecam:** `canto` (sd, se, id, ie: superior/inferior + direita/esquerda), `larg, proporcao, recorte` [x, y, larg, alt], `forma: "circulo"`, `cor, borda, divisao`. Por cena: `"facecam": false` ou `cantoFacecam`. Não cubra mapa, vida nem placar.
**microfone:** `fonte, faixa, atraso, volume`; recebe filtro de grave, presença e compressão (`"tratar": false` desliga). Se a voz já está na mesma faixa do jogo, não use. Não há redução de ruído pesada.

`cenas.js` é opcional: uma função com o `id` da cena desenha por cima da gravação, com todas as peças de `pecas.md` (personagem reagindo, setas, barra).

## Short a partir de vídeo longo

Um único momento, 15 a 45 s, começando já na ação. Com webcam, `dividido`; sem ela, `fundo` se o painel do jogo importa, ou `cobrir` com `foco` seguindo a ação.

## Limites

- Lê MP4/MOV com H.264, HEVC ou AV1. MKV ou arquivo interrompido: no OBS, Arquivo > Converter gravações (Remux).
- Em aparelho com GPU, 1 minuto pronto leva em torno de 1 minuto ou menos em Full HD; 4K demora mais. Corte e confira com `--folha` antes de renderizar tudo.
