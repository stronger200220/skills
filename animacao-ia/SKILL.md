---
name: animacao-ia
description: Cria vídeos animados e edita gravações reais de gameplay. Animação: vídeos curtos e narrados (Shorts, Reels, TikTok ou horizontal) do zero, em 2D estilo desenho ou 3D estilo bonequinhos/maquete, animando por código em vez de usar IA geradora de vídeo. Entrega MP4 com roteiro, voz em português, legendas sincronizadas, música, efeitos, capa e texto de postagem, sem instalar nada além do Chrome ou Edge. Use sempre que o usuário pedir para fazer um vídeo animado, animação, desenho animado, vídeo explicativo, vídeo 3D de bonequinhos, short, reel ou vídeo de curiosidade, ou quiser transformar um tema, roteiro ou áudio em animação, mesmo que não cite "skill" nem "código". Use também para editar gameplay ou gravação de tela (cortes, silêncios, zoom, facecam sincronizada, textos, efeitos sonoros, transições, inscreva-se, versão para Shorts), mesmo que o usuário só diga "edita esse vídeo". Não gera cenas realistas.
---

# Animação por código

Você escreve o roteiro e desenha cada cena em JavaScript; o motor cuida de voz, sincronia, legendas, som, transições e MP4. Como tudo é código, o vídeo é barato, editável e repetível: mudar uma palavra ou cor não exige refazer o resto.

`SKILL` abaixo é a pasta deste arquivo. Requisitos: Node 18+ e Chrome ou Edge. A voz automática usa as vozes do Windows; em outro sistema, use áudio do usuário.

**O vídeo tem história com personagens conversando, mascote ou personagem fixo?** Use junto a skill `desenho-viral`: ela cuida do roteiro, das vozes por personagem e da atuação, e usa este motor para renderizar.

**Vai editar uma gravação (gameplay, tela, webcam)?** Siga `references/gameplay.md`; o fluxo abaixo é para animação do zero. Os dois se misturam no mesmo projeto.

## Fluxo

1. **Ideia.** Se o usuário só deu um nicho, proponha até 10 ideias numeradas (título, gancho, final surpresa) e deixe escolher. Se deu o tema, siga direto. Padrões: vertical, 25 a 45 s, 2D para conceitos e 3D para processos físicos (obras, máquinas, "como funciona").
2. **Roteiro.** Crie a pasta do projeto copiando `SKILL/exemplos/2d` ou `SKILL/exemplos/3d` e reescreva `roteiro.json`. Confira os fatos: um vídeo explicativo errado é pior que nenhum. Se o usuário pediu para aprovar antes, mostre as falas e pare aqui.
3. **Voz.** `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL/scripts/voz.ps1 <projeto>` (`-Listar` mostra as vozes). Alternativas em "Voz".
4. **Tempos.** `node SKILL/scripts/render.mjs <projeto> --tempos` mostra quando cada palavra é dita e a duração total. Ajuste o texto antes de animar.
5. **Cenas.** Escreva `cenas.js`. Leia `references/pecas.md` antes: lista todas as peças 2D e 3D. Os exemplos mostram o nível de acabamento esperado.
6. **Conferir.** `node SKILL/scripts/render.mjs <projeto> --folha 18` gera `saida/folha.png`. Abra a imagem e passe pela lista abaixo. Para um instante exato, `--quadros 3.2,7.5`. Corrija e repita; é aqui que a qualidade aparece, e leva segundos.
7. **Vídeo.** `node SKILL/scripts/render.mjs <projeto>` gera `saida/video.mp4` e `saida/capa.png`.
8. **Entrega.** Mostre o vídeo e a capa, com título, descrição curta e 3 a 5 hashtags. Não publique nada pelo usuário.

## Roteiro que prende

- **Gancho na primeira frase:** pergunta ou contradição, sem "olá, pessoal". Quem assiste decide ficar em cerca de 2 segundos.
- Uma ideia por cena, 4 a 7 cenas, frases curtas e faladas. Cerca de 15 caracteres por segundo: 30 s são umas 450 letras.
- Guarde uma virada para perto do fim e feche com uma pergunta fácil de responder nos comentários.
- Use referências para entender ritmo e formato. Não copie roteiro, personagem nem marca de outro canal: além de errado, conteúdo copiado ou repetitivo pode perder a monetização. Crie um personagem fixo para o canal.

