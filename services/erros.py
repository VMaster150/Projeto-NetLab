class ErroDeNegocio(Exception):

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
