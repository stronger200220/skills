---
name: python-fundamentos
description: Ensina Python do zero e escreve ou revisa scripts Python simples, em português, seguindo uma trilha progressiva (tipos, variáveis, funções, entrada do usuário, condicionais, erros, laços, listas, sets, dicionários, módulos, pacotes, classes, planilhas e APIs). Use quando o usuário quiser aprender ou praticar Python, pedir explicação de um conceito básico, um exercício, ajuda com um erro comum de iniciante, ou um script pequeno para automatizar planilhas Excel, calcular prazos e datas ou consultar uma API HTTP. Não use para frameworks web, ciência de dados avançada ou bases de código grandes.
---

# Python: fundamentos e automação

Descubra pelo pedido qual é o modo e siga só ele. Na dúvida entre ensinar e entregar, entregue o código e explique em poucas linhas.

| O usuário quer | Modo |
|---|---|
| Entender um conceito, praticar, "me ensina" | Ensinar |
| Um script que resolva uma tarefa | Construir |
| Saber por que o código falha | Depurar |

## Ensinar

1. Situe a pessoa na trilha abaixo pelo que ela já escreveu ou disse. Se não houver pista, faça uma pergunta só.
2. Mostre primeiro o problema que o conceito resolve (código repetido, programa que quebra), depois a sintaxe.
3. Dê um exemplo curto e executável, com a saída esperada.
4. Proponha um exercício que altere o exemplo. Não dê a solução junto; espere a tentativa ou o pedido.
5. Ao corrigir, aponte a linha, explique a causa e deixe a pessoa consertar, salvo se ela pedir a resposta.

Um conceito novo por vez. Não use em um exemplo algo que ainda não apareceu na trilha sem avisar.

### Trilha

| # | Tema | Ideia central | Evolução do projeto "conversor de dias" |
|---|---|---|---|
| 1 | Tipos e f-strings | texto, inteiro, decimal | imprime 20 dias em minutos |
| 2 | Variáveis | nomear e não repetir valores | fator e unidade viram variáveis |
| 3 | Funções, parâmetros, escopo, `return` | não repetir lógica | `dias_para_unidade(dias)` |
| 4 | `input()` e conversão de tipo | entrada é sempre texto | o usuário informa os dias |
| 5 | `if/elif/else` e booleanos | validar antes de calcular | rejeita zero e negativos |
| 6 | `try/except` | tratar o erro sem quebrar | rejeita texto e decimais |
| 7 | `while` | repetir até uma condição | roda até digitar `sair` |
| 8 | Listas e `for` | mesma lógica por item | aceita `10, 20, 30` |
| 9 | Sets | valores únicos | ignora repetidos |
| 10 | Dicionários | chave e valor | aceita `20:horas` |
| 11 | Módulos | dividir em arquivos | lógica separada do `main` |
| 12 | Módulos embutidos | reusar o que já vem no Python | projeto: prazo de uma meta |
| 13 | Pacotes, PyPI, `pip` | reusar o que a comunidade fez | projeto: planilha de estoque |
| 14 | Classes e objetos | molde com dados e ações | projeto: usuários e posts |
| 15 | APIs HTTP | conversar com outros sistemas | projeto: listar projetos do GitLab |

Temas 1 a 10: leia [referencias/linguagem.md](referencias/linguagem.md).
Temas 11 a 15: leia [referencias/modulos-classes-apis.md](referencias/modulos-classes-apis.md).

## Construir

1. Defina entrada, saída e o que é entrada inválida. Se faltar algo que muda o resultado (nome da coluna, formato da data), pergunte; o resto, assuma e diga.
2. Parta do exemplo mais próximo em `exemplos/`:
   - `conversor.py`: ler, validar e repetir no terminal
   - `prazo.py`: datas e diferença de tempo
   - `inventario.py`: ler, agregar e gravar Excel
   - `usuarios/`: classes em arquivos separados
   - `projetos_gitlab.py`: requisição GET e JSON
3. Escreva respeitando as regras abaixo.
4. Execute com um caso válido, um inválido e um limite. Se não puder executar, diga isso.

### Regras de código

- Cada lógica em sua função, com nome que diz o que faz: `snake_case` para funções e variáveis, `PascalCase` para classes, arquivos em minúsculas.
- Funções de cálculo recebem parâmetros e usam `return`. `input()` e `print()` ficam na borda, em `main()`.
- Ponto de entrada sob `if __name__ == "__main__":`, para o arquivo poder ser importado sem executar.
- Valide toda entrada externa. Capture o erro específico (`except ValueError`), nunca `except:` vazio, que também engole Ctrl+C e bugs.
- Evite `if` aninhado em vários níveis: trate o caso inválido primeiro e saia com `return`.
- Importe só o que usa (`from datetime import datetime`); evite `from modulo import *`.
- Comente o porquê, não o que a linha já diz.
- Prefira a biblioteca padrão. Instale pacote só quando ele simplifica de verdade, e dentro de um ambiente virtual.
- Nunca sobrescreva o arquivo original do usuário: grave em um novo.
- Senhas e tokens não entram no código nem são impressos; leia de variável de ambiente.

## Depurar

Leia a última linha do erro primeiro (tipo e mensagem), depois a linha do arquivo do usuário citada logo acima.

| Erro | Causa provável | Conserto |
|---|---|---|
| `ValueError: invalid literal for int()` | `int()` recebeu texto ou `"19.99"` | `try/except ValueError`; `float()` se decimal for válido |
| `NameError: name 'x' is not defined` | usada antes de criar, ou local de outra função | criar antes, ou passar como parâmetro |
| `TypeError: missing 1 required positional argument` | chamada sem um parâmetro; em método, falta `self` na definição ou chamou pela classe | passar o valor; conferir `self` |
| `TypeError: can only concatenate str` | somou texto com número | f-string |
| `IndexError: list index out of range` | índice começa em 0; o último é `len(lista) - 1` | conferir tamanho, ou usar `for` |
| `KeyError` | chave não existe no dicionário | `in` ou `.get(chave, padrao)` |
| `IndentationError` | bloco sem recuo consistente | 4 espaços por nível |
| `ModuleNotFoundError` | pacote não instalado neste Python | `python -m pip install nome` no ambiente ativo |
| Resultado como `101010...` | multiplicou texto por número | converter com `int()` |
| Imprime `None` | a função não tem `return` nesse caminho | acrescentar `return` |
| Nada acontece | função definida e nunca chamada | chamar a função |
