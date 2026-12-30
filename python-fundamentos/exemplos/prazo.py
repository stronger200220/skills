"""Mostra quanto falta para uma meta. Entrada: Aprender Python:31.12.2030"""

from datetime import datetime


def interpretar(texto):
    # rsplit separa no último ":", então a meta pode conter dois-pontos.
    partes = texto.rsplit(":", 1)
    if len(partes) != 2:
        raise ValueError("faltou o ':' entre a meta e a data")
    meta, data = partes
    return meta.strip(), datetime.strptime(data.strip(), "%d.%m.%Y")


def horas_restantes(prazo, agora):
    return int((prazo - agora).total_seconds() / 3600)


def main():
    texto = input("Meta e prazo (Aprender Python:31.12.2030):\n")
    try:
        meta, prazo = interpretar(texto)
    except ValueError as erro:
        print(f"Entrada inválida: {erro}")
        return

    agora = datetime.today()
    if prazo <= agora:
        print(f"O prazo de '{meta}' já passou.")
        return
    print(f"Faltam {(prazo - agora).days} dias ({horas_restantes(prazo, agora)} horas) para '{meta}'.")


if __name__ == "__main__":
    main()
