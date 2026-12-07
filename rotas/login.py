from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required, login_user, logout_user

from services.usuario_service import autenticar

bp_login = Blueprint("login", __name__)


@bp_login.post("/login")
def login():
    dados = request.get_json(silent=True) or request.form

    usuario = autenticar(dados.get("usuario"), dados.get("senha"))
    login_user(usuario, remember=True)

    return jsonify({
        "mensagem": "Login realizado com sucesso.",
        "usuario": usuario.to_dict()
    })


@bp_login.post("/logout")
@login_required
def logout():
    logout_user()
    return jsonify({"mensagem": "Sessão encerrada."})


@bp_login.get("/me")
@login_required
def me():
    return jsonify({"usuario": current_user.to_dict()})
