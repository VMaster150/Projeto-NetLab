class ErroDeNegocio(Exception):
    """Erro esperado da regra de negócio.

    O status HTTP correspondente é usado pelo handler global do app.py
    para montar a resposta JSON.
    """

    status = 400

    def __init__(self, mensagem):
        super().__init__(mensagem)
        self.mensagem = mensagem


class ValidacaoError(ErroDeNegocio):
    status = 422


class NaoEncontradoError(ErroDeNegocio):
    status = 404


class ConflitoError(ErroDeNegocio):
    status = 409


class CredenciaisInvalidasError(ErroDeNegocio):
    status = 401
