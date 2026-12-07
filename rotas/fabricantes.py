from flask import Blueprint, jsonify, request
from flask_login import login_required

from services import fabricante_service

bp_fabricantes = Blueprint("fabricantes", __name__)


@bp_fabricantes.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_fabricantes.get("/fabricantes")
def listar_fabricantes():
    fabricantes = fabricante_service.listar()

    return jsonify({
        "fabricantes": [fabricante.to_dict() for fabricante in fabricantes]
    })


@bp_fabricantes.get("/fabricantes/<int:id>")
def detalhar_fabricante(id):
    fabricante = fabricante_service.buscar(id)

    return jsonify({"fabricante": fabricante.to_dict()})


@bp_fabricantes.post("/fabricantes")
def criar_fabricante():
    dados = request.get_json(silent=True) or {}

    fabricante = fabricante_service.criar(dados.get("nome"))

    return jsonify({
        "mensagem": "Fabricante cadastrado com sucesso.",
        "fabricante": fabricante.to_dict()
    }), 201


@bp_fabricantes.put("/fabricantes/<int:id>")
def atualizar_fabricante(id):
    dados = request.get_json(silent=True) or {}

    fabricante = fabricante_service.atualizar(id, dados.get("nome"))

    return jsonify({
        "mensagem": "Fabricante atualizado com sucesso.",
        "fabricante": fabricante.to_dict()
    })


@bp_fabricantes.delete("/fabricantes/<int:id>")
def excluir_fabricante(id):
    fabricante_service.excluir(id)

    return jsonify({"mensagem": "Fabricante excluído com sucesso."})
