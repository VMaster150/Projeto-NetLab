'''
Criar uma blueprint com um endpoint get que receba um id do usuario e chame o service para remover esse usuario.
esse endpoint retorna um html e faz controle de acesso.
'''


bp_deletaruser = Blueprint (__nome__)
@bp_deletaruser.route("/deletarusuario", methods=["GET, POST, DELETE"])
    def deletaruser (usuario.id):
        id = request.usuario.id(usuario.id)
        nome = request.usuario.nome(usuario.nome)
