from flask import Blueprint, jsonify, request
from flask_login import login_required

from rotas.utils import paginacao_da_requisicao, resposta_lista
from services import regiao_service

from rotas.utils import (
    corpo_json,
    paginacao_da_requisicao,
    resposta_lista,
)

bp_regioes = Blueprint("regioes", __name__, url_prefix="/api")


@bp_regioes.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_regioes.get("/regioes")
def listar_regioes():
    pagina, por_pagina = paginacao_da_requisicao()
    paginacao = regiao_service.listar(
        pagina,
        por_pagina,
        request.args.get("busca"),
    )

    return jsonify(resposta_lista(paginacao))


@bp_regioes.get("/regioes/<int:id>")
def detalhar_regiao(id):
    regiao = regiao_service.buscar(id)

    return jsonify({
        "item": regiao.to_dict(),
        "dependencias": regiao_service.dependencias(id),
        "subregioes": [
            filho.to_dict()
            for filho in sorted(
                regiao.subregioes, key=lambda item: item.nome
            )
        ],
    })


@bp_regioes.post("/regioes")
def criar_regiao():
    dados = corpo_json()

    regiao = regiao_service.criar(
        dados.get("nome"),
        dados.get("descricao"),
        dados.get("regiao_pai_id"),
    )

    return jsonify({
        "mensagem": "Região cadastrada com sucesso.",
        "item": regiao.to_dict(),
    }), 201


@bp_regioes.put("/regioes/<int:id>")
def atualizar_regiao(id):
    dados = corpo_json() or {}

    regiao = regiao_service.atualizar(
        id,
        dados.get("nome"),
        dados.get("descricao"),
        dados.get("regiao_pai_id"),
    )

    return jsonify({
        "mensagem": "Região atualizada com sucesso.",
        "item": regiao.to_dict(),
    })


@bp_regioes.delete("/regioes/<int:id>")
def excluir_regiao(id):
    regiao_service.excluir(id)

    return jsonify({"mensagem": "Região excluída com sucesso."})