bp_deletaruser = Blueprint (__nome__)
@bp_deletaruser.route("/deletarusuario", methods=["GET, POST, DELETE"])
    def deletaruser (usuario.id):
        id = request.usuario.id(usuario.id)
        nome = request.usuario.nome(usuario.nome)
