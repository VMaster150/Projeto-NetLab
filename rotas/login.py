from flask import Blueprint, jsonify
from flask_login import current_user, login_required, login_user, logout_user

from rotas.utils import corpo_json
from services.usuario_service import autenticar

bp_login = Blueprint("login", __name__, url_prefix="/api")


@bp_login.post("/login")
def login():
    dados = corpo_json()

    nome = dados.get("usuario") or dados.get("nome")

    usuario = autenticar(nome, dados.get("senha"))
    login_user(usuario, remember=True)

    return jsonify({
        "mensagem": "Login realizado com sucesso.",
        "usuario": usuario.to_dict(),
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