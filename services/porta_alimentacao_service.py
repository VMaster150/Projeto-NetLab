from config import db
from models.modelo_equipamento import ModeloEquipamento
from models.porta_alimentacao_modelo import PortaAlimentacaoModelo
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(modelo_id, pagina, por_pagina, busca=None):
    modelo = _buscar_modelo(modelo_id)

    consulta = PortaAlimentacaoModelo.query.filter_by(modelo_id=modelo.id)

    if busca:
        consulta = consulta.filter(
            PortaAlimentacaoModelo.nome.ilike(f"%{busca.strip()}%")
        )

    return consulta.order_by(PortaAlimentacaoModelo.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(porta_id):
    porta = db.session.get(PortaAlimentacaoModelo, porta_id)

    if porta is None:
        raise NaoEncontradoError("Porta de alimentação não encontrada.")

    return porta


def _buscar_modelo(modelo_id):
    modelo = db.session.get(ModeloEquipamento, modelo_id)

    if modelo is None:
        raise NaoEncontradoError("Modelo não encontrado.")

    return modelo


def _validar_texto(nome, tipo, descricao):
    nome = (nome or "").strip()
    tipo = (tipo or "").strip()
    descricao = (descricao or "").strip() or None

    if not nome or not tipo:
        raise ValidacaoError("Informe o nome e o tipo da porta.")

    if len(nome) > 100:
        raise ValidacaoError(
            "O nome da porta deve ter no máximo 100 caracteres."
        )

    if len(tipo) > 100:
        raise ValidacaoError(
            "O tipo da porta deve ter no máximo 100 caracteres."
        )

    if descricao and len(descricao) > 500:
        raise ValidacaoError(
            "A descrição deve ter no máximo 500 caracteres."
        )

    return nome, tipo, descricao


def _validar_nome_unico(modelo_id, nome, porta_id=None):
    consulta = PortaAlimentacaoModelo.query.filter_by(
        modelo_id=modelo_id,
        nome=nome,
    )

    if porta_id is not None:
        consulta = consulta.filter(PortaAlimentacaoModelo.id != porta_id)

    if consulta.first():
        raise ConflitoError(
            "Já existe uma porta com esse nome neste modelo."
        )


def criar(modelo_id, nome, tipo, descricao=None):
    modelo = _buscar_modelo(modelo_id)
    nome, tipo, descricao = _validar_texto(nome, tipo, descricao)
    _validar_nome_unico(modelo.id, nome)

    porta = PortaAlimentacaoModelo(
        modelo_id=modelo.id,
        nome=nome,
        tipo=tipo,
        descricao=descricao,
    )

    try:
        db.session.add(porta)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return porta


def atualizar(porta_id, nome, tipo, descricao=None):
    porta = buscar(porta_id)
    nome, tipo, descricao = _validar_texto(nome, tipo, descricao)
    _validar_nome_unico(porta.modelo_id, nome, porta.id)

    porta.nome = nome
    porta.tipo = tipo
    porta.descricao = descricao

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return porta


def excluir(porta_id):
    porta = buscar(porta_id)

    try:
        db.session.delete(porta)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise