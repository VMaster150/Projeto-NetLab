from flask import Blueprint, jsonify, request
from flask_login import login_required

from rotas.utils import corpo_json, paginacao_da_requisicao, resposta_lista
from services import fabricante_service

bp_fabricantes = Blueprint("fabricantes", __name__, url_prefix="/api")


@bp_fabricantes.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_fabricantes.get("/fabricantes")
def listar_fabricantes():
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = fabricante_service.listar(
        pagina,
        por_pagina,
        request.args.get("busca"),
    )

    return jsonify(resposta_lista(paginacao))


@bp_fabricantes.get("/fabricantes/<int:id>")
def detalhar_fabricante(id):
    fabricante = fabricante_service.buscar(id)

    return jsonify({"item": fabricante.to_dict()})


@bp_fabricantes.post("/fabricantes")
def criar_fabricante():
    dados = corpo_json()

    fabricante = fabricante_service.criar(dados.get("nome"))

    return jsonify({
        "mensagem": "Fabricante cadastrado com sucesso.",
        "item": fabricante.to_dict(),
    }), 201


@bp_fabricantes.put("/fabricantes/<int:id>")
def atualizar_fabricante(id):
    dados = corpo_json()

    fabricante = fabricante_service.atualizar(id, dados.get("nome"))

    return jsonify({
        "mensagem": "Fabricante atualizado com sucesso.",
        "item": fabricante.to_dict(),
    })


@bp_fabricantes.delete("/fabricantes/<int:id>")
def excluir_fabricante(id):
    fabricante_service.excluir(id)

    return jsonify({"mensagem": "Fabricante excluído com sucesso."})