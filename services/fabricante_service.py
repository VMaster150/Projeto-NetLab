from config import db
from models.fabricante import Fabricante
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(pagina, por_pagina, busca=None):
    consulta = Fabricante.query

    if busca:
        consulta = consulta.filter(
            Fabricante.nome.ilike(f"%{busca.strip()}%")
        )

    return consulta.order_by(Fabricante.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(fabricante_id):
    fabricante = db.session.get(Fabricante, fabricante_id)
    if fabricante is None:
        raise NaoEncontradoError("Fabricante não encontrado.")
    return fabricante


def criar(nome):
    nome = (nome or "").strip()
    if not nome:
        raise ValidacaoError("O nome do fabricante é obrigatório.")
    if Fabricante.query.filter_by(nome=nome).first():
        raise ConflitoError("Já existe um fabricante com esse nome.")

    fabricante = Fabricante(nome=nome)
    try:
        db.session.add(fabricante)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    return fabricante


def atualizar(fabricante_id, nome):
    fabricante = buscar(fabricante_id)
    nome = (nome or "").strip()
    if not nome:
        raise ValidacaoError("O nome do fabricante é obrigatório.")
    existente = Fabricante.query.filter(
        Fabricante.nome == nome,
        Fabricante.id != fabricante_id
    ).first()
    if existente:
        raise ConflitoError("Já existe outro fabricante com esse nome.")
    try:
        fabricante.nome = nome
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    return fabricante


def excluir(fabricante_id):
    fabricante = buscar(fabricante_id)
    if fabricante.modelos:
        raise ConflitoError(
            "Não é possível excluir: existem modelos vinculados "
            "a este fabricante."
        )
    try:
        db.session.delete(fabricante)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
