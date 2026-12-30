class Usuario:
    def __init__(self, nome, email, cargo):
        self.nome = nome
        self.email = email
        self.cargo = cargo

    def mudar_cargo(self, novo_cargo):
        self.cargo = novo_cargo

    def descricao(self):
        return f"{self.nome} trabalha como {self.cargo}. Contato: {self.email}"