## roteiro.json

```json
{
  "titulo": "...", "formato": "vertical", "voz": "Daniel", "velocidade": 1.15,
  "musica": "alegre", "transicao": "deslizar",
  "cenas": [
    { "id": "gancho", "fala": "Texto falado e legendado.", "transicao": "circulo",
      "sons": [{ "som": "pop", "em": "falado" }, { "som": "ding", "em": 1.5 }] }
  ]
}
```

- `formato`: vertical, horizontal, quadrado. `transicao`: deslizar, circulo, fusao, flash, zoom, corte.
- `musica`: alegre, calmo, misterio, nenhuma, ou um arquivo mp3/wav do projeto. `som`: pop, whoosh, ding, clique, impacto, erro, subida, agua, camera, capitulo. São sintetizados aqui, sem direitos de terceiros.
- `em` aceita segundo ou palavra da fala; `n` escolhe a repetição (`"em":"azul","n":2`).
- Opcionais: `pausa`, `volumeMusica`, `volumeEfeitos`, `progresso: false`, `legenda: {y, tam, destaque, ativa}` (geral ou por cena), `minimo` (duração mínima da cena), `pronuncia` (texto só para a voz, quando ela lê algo errado).

## cenas.js

Exporte `cenas` com uma função por `id`, `capa(c)` e, em 3D, `preparar(F)`. Cada função redesenha o quadro inteiro a partir de `c`:

- `c.t` segundos na cena, `c.dur`, `c.p` (0 a 1), `c.T` tempo global, `c.voz` volume da fala (boca), `c.ctx`, `c.W`, `c.H`.
- `c.quando('palavra', n)` devolve o segundo em que a palavra é dita. `c.vai(palavraOuSegundo, duracao, curva)` vai de 0 a 1 a partir dali (curvas: linear, entra, sai, dois, mola, quica).

**Amarre cada aparição a uma palavra**, não a segundos fixos: a sincronia entre fala e imagem é o que faz o vídeo parecer profissional, e ela sobrevive se a voz mudar. Uma palavra que não está na fala gera erro de propósito.

O quadro precisa depender só de `c`. Não use `Math.random()`, `Date` nem variáveis acumuladas, porque os quadros podem ser desenhados fora de ordem; para variação use `acaso(semente)`.

**Mostre o processo acontecendo.** Se a fala diz que o caminhão despeja, a caçamba inclina e a carga desce. Objetos parados com texto por cima são o defeito mais comum desse formato. Algo novo deve surgir a cada 2 segundos, mais ou menos.

## Conferência da folha

- Nada importante cortado nas bordas; em 3D use `enquadra` com a largura da cena.
- Título em y 200 a 500, ação no meio, legenda em 76% da altura. Rosto, mãos e rótulos fora da faixa da legenda, e pouco conteúdo abaixo de 85%, onde o app põe botões.
- Texto legível em miniatura e sem sobreposição com outro texto.
- Cada quadro mostra o que a fala diz naquele momento, e cenas vizinhas têm composição ou cor diferente.
- A capa funciona sozinha: rosto expressivo e até 5 palavras.

## Voz

- **Windows (grátis, offline):** Daniel e Maria; o tempo das palavras é exato. Soam sintéticas.
- **Mais natural:** o usuário gera no Google AI Studio, ElevenLabs ou grava, e salva `audio/<id>` por cena, ou tudo em `audio/narracao` (wav, mp3, m4a, ogg ou webm), que o motor divide nas pausas. Os tempos das palavras viram estimativa; confira com `--tempos`. Entregue o texto pronto para colar. Não peça chave de API no chat.
- `voz.ps1` nunca sobrescreve áudio do usuário. `narracao` tem prioridade; apague-a para voltar às vozes por cena.

## Problemas

- `SEM AUDIO` em `--tempos`: faltou rodar a voz ou o nome do arquivo não bate com o `id`.
- Navegador não encontrado: defina `NAVEGADOR` com o caminho do executável.
- Peça nova que serve a vários vídeos: crie em um arquivo do projeto e importe com `/projeto/nome.js`. Só mude `motor/` se o usuário quiser melhorar a skill.
