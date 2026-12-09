from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required

from rotas.utils import (
    corpo_json,
    paginacao_da_requisicao,
    resposta_lista,
)
from services import usuario_service

bp_usuarios = Blueprint("usuarios", __name__, url_prefix="/api")


@bp_usuarios.before_request
@login_required
def exigir_autenticacao():
    if not current_user.is_admin:
        return jsonify({
            "erro": "Acesso restrito a administradores."
        }), 403


@bp_usuarios.get("/usuarios")
def listar_usuarios():
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = usuario_service.listar(
        pagina,
        por_pagina,
        request.args.get("busca"),
    )

    return jsonify(resposta_lista(paginacao))


@bp_usuarios.get("/usuarios/<int:id>")
def detalhar_usuario(id):
    usuario = usuario_service.buscar(id)

    return jsonify({"item": usuario.to_dict()})


@bp_usuarios.post("/usuarios")
def criar_usuario():
    dados = corpo_json()

    usuario = usuario_service.criar(
        dados.get("nome"),
        dados.get("senha"),
        dados.get("papel"),
    )

    return jsonify({
        "mensagem": "Usuário cadastrado com sucesso.",
        "item": usuario.to_dict(),
    }), 201


@bp_usuarios.put("/usuarios/<int:id>")
def atualizar_usuario(id):
    dados = corpo_json()

    usuario = usuario_service.atualizar(
        id,
        dados.get("nome"),
        dados.get("papel"),
        dados.get("senha"),
    )

    return jsonify({
        "mensagem": "Usuário atualizado com sucesso.",
        "item": usuario.to_dict(),
    })


@bp_usuarios.delete("/usuarios/<int:id>")
def excluir_usuario(id):
    usuario_service.excluir(id, current_user.id)

    return jsonify({"mensagem": "Usuário excluído com sucesso."})