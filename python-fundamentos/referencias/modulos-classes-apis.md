# Módulos, pacotes, classes e APIs: temas 11 a 15

## Preparar o ambiente

Windows (PowerShell):

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install openpyxl requests
```

macOS ou Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install openpyxl requests
```

- No instalador do Windows, marque a opção de adicionar o Python ao PATH. Se `python` abrir a Microsoft Store, use `py`.
- Qualquer editor serve. A IDE só junta editor, terminal e execução; `python arquivo.py` faz o mesmo.
- Registre dependências: `python -m pip freeze > requirements.txt`.

## 11. Módulos

Todo arquivo `.py` é um módulo.

```python
import ajudante                      # ajudante.converter(10)
from ajudante import converter       # converter(10)
import ajudante as aj                # aj.converter(10)
```

- A importação vale em um sentido: quem é importado não enxerga as variáveis de quem importa. Passe os dados por parâmetro.
- Importar executa o arquivo. Proteja o que só deve rodar diretamente com `if __name__ == "__main__":`.

**Armadilha:** não dê ao seu arquivo o nome de um módulo que vai usar (`datetime.py`, `requests.py`); ele esconde o original.

## 12. Módulos embutidos

Vêm com o Python: `datetime`, `math`, `os`, `pathlib`, `logging`, `json`, `csv`.

```python
from datetime import datetime

limite = datetime.strptime("31.12.2030", "%d.%m.%Y")
falta = limite - datetime.today()          # timedelta
print(falta.days, int(falta.total_seconds() / 3600))
```

- `strptime` lê texto como data; `strftime` faz o inverso. `%d` dia, `%m` mês, `%Y` ano com 4 dígitos, `%y` com 2, `%H:%M` hora.
- Formato diferente do esperado gera `ValueError`.
- `.days` arredonda para baixo: prazo vencido há uma hora dá `-1`.
- `logging` substitui `print` para registrar erros em programas que rodam sozinhos.

Exemplo: `exemplos/prazo.py`.

## 13. Pacotes

- **Módulo:** um arquivo. **Pacote:** pasta de módulos, em geral com `__init__.py`. **Biblioteca:** termo informal para um ou mais pacotes.
- PyPI (pypi.org) é o repositório; `pip` instala e remove.
- Antes de instalar, confira nome exato, documentação e data da última versão: há pacotes maliciosos com nomes parecidos.

### Excel com openpyxl

```python
import openpyxl

arquivo = openpyxl.load_workbook("inventario.xlsx")
aba = arquivo["Sheet1"]
for linha in range(2, aba.max_row + 1):     # pula o cabeçalho
    nome = aba.cell(linha, 1).value         # .value lê; sem ele vem a célula
    aba.cell(linha, 5).value = "novo"       # e também grava
arquivo.save("inventario_novo.xlsx")        # sem save nada persiste
```

- Linhas e colunas começam em 1, e o `+ 1` existe porque o fim do `range` não entra.
- `max_row` pode contar linhas vazias formatadas: pule quando a célula-chave for `None`.
- Fórmulas são lidas como texto; `load_workbook(..., data_only=True)` traz o último valor calculado. Não salve por cima nesse modo, pois as fórmulas se perdem.

Exemplo: `exemplos/inventario.py` (contagem e valor por fornecedor, estoque baixo, coluna nova).

## 14. Classes e objetos

A classe é o molde; o objeto (ou instância) é o que se cria a partir dela.

```python
class Usuario:
    def __init__(self, nome, cargo):
        self.nome = nome
        self.cargo = cargo

    def mudar_cargo(self, novo):
        self.cargo = novo

ana = Usuario("Ana", "analista")
ana.mudar_cargo("gerente")
```

- `__init__` roda ao criar o objeto. **Atributos** são os dados; **métodos**, as funções da classe.
- `self` é o objeto em uso, não a classe. É o primeiro parâmetro de todo método comum e o Python o preenche na chamada.
- Um objeto pode guardar outro: um `Post` cujo autor é um `Usuario`.
- Uma classe por arquivo, com a criação dos objetos em `main.py`, mantém tudo legível.
- Use classe quando dados e ações andam juntos e há várias instâncias. Para uma conta só, função basta.

**Armadilha:** guardar senha em texto puro só cabe em exemplo; sistemas reais guardam um hash.
Exemplo: `exemplos/usuarios/`.

## 15. APIs HTTP

O programa envia uma requisição a uma URL e recebe uma resposta, em geral JSON.

```python
import requests

resposta = requests.get(url, timeout=10)
resposta.raise_for_status()
dados = resposta.json()       # vira lista ou dicionário
```

- `.text` é sempre texto; `.json()` entrega a estrutura para percorrer com `for`.
- Status 200 é sucesso, 404 não encontrado, 401 e 403 sem acesso, 429 excesso de chamadas.
- Sem `timeout`, o programa pode esperar para sempre. Sem `raise_for_status()`, um erro passa como dado válido.
- Endereços e campos estão na documentação de cada API. Muitas dividem o resultado em páginas: uma chamada pode não trazer tudo.
- `get` lê. `post`, `put` e `delete` alteram o sistema remoto: confirme com o usuário antes de executar.

Exemplo: `exemplos/projetos_gitlab.py`.
