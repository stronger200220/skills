from post import Post
from usuario import Usuario


def main():
    ana = Usuario("Ana", "ana@example.com", "analista")
    bruno = Usuario("Bruno", "bruno@example.com", "designer")

    ana.mudar_cargo("gerente")
    print(ana.descricao())
    print(bruno.descricao())
    print(Post("Hoje aprendi classes", bruno).descricao())


if __name__ == "__main__":
    main()
