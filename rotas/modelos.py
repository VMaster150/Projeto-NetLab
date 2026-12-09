from flask import Blueprint, jsonify, request
from flask_login import login_required

from rotas.utils import (
    corpo_json,
    inteiro_opcional,
    paginacao_da_requisicao,
    resposta_lista,
)
from services import (
    interface_modelo_service,
    modelo_service,
    porta_alimentacao_service,
)

bp_modelos = Blueprint("modelos", __name__, url_prefix="/api")


@bp_modelos.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_modelos.get("/modelos")
def listar_modelos():
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = modelo_service.listar(
        pagina,
        por_pagina,
        request.args.get("busca"),
        inteiro_opcional(request.args.get("fabricante_id")),
    )

    return jsonify(resposta_lista(paginacao))


@bp_modelos.get("/modelos/<int:id>")
def detalhar_modelo(id):
    modelo = modelo_service.buscar(id)

    return jsonify({
        "item": modelo.to_dict(),
        "contagens": modelo_service.contagens(id),
    })


@bp_modelos.post("/modelos")
def criar_modelo():
    dados = corpo_json()

    modelo = modelo_service.criar(
        dados.get("fabricante_id"),
        dados.get("modelo"),
        dados.get("altura_u"),
        dados.get("profundidade_completa"),
        dados.get("fluxo_ar"),
        dados.get("peso"),
        dados.get("unidade_peso"),
    )

    return jsonify({
        "mensagem": "Modelo cadastrado com sucesso.",
        "item": modelo.to_dict(),
    }), 201


@bp_modelos.put("/modelos/<int:id>")
def atualizar_modelo(id):
    dados = corpo_json()

    modelo = modelo_service.atualizar(
        id,
        dados.get("fabricante_id"),
        dados.get("modelo"),
        dados.get("altura_u"),
        dados.get("profundidade_completa"),
        dados.get("fluxo_ar"),
        dados.get("peso"),
        dados.get("unidade_peso"),
    )

    return jsonify({
        "mensagem": "Modelo atualizado com sucesso.",
        "item": modelo.to_dict(),
    })


@bp_modelos.delete("/modelos/<int:id>")
def excluir_modelo(id):
    modelo_service.excluir(id)

    return jsonify({"mensagem": "Modelo excluído com sucesso."})


@bp_modelos.get("/modelos/<int:modelo_id>/interfaces")
def listar_interfaces_modelo(modelo_id):
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = interface_modelo_service.listar(
        modelo_id,
        pagina,
        por_pagina,
        request.args.get("busca"),
    )

    return jsonify(resposta_lista(paginacao))


@bp_modelos.post("/modelos/<int:modelo_id>/interfaces")
def criar_interface_modelo(modelo_id):
    dados = corpo_json()

    interface = interface_modelo_service.criar(
        modelo_id,
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("habilitada"),
        dados.get("gerenciamento"),
    )

    return jsonify({
        "mensagem": "Interface cadastrada com sucesso.",
        "item": interface.to_dict(),
    }), 201


@bp_modelos.put("/interfaces-modelo/<int:id>")
def atualizar_interface_modelo(id):
    dados = corpo_json()

    interface = interface_modelo_service.atualizar(
        id,
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("habilitada"),
        dados.get("gerenciamento"),
    )

    return jsonify({
        "mensagem": "Interface atualizada com sucesso.",
        "item": interface.to_dict(),
    })


@bp_modelos.delete("/interfaces-modelo/<int:id>")
def excluir_interface_modelo(id):
    interface_modelo_service.excluir(id)

    return jsonify({"mensagem": "Interface excluída com sucesso."})


# ---------- Portas de alimentação do modelo ----------

@bp_modelos.get("/modelos/<int:modelo_id>/portas-alimentacao")
def listar_portas_modelo(modelo_id):
    pagina, por_pagina = paginacao_da_requisicao()

    paginacao = porta_alimentacao_service.listar(
        modelo_id,
        pagina,
        por_pagina,
        request.args.get("busca"),
    )

    return jsonify(resposta_lista(paginacao))


@bp_modelos.post("/modelos/<int:modelo_id>/portas-alimentacao")
def criar_porta_modelo(modelo_id):
    dados = corpo_json()

    porta = porta_alimentacao_service.criar(
        modelo_id,
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("descricao"),
    )

    return jsonify({
        "mensagem": "Porta de alimentação cadastrada com sucesso.",
        "item": porta.to_dict(),
    }), 201


@bp_modelos.put("/portas-alimentacao/<int:id>")
def atualizar_porta_modelo(id):
    dados = corpo_json()

    porta = porta_alimentacao_service.atualizar(
        id,
        dados.get("nome"),
        dados.get("tipo"),
        dados.get("descricao"),
    )

    return jsonify({
        "mensagem": "Porta de alimentação atualizada com sucesso.",
        "item": porta.to_dict(),
    })


@bp_modelos.delete("/portas-alimentacao/<int:id>")
def excluir_porta_modelo(id):
    porta_alimentacao_service.excluir(id)

    return jsonify({
        "mensagem": "Porta de alimentação excluída com sucesso."
    })