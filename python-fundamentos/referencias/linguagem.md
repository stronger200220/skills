# Linguagem: temas 1 a 10

Cada seção traz o essencial, uma armadilha e um exercício.

## 1. Tipos e f-strings

```python
print(20 * 24 * 60)                        # 28800
print(f"20 dias são {20 * 24 * 60} minutos")
print(type("oi"), type(20), type(19.99))   # str, int, float
```

- Aspas simples e duplas são equivalentes. Use uma dentro da outra quando o texto contém aspas.
- Juntar com `+` exige converter: `"São " + str(50) + " dias"`. A f-string dispensa isso (Python 3.6+).
- `\n` quebra a linha.

**Armadilha:** sem o `f`, as chaves saem literais no texto.
**Exercício:** mostre quantos segundos há em 7 dias, em uma frase.

## 2. Variáveis

```python
fator = 24
unidade = "horas"
print(f"20 dias são {20 * fator} {unidade}")
```

- Não se declara tipo. O nome deve explicar o valor: `horas_por_dia` é melhor que `h`.
- Palavras reservadas (`if`, `for`, `class`, `return`) não podem ser nomes.
- Evite também nomes de funções embutidas, como `list` ou `input`: funciona, mas esconde a original.

**Exercício:** mude o programa de horas para minutos alterando só as variáveis.

## 3. Funções

```python
def dias_para_horas(dias):
    return dias * 24

resultado = dias_para_horas(35)   # 840
```

- Definir não executa; é preciso chamar com parênteses.
- `return` devolve o valor a quem chamou; `print` só mostra. Sem `return`, o resultado é `None`.
- Parâmetros são separados por vírgula. Poucos (um a três) é o ideal.
- **Escopo:** variável criada fora é global e pode ser lida em qualquer função; criada dentro, ou recebida como parâmetro, só existe ali. Duas funções podem ter variáveis locais de mesmo nome sem conflito.

**Armadilha:** depender de globais dificulta testar e reusar. Passe por parâmetro.
**Exercício:** acrescente um segundo parâmetro com o fator de conversão.

## 4. Entrada do usuário

```python
texto = input("Quantos dias?\n")
dias = int(texto)
```

- `input()` sempre devolve `str`. Sem converter, `"10" * 24` repete o texto 24 vezes.
- Converter de um tipo para outro (*casting*): `int()`, `float()`, `str()`.
- Chamadas podem ser aninhadas, `int(input(...))`, e rodam de dentro para fora. Passou de duas, separe em variáveis.

**Exercício:** peça nome e idade e responda quantos meses a pessoa já viveu, aproximadamente.

## 5. Condicionais e booleanos

```python
if dias > 0:
    print(dias * 24)
elif dias == 0:
    print("Zero não é válido")
else:
    print("Número negativo")
```

- Comparações (`>`, `<`, `>=`, `<=`, `==`, `!=`) resultam em `True` ou `False`, com maiúscula.
- `=` atribui; `==` compara.
- O Python testa de cima para baixo e executa só o primeiro ramo verdadeiro. `elif` e `else` são opcionais.

**Armadilha:** `texto.isdigit()` parece validar inteiros, mas rejeita `"-10"` e aceita `"²"`, que faz `int()` falhar. Prefira `try/except`.
**Exercício:** classifique uma nota em reprovado, recuperação ou aprovado.

## 6. Tratamento de erros

```python
try:
    dias = int(texto)
except ValueError:
    print("Digite um número inteiro")
```

- O bloco `try` roda; se ocorrer aquele tipo de erro, o `except` assume e o programa continua.
- Coloque no `try` só a linha que pode falhar.
- Valor sem sentido, como `-10`, não gera erro: ainda precisa de `if`.

**Exercício:** trate uma divisão em que o divisor pode ser zero (`ZeroDivisionError`).

## 7. Laço while

```python
texto = ""
while texto != "sair":
    texto = input("Dias, ou sair:\n")
    if texto != "sair":
        converter(texto)
```

- Repete enquanto a condição for verdadeira, reavaliada a cada volta.
- A variável da condição precisa existir antes do laço.
- Alternativa comum: `while True:` com `break` no momento de parar.

**Armadilha:** sem o `if` interno, a palavra `sair` também é processada como número.
**Exercício:** jogo de adivinhar um número com dicas de maior e menor.

## 8. Listas e for

```python
meses = ["janeiro", "fevereiro", "março"]
meses.append("abril")
meses.remove("janeiro")     # remove só a primeira ocorrência
print(meses[0])             # fevereiro

for item in "10, 20, 30".split(","):
    print(int(item) * 24)
```

- Ordenada, aceita repetidos, índice começa em 0.
- `split()` sem argumento separa por espaços; com argumento, pelo texto dado. O resultado é uma lista de textos.
- `int()` ignora espaços nas pontas; para outros textos, use `.strip()`.
- `for` percorre os itens um a um, sem precisar de índice.
- `range(2, 6)` gera 2, 3, 4, 5: o fim não entra e o início padrão é 0.

**Exercício:** some só os números pares de uma lista.

## 9. Sets

```python
dias = set([20, 40, 20])    # {40, 20}
dias.add(30)
dias.remove(40)
```

- Só valores únicos, sem ordem garantida e sem acesso por índice.
- `{}` cria um dicionário vazio; set vazio é `set()`.
- Para tirar repetidos mantendo a ordem: `list(dict.fromkeys(lista))`.

**Exercício:** dadas duas listas de e-mails, mostre os que aparecem em ambas (`a & b`).

## 10. Dicionários

```python
pedido = {"dias": 20, "unidade": "horas"}
print(pedido["dias"])            # 20
pedido["mensagem"] = "ok"        # cria ou substitui
print(pedido.get("cor", "n/d"))  # n/d
```

- Acesso por chave, não por posição.
- `d[chave]` falha com `KeyError` se não existir; `.get()` devolve `None` ou o padrão informado.
- Contar ou somar por categoria, o padrão mais útil do curso:

```python
contagem = {}
for fornecedor in fornecedores:
    contagem[fornecedor] = contagem.get(fornecedor, 0) + 1
```

**Exercício:** conte quantas vezes cada palavra aparece em uma frase.

## Qual estrutura usar

| Preciso de | Use |
|---|---|
| ordem ou repetidos | lista |
| valores únicos | set |
| buscar por nome | dicionário |
| sim ou não | booleano |

## Funções embutidas e métodos

`print`, `input`, `int`, `str`, `set`, `type`, `len`, `range` são chamadas direto. Métodos pertencem a um tipo e são chamados sobre o valor: `"a,b".split(",")`, `lista.append(1)`. Cada tipo tem os seus.

## Comentários

`#` comenta uma linha. Texto entre três aspas não é comentário: é uma string sem uso, ou uma *docstring* quando abre uma função, classe ou módulo. Para desativar várias linhas, use o atalho do editor (Ctrl+/).
