"""Resume uma planilha de estoque e grava uma cópia com o valor por produto.

Colunas esperadas: número do produto, estoque, preço, fornecedor.
Uso: python inventario.py entrada.xlsx saida.xlsx
Requer: python -m pip install openpyxl
"""

import sys
from pathlib import Path

import openpyxl

ESTOQUE_MINIMO = 10


def processar(aba):
    """Preenche a coluna 5 e devolve os três resumos."""
    produtos_por_fornecedor = {}
    valor_por_fornecedor = {}
    estoque_baixo = {}

    aba.cell(1, 5).value = "Valor em estoque"
    for linha in range(2, aba.max_row + 1):
        produto = aba.cell(linha, 1).value
        if produto is None:
            continue
        estoque = aba.cell(linha, 2).value
        preco = aba.cell(linha, 3).value
        fornecedor = aba.cell(linha, 4).value
        valor = estoque * preco

        produtos_por_fornecedor[fornecedor] = produtos_por_fornecedor.get(fornecedor, 0) + 1
        valor_por_fornecedor[fornecedor] = valor_por_fornecedor.get(fornecedor, 0) + valor
        if estoque < ESTOQUE_MINIMO:
            estoque_baixo[int(produto)] = int(estoque)
        aba.cell(linha, 5).value = valor

    return produtos_por_fornecedor, valor_por_fornecedor, estoque_baixo


def main():
    if len(sys.argv) != 3:
        sys.exit("Uso: python inventario.py entrada.xlsx saida.xlsx")
    entrada, saida = Path(sys.argv[1]), Path(sys.argv[2])
    if saida.exists():
        sys.exit(f"{saida} já existe; escolha outro nome.")

    arquivo = openpyxl.load_workbook(entrada)
    quantidade, valor, baixo = processar(arquivo.worksheets[0])
    arquivo.save(saida)

    print("Produtos por fornecedor:", quantidade)
    print("Valor por fornecedor:", {nome: round(v, 2) for nome, v in valor.items()})
    print(f"Estoque abaixo de {ESTOQUE_MINIMO}:", baixo)


if __name__ == "__main__":
    main()
