from sqlalchemy import delete, or_, select

from config import db
from models.conexao import Conexao
from models.equipamento import Equipamento
from models.interface_equipamento import InterfaceEquipamento
from models.regiao import Regiao
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(pagina, por_pagina, busca=None):
    consulta = Regiao.query

    if busca:
        consulta = consulta.filter(Regiao.nome.ilike(f"%{busca.strip()}%"))

    return consulta.order_by(Regiao.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(regiao_id):
    regiao = db.session.get(Regiao, regiao_id)

    if regiao is None:
        raise NaoEncontradoError("Região não encontrada.")

    return regiao


def _resolver_pai(regiao_pai_id, regiao_atual=None):
    if regiao_pai_id in (None, ""):
        return None

    try:
        regiao_pai_id = int(regiao_pai_id)
    except (TypeError, ValueError):
        raise ValidacaoError("A região pai informada é inválida.")

    regiao_pai = db.session.get(Regiao, regiao_pai_id)

    if regiao_pai is None:
        raise ValidacaoError("A região pai informada não existe.")

    if regiao_atual is not None:
        atual = regiao_pai
        while atual is not None:
            if atual.id == regiao_atual.id:
                raise ConflitoError(
                    "Não é possível criar esse relacionamento, "
                    "pois ele formaria um ciclo."
                )
            atual = atual.regiao_pai

    return regiao_pai


def criar(nome, descricao=None, regiao_pai_id=None):
    nome = (nome or "").strip()

    if not nome:
        raise ValidacaoError("O nome da região é obrigatório.")

    regiao = Regiao(
        nome=nome,
        descricao=(descricao or "").strip() or None,
        regiao_pai=_resolver_pai(regiao_pai_id),
    )

    try:
        db.session.add(regiao)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return regiao


def atualizar(regiao_id, nome, descricao=None, regiao_pai_id=None):
    regiao = buscar(regiao_id)
    nome = (nome or "").strip()

    if not nome:
        raise ValidacaoError("O nome da região é obrigatório.")

    regiao.nome = nome
    regiao.descricao = (descricao or "").strip() or None
    regiao.regiao_pai = _resolver_pai(regiao_pai_id, regiao)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return regiao


def _niveis_da_arvore(regiao_id):
    """IDs da região separados por nível: [[pai], [filhos], [netos], ...]."""
    niveis = [[regiao_id]]

    while True:
        filhos = [
            filho.id
            for filho in Regiao.query.filter(
                Regiao.regiao_pai_id.in_(niveis[-1])
            ).all()
        ]

        if not filhos:
            return niveis

        niveis.append(filhos)


def _ids_da_arvore(regiao_id):
    return [id for nivel in _niveis_da_arvore(regiao_id) for id in nivel]


def dependencias(regiao_id):
    """Quantos itens serão apagados junto com a região."""
    buscar(regiao_id)
    ids = _ids_da_arvore(regiao_id)

    return {
        "subregioes": len(ids) - 1,
        "equipamentos": Equipamento.query.filter(
            Equipamento.regiao_id.in_(ids)
        ).count(),
    }


def excluir(regiao_id):
    buscar(regiao_id)
    niveis = _niveis_da_arvore(regiao_id)
    ids = [id for nivel in niveis for id in nivel]

    equipamentos = select(Equipamento.id).where(
        Equipamento.regiao_id.in_(ids)
    )
    interfaces = select(InterfaceEquipamento.id).where(
        InterfaceEquipamento.equipamento_id.in_(equipamentos)
    )

    try:
        # 1. Conexões (inclusive as que ligam esta região a equipamentos de fora).
        db.session.execute(
            delete(Conexao).where(
                or_(
                    Conexao.interface_origem_id.in_(interfaces),
                    Conexao.interface_destino_id.in_(interfaces),
                )
            )
        )

        # 2. Interfaces e equipamentos (de todos os níveis).
        db.session.execute(
            delete(InterfaceEquipamento).where(
                InterfaceEquipamento.equipamento_id.in_(equipamentos)
            )
        )
        db.session.execute(
            delete(Equipamento).where(Equipamento.regiao_id.in_(ids))
        )

        # 3. Regiões das folhas para a raiz (respeita a FK regiao_pai_id).
        for nivel in reversed(niveis):
            db.session.execute(
                delete(Regiao).where(Regiao.id.in_(nivel))
            )

        db.session.commit()
    except Exception:
        db.session.rollback()
        raise