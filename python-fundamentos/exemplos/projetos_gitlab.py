"""Lista os projetos públicos de um usuário do GitLab.

Uso: python projetos_gitlab.py nome_do_usuario
Requer: python -m pip install requests
"""

import sys
from urllib.parse import quote

import requests


def buscar_projetos(usuario):
    url = f"https://gitlab.com/api/v4/users/{quote(usuario, safe='')}/projects"
    # A API pagina os resultados; 100 é o máximo por página.
    resposta = requests.get(url, params={"per_page": 100}, timeout=10)
    resposta.raise_for_status()
    return resposta.json()


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: python projetos_gitlab.py nome_do_usuario")
    try:
        projetos = buscar_projetos(sys.argv[1])
    except requests.RequestException as erro:
        sys.exit(f"Falha ao consultar o GitLab: {erro}")
    for projeto in projetos:
        print(f"{projeto['name']}\n  {projeto['web_url']}")


if __name__ == "__main__":
    main()
