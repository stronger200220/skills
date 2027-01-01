---
name: desenho-viral
description: Cria desenhos animados curtos com história, personagem fixo e diálogo entre vários personagens (Shorts, Reels, TikTok de cerca de 30 s), com absurdo no primeiro segundo, virada e final emocionante. Cuida da ideia, do roteiro, do elenco com uma voz por personagem, do quadro a quadro, do teste de clareza e do histórico do canal para não repetir história; a renderização usa a skill animacao-ia. Use sempre que o usuário pedir uma animação ou desenho com história, personagens conversando, mascote ou personagem fixo, curta viral, ideias de histórias para canal sem rosto, "faz outro com o mesmo personagem", ou uma animação para contar algo de uma marca. Use também junto com animacao-ia quando o vídeo tiver personagens com falas. Para explicação narrada por uma voz só ou edição de gameplay, use só animacao-ia.
---

# Desenho viral: história com personagem fixo

O que segura a pessoa não é a animação, é precisar saber como termina. Esta skill cuida da história e da atuação; o motor (legenda, som, MP4) é o da skill `animacao-ia`.

`SKILL` é esta pasta. `MOTOR` é a pasta da skill `animacao-ia`, normalmente `~/.claude/skills/animacao-ia`. Se ela não existir, avise o usuário: sem ela não há como renderizar. Leia `MOTOR/references/pecas.md` antes de desenhar.

## A fórmula

1. **Absurdo no primeiro segundo.** A ação já está acontecendo no quadro 1. Nada de apresentação, título ou cenário vazio.
2. **Algo em jogo nos primeiros segundos.** Mostre o que alguém pode perder. Sem isso ninguém se importa.
3. **Protagonista calmo faz o contrário do esperado.** Todos reagem; ele responde com uma frase curta.
4. **Virada que ninguém previu**, mas plantada antes: o objeto ou detalhe já aparecia ao fundo.
5. **Imagem final que dá vontade de mandar para alguém.**

Os três tipos de história, o teste de clareza e exemplos estão em `references/historia.md`. Leia antes de escrever.

## Fluxo

1. **Canal.** Procure a pasta do canal do usuário (`elenco.js` e `historico.md`). Se existir, leia os dois e mantenha o protagonista idêntico. Se não, crie. Cada vídeo fica em uma subpasta.
2. **Ideia.** Sem história definida, proponha três, uma de cada tipo, em até 30 palavras cada, e deixe escolher. Com a história definida, siga direto.
3. **Roteiro em planos.** 12 a 18 planos em 25 a 35 s. Uma fala por plano, até 8 palavras; 3 a 5 planos sem fala. Cada plano é uma "cena" do motor.
4. **Teste de clareza.** Faça antes de desenhar (ver `references/historia.md`). É a etapa que mais evita retrabalho.
5. **Projeto.** Copie `SKILL/exemplo` para a pasta do vídeo e troque `roteiro.json`, `elenco.js` e `cenas.js`. Mantenha `atuacao.js`. O exemplo é referência de acabamento: não reaproveite a história nem o Tito.
6. **Vozes.** `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL/scripts/vozes.ps1 <projeto>`. Não rode o `voz.ps1` do motor aqui: ele regrava tudo com uma voz só.
7. **Conferir.** `node MOTOR/scripts/render.mjs <projeto> --tempos`, depois `--folha 24`. Abra `saida/folha.png`, passe pela lista abaixo, corrija e repita.
8. **Vídeo.** `node MOTOR/scripts/render.mjs <projeto>` gera `saida/video.mp4` e `saida/capa.png`.
9. **Entrega.** Vídeo, capa, título, descrição e hashtags. Acrescente a história ao `historico.md`. Não publique pelo usuário. Dúvidas de postagem e monetização: `references/canal.md`.

## roteiro.json

Igual ao do motor, mais `elenco` e `quem`:

```json
{ "formato": "vertical", "transicao": "corte", "pausa": 0.14, "legenda": { "y": 0.8, "tam": 82 },
  "elenco": { "heroi": { "voz": "Daniel", "tom": 1.0, "velocidade": 1.15 } },
  "cenas": [
    { "id": "gancho", "quem": "heroi", "fala": "Fala curta.", "sons": [{ "som": "impacto", "em": 0.5 }] },
    { "id": "reacao", "minimo": 1.2 }
  ] }
```

- Plano sem fala: omita `fala` e use `minimo` (1 a 2 s).
- Tons testados com as duas vozes do Windows: criança = Maria 1.55; mulher = Maria 0.95; homem = Daniel 1.0; idoso = Daniel 0.65 com velocidade 0.98. Com mais personagens, afaste os tons pelo menos 0.25.
- Evite reticências no meio da fala: a voz faz uma pausa longa. Duas frases curtas funcionam melhor.
- Vozes mais naturais: o usuário grava ou gera, e salva `audio/<id>.wav` (ou mp3) por plano, apagando o `.json` de mesmo nome. Isso nunca é sobrescrito.
- Troque a música ou o clima de um vídeo para outro.

## Atuação (`atuacao.js`)

- `camera(c, { z: [inicio, fim], foco: [x, y], treme: [segundo, forca] }, () => {...})`: todo plano tem um movimento leve. Aproxime na emoção, trema no impacto.
- `ator(c, FICHA, { x, queixo, esc, fala, humor, pose, olhar })`: posiciona pelo queixo. Passe `fala: true` só para quem está falando naquele plano, senão todos mexem a boca.
- `naCabeca` e o campo `extra` da ficha prendem chapéu, coroa ou laço à cabeça.
- Alterne os planos: fechado (esc 1.7 a 2), médio (1.3 a 1.6), conjunto (1 a 1.25).
- Sentado: desenhe a poltrona atrás e uma manta ou mesa na frente das pernas.
- `humor: 'serio'` parece bravo. Para o protagonista calmo, use `feliz` com poucas expressões.
- A fala sobre alguém vem colada à imagem dessa pessoa. Se outra aparece logo depois, o público confunde quem é quem.

## Lista de conferência

- Sem som, dá para recontar a história só pela folha?
- O primeiro quadro já tem ação? O que está em jogo apareceu até os 12 s, e a virada tem pista antes?
- Queixo acima de y 1440 e legenda fora dos rostos? Objetos não cobrem rostos?
- Protagonista idêntico ao do último vídeo? História, lugar, coadjuvantes e final diferentes?
- A capa tem rosto expressivo, o objeto do conflito e até 3 palavras, sem nada sobre o texto?

## Honestidade

O método original termina com uma "foto real" gerada por IA para o público achar que aconteceu. Não faça isso: feche com um retrato desenhado, um objeto ou uma última imagem forte, que também convida a compartilhar. Se o usuário quiser imagens realistas, elas precisam estar identificadas como ficção ou IA no próprio vídeo ou na descrição. Não use pessoas reais, marcas nem personagens de outros canais.
