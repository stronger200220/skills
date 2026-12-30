class Post:
    def __init__(self, mensagem, autor):
        self.mensagem = mensagem
        self.autor = autor  # um objeto Usuario

    def descricao(self):
        return f"{self.autor.nome} escreveu: {self.mensagem}"
