from models.usuarios import Usuario
from services.erros import CredenciaisInvalidasError


def autenticar(nome, senha):
    nome = (nome or "").strip()
    usuario = Usuario.query.filter_by(nome=nome).first()

    if usuario is None or not usuario.verificar_senha(senha):
        raise CredenciaisInvalidasError("Usuário ou senha inválidos.")

    return usuario
