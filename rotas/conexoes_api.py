from flask import Blueprint, jsonify, request
from flask_login import login_required

from rotas.utils import corpo_json, inteiro_opcional
from services import conexao_service

bp_conexoes_api = Blueprint("conexoes_api", __name__, url_prefix="/api")


@bp_conexoes_api.before_request
@login_required
def exigir_autenticacao():
    pass


@bp_conexoes_api.get("/conexoes")
def listar_conexoes():
    conexoes = conexao_service.listar(
        inteiro_opcional(request.args.get("equipamento_id"))
    )

    return jsonify({
        "itens": [conexao.to_dict() for conexao in conexoes]
    })


@bp_conexoes_api.post("/conexoes")
def criar_conexao():
    dados = corpo_json()

    conexao = conexao_service.criar(
        dados.get("interface_origem_id"),
        dados.get("interface_destino_id"),
        dados.get("tipo_cabo"),
        dados.get("descricao"),
    )

    return jsonify({
        "mensagem": "Cabo conectado com sucesso.",
        "item": conexao.to_dict(),
    }), 201


@bp_conexoes_api.delete("/conexoes/<int:id>")
def excluir_conexao(id):
    conexao_service.excluir(id)

    return jsonify({"mensagem": "Cabo desconectado com sucesso."})
