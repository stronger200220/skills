"""Converte dias em horas ou minutos. Entrada: 20:horas ou 10, 20:minutos."""

FATORES = {"horas": 24, "minutos": 24 * 60}


def converter(dias, unidade):
    return dias * FATORES[unidade]


def interpretar(texto):
    """Devolve (lista de dias, unidade) ou lança ValueError com o motivo."""
    partes = texto.split(":")
    if len(partes) != 2:
        raise ValueError("use o formato dias:unidade, como 20:horas")

    unidade = partes[1].strip().lower()
    if unidade not in FATORES:
        raise ValueError(f"unidade não suportada: {unidade}")

    dias = []
    for item in partes[0].split(","):
        try:
            numero = int(item)
        except ValueError:
            raise ValueError(f"não é um número inteiro: {item.strip()}") from None
        if numero <= 0:
            raise ValueError(f"o número precisa ser positivo: {numero}")
        if numero not in dias:
            dias.append(numero)
    return dias, unidade


def main():
    while True:
        texto = input("Dias e unidade (20:horas), ou sair:\n").strip()
        if texto.lower() == "sair":
            break
        try:
            dias, unidade = interpretar(texto)
        except ValueError as erro:
            print(f"Entrada inválida: {erro}")
            continue
        for numero in dias:
            print(f"{numero} dias são {converter(numero, unidade)} {unidade}")


if __name__ == "__main__":
    main()
