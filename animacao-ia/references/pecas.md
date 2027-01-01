# Peças disponíveis

Tela vertical: 1080 x 1920, origem no canto superior esquerdo.

## Matemática (`/motor/motor.js`)
`mistura(a,b,p)`, `lim(x,min,max)`, `suave.<curva>(p)`, `acaso(semente)` (0 a 1, sempre igual).

## 2D (`/motor/desenho2d.js`)

| Peça | Uso |
|---|---|
| `fundo(c,{tipo,cores,centro})` | tipo: raios, pontos, degrade |
| `surgir(c,de,x,y,fn,{ate,dur,gira})` | faz `fn` aparecer com mola em (x,y); dentro, desenhe em 0,0 |
| `texto(c,s,x,y,{tam,cor,contorno,larg,alinha})` | quebra linha sozinho; `\n` força |
| `caixa(c,x,y,w,h,{cor,r,linha,sombra})` | (x,y) é o centro |
| `bola(c,x,y,r,cor)`, `selo(c,x,y,s,{r,cor})` | círculo; círculo numerado |
| `linha(c,pontos,{cor,larg,p,seta})` | `p` traça aos poucos |
| `barra(c,x,y,w,h,p,{cor})` | barra de progresso |
| `emoji(c,e,x,y,tam)`, `confete(c,de)` | ícone rápido; comemoração |
| `personagem(c,{...})` | ver abaixo |

`personagem`: `x,y` são os pés; `esc` 1 tem cerca de 760 px. Aparência: `pele, cabelo, corte (topete, curto, longo, coque, careca), roupa, calca, avental, oculos, bigode, fone (cor do headset)`. Atuação: `pose, humor (feliz, serio, surpreso, triste), olhar [x,y] de -1 a 1, espelho, fala`. Guarde a aparência em uma constante para o personagem não mudar entre cenas. O topo da cabeça fica em `y - 735*esc` e o queixo em `y - 380*esc`: use isso para não cobrir o rosto com a legenda.

Formas próprias: desenhe com `c.ctx` (canvas 2D) usando contorno `TINTA` de 9 px para manter o estilo.

## Poses (2D e 3D)
parado, explicar, apontar, apontarCima, acenar, comemorar, pensar, surpreso, andando, trabalhar.
Sequência com mistura automática: `pose: [[0,'acenar'],[c.quando('azul'),'surpreso']]`. "andando" só mexe as pernas; mova `x` ou `pos` junto.

## 3D (`/motor/mundo3d.js`)

```js
let m; export const preparar = F => { m = new Mundo(F.W, F.H); };
cena(c) {
  fundo(c, {...});                                   // céu em 2D
  m.comecar(c, { de:[4,7,16], para:[0,1.5,0], enquadra: 10 });
  terreno(m, { lado:[9,8] }); casa(m, { pos:[-2,0,-1] }); // pos fica no chão
  m.terminar();                                      // só depois disso desenhe textos
  const [x,y] = m.projetar([0,3,0]);                 // ponto 3D -> pixel, para rótulos
}
```

- Eixos em metros: X direita, Y cima, Z para a câmera. `de` dá a direção da câmera; `enquadra` é a largura visível no alvo e ajusta a distância. Use a largura do terreno mais 0,5 a 1. Mova `de`/`para`/`enquadra` devagar para dar vida.
- `enquadra` só garante a largura. Em horizontal, algo alto (guindaste, prédio) pode sair por cima: aumente `enquadra` ou suba `para`.
- Tela vertical é estreita: terrenos de 8 a 11 m de largura, ação empilhada em altura e profundidade, personagens na frente (Z positivo).
- `comecar` também aceita `fov, sol, luz, ambiente, forca`. Noite: `{luz:'#8fa8ff', ambiente:'#33406e', forca:.6}`.
- Cores em `#rgb` ou `#rrggbb`.

Básicas (todas aceitam `cor, brilho 0-1, alfa, rot em graus, esc, sombra:false`): `m.caixa({pos,tam,r})` (pos no centro), `m.esfera({pos,raio})`, `m.cilindro({pos,raio,raioTopo,alt})`, `m.cone(...)`, `m.cano([a],[b],{raio,p})` (liga dois pontos; `p` cresce). `m.em({pos,rot,esc}, () => {...})` agrupa e pode ser aninhado: é assim que se articulam braços e máquinas.

| Pronta | Parâmetros animáveis |
|---|---|
| `terreno` | lado, cor, terra |
| `arvore` | tipo redonda/pinheiro, cor |
| `nuvem`, `rua` | alfa; comp, larg |
| `casa` | cor, telhado, porta, luz |
| `predio` | andares, **progresso** 0-1 (sobe por andar), larg, cor, faixa |
| `carro` | cor, **giro** das rodas |
| `caminhao` | cor, carga, **cheio** 0-1, **bascula** em graus (positivo ergue a frente), giro |
| `guindaste` | alt, **giro**, **cabo**, carrinho, carga |
| `boneco` | pose, humor, fala, roupa, pele, calca, cabelo, capacete, fase; cerca de 2,1 m |

Carro, caminhão e guindaste apontam para +X. Em grupos de bonecos, varie `fase` para não se mexerem iguais, e ligue `fala: true` só em quem narra.
