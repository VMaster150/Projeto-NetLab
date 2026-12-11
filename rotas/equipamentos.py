from flask import Blueprint, jsonify, request
from flask_login import login_required

from rotas.utils import (
    corpo_json,
    inteiro_opcional,
    paginacao_da_requisicao,
    resposta_lista,
)
from services import equipamento_service

bp_equipamentos = Blueprint("equipamentos", __name__, url_prefix="/api")


@bp_equipamentos.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_equipamentos.get("/equipamentos")
def listar_equipamentos():
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = equipamento_service.listar(
        pagina,
        por_pagina,
        busca=request.args.get("busca"),
        regiao_id=inteiro_opcional(request.args.get("regiao_id")),
        fabricante_id=inteiro_opcional(request.args.get("fabricante_id")),
        modelo_id=inteiro_opcional(request.args.get("modelo_id")),
    )

    return jsonify(resposta_lista(paginacao))


@bp_equipamentos.get("/equipamentos/<int:id>")
def detalhar_equipamento(id):
    equipamento = equipamento_service.buscar(id)
    interfaces = equipamento_service.listar_interfaces(id)

    return jsonify({
        "item": equipamento.to_dict(),
        "interfaces": [interface.to_dict() for interface in interfaces],
    })


@bp_equipamentos.get("/equipamentos/<int:id>/interfaces")
def listar_interfaces_equipamento(id):
    interfaces = equipamento_service.listar_interfaces(id)

    return jsonify({
        "itens": [interface.to_dict() for interface in interfaces]
    })


@bp_equipamentos.post("/equipamentos/<int:id>/interfaces")
def criar_interface_equipamento(id):
    dados = corpo_json()

    interface = equipamento_service.criar_interface(
        id,
        dados.get("nome"),
        dados.get("tipo"),
    )

    return jsonify({
        "mensagem": "Interface cadastrada com sucesso.",
        "item": interface.to_dict(),
    }), 201


@bp_equipamentos.delete("/equipamentos/<int:id>/interfaces/<int:interface_id>")
def excluir_interface_equipamento(id, interface_id):
    equipamento_service.excluir_interface(id, interface_id)

    return jsonify({"mensagem": "Interface excluída com sucesso."})


@bp_equipamentos.post("/equipamentos")
def criar_equipamento():
    dados = corpo_json()

    equipamento = equipamento_service.criar(
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("regiao_id"),
        dados.get("fabricante_id"),
        dados.get("modelo_id"),
    )

    return jsonify({
        "mensagem": "Equipamento cadastrado com sucesso.",
        "item": equipamento.to_dict(),
    }), 201


@bp_equipamentos.put("/equipamentos/<int:id>")
def atualizar_equipamento(id):
    dados = corpo_json()

    equipamento = equipamento_service.atualizar(
        id,
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("regiao_id"),
    )

    return jsonify({
        "mensagem": "Equipamento atualizado com sucesso.",
        "item": equipamento.to_dict(),
    })


@bp_equipamentos.delete("/equipamentos/<int:id>")
def excluir_equipamento(id):
    equipamento_service.excluir(id)

    return jsonify({"mensagem": "Equipamento excluído com sucesso."})