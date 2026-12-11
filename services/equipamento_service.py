from config import db
from models.conexao import Conexao
from models.equipamento import Equipamento
from models.fabricante import Fabricante
from models.interface_equipamento import InterfaceEquipamento
from models.modelo_equipamento import ModeloEquipamento
from models.regiao import Regiao
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(
    pagina,
    por_pagina,
    busca=None,
    regiao_id=None,
    fabricante_id=None,
    modelo_id=None,
):
    consulta = Equipamento.query

    if busca:
        consulta = consulta.filter(
            Equipamento.nome.ilike(f"%{busca.strip()}%")
        )

    if regiao_id is not None:
        consulta = consulta.filter_by(regiao_id=regiao_id)

    if fabricante_id is not None:
        consulta = consulta.filter_by(fabricante_id=fabricante_id)

    if modelo_id is not None:
        consulta = consulta.filter_by(modelo_id=modelo_id)

    return consulta.order_by(Equipamento.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(equipamento_id):
    equipamento = db.session.get(Equipamento, equipamento_id)

    if equipamento is None:
        raise NaoEncontradoError("Equipamento não encontrado.")

    return equipamento


def listar_interfaces(equipamento_id):
    equipamento = buscar(equipamento_id)

    return (
        InterfaceEquipamento.query
        .filter_by(equipamento_id=equipamento.id)
        .order_by(InterfaceEquipamento.nome)
        .all()
    )


def criar_interface(equipamento_id, nome, tipo):
    equipamento = buscar(equipamento_id)

    nome = (nome or "").strip()
    tipo = (tipo or "").strip()

    if not nome or not tipo:
        raise ValidacaoError(
            "Nome e tipo da interface são obrigatórios."
        )

    if len(nome) > 100:
        raise ValidacaoError(
            "O nome da interface deve ter no máximo 100 caracteres."
        )

    if len(tipo) > 100:
        raise ValidacaoError(
            "O tipo da interface deve ter no máximo 100 caracteres."
        )

    existente = InterfaceEquipamento.query.filter(
        InterfaceEquipamento.equipamento_id == equipamento.id,
        db.func.lower(InterfaceEquipamento.nome) == nome.lower(),
    ).first()

    if existente is not None:
        raise ConflitoError(
            "Já existe uma interface com esse nome neste equipamento."
        )

    interface = InterfaceEquipamento(
        equipamento_id=equipamento.id,
        nome=nome,
        tipo=tipo,
        habilitada=True,
    )

    try:
        db.session.add(interface)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return interface


def excluir_interface(equipamento_id, interface_id):
    equipamento = buscar(equipamento_id)

    interface = InterfaceEquipamento.query.filter_by(
        id=interface_id,
        equipamento_id=equipamento.id,
    ).first()

    if interface is None:
        raise NaoEncontradoError("Interface não encontrada.")

    conexao = Conexao.query.filter(
        db.or_(
            Conexao.interface_origem_id == interface.id,
            Conexao.interface_destino_id == interface.id,
        )
    ).first()

    if conexao is not None:
        raise ConflitoError(
            "Desconecte o cabo antes de excluir a interface."
        )

    try:
        db.session.delete(interface)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return interface


def _id_ou_none(valor, campo):
    if valor in (None, ""):
        return None

    try:
        return int(valor)
    except (TypeError, ValueError):
        raise ValidacaoError(f"O campo {campo} é inválido.")


def _validar_texto(nome, tipo):
    nome = (nome or "").strip()
    tipo = (tipo or "").strip()

    if not nome or not tipo:
        raise ValidacaoError("Nome e tipo são obrigatórios.")

    if len(nome) > 150:
        raise ValidacaoError("O nome deve ter no máximo 150 caracteres.")

    if len(tipo) > 50:
        raise ValidacaoError("O tipo deve ter no máximo 50 caracteres.")

    return nome, tipo


def _resolver_vinculos(regiao_id, fabricante_id, modelo_id):
    regiao_id = _id_ou_none(regiao_id, "regiao_id")
    fabricante_id = _id_ou_none(fabricante_id, "fabricante_id")
    modelo_id = _id_ou_none(modelo_id, "modelo_id")

    if regiao_id is None:
        raise ValidacaoError("A região é obrigatória.")

    regiao = db.session.get(Regiao, regiao_id)

    if regiao is None:
        raise ValidacaoError("A região informada não existe.")

    fabricante = None

    if fabricante_id is not None:
        fabricante = db.session.get(Fabricante, fabricante_id)

        if fabricante is None:
            raise ValidacaoError("O fabricante informado não existe.")

    modelo = None

    if modelo_id is not None:
        modelo = db.session.get(ModeloEquipamento, modelo_id)

        if modelo is None:
            raise ValidacaoError("O modelo informado não existe.")

        if fabricante is None:
            fabricante = modelo.fabricante
        elif modelo.fabricante_id != fabricante.id:
            raise ValidacaoError(
                "O modelo não pertence ao fabricante informado."
            )

    return regiao, fabricante, modelo


def criar(nome, tipo, regiao_id, fabricante_id=None, modelo_id=None):
    nome, tipo = _validar_texto(nome, tipo)
    regiao, fabricante, modelo = _resolver_vinculos(
        regiao_id, fabricante_id, modelo_id
    )

    equipamento = Equipamento(
        nome=nome,
        tipo=tipo,
        regiao_id=regiao.id,
        fabricante_id=fabricante.id if fabricante else None,
        modelo_id=modelo.id if modelo else None,
    )

    try:
        db.session.add(equipamento)
        db.session.flush()

        if modelo is not None:
            for interface_modelo in modelo.interfaces:
                if not interface_modelo.habilitada:
                    continue

                db.session.add(InterfaceEquipamento(
                    equipamento_id=equipamento.id,
                    interface_modelo_id=interface_modelo.id,
                    nome=interface_modelo.nome,
                    tipo=interface_modelo.tipo,
                    habilitada=True,
                ))

        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return equipamento


def atualizar(equipamento_id, nome, tipo, regiao_id):
    equipamento = buscar(equipamento_id)
    nome, tipo = _validar_texto(nome, tipo)

    regiao_id = _id_ou_none(regiao_id, "regiao_id")

    if regiao_id is None:
        raise ValidacaoError("A região é obrigatória.")

    regiao = db.session.get(Regiao, regiao_id)

    if regiao is None:
        raise ValidacaoError("A região informada não existe.")

    # Fabricante e modelo não mudam na edição: as interfaces do
    # equipamento já foram criadas a partir do modelo original.
    equipamento.nome = nome
    equipamento.tipo = tipo
    equipamento.regiao_id = regiao.id

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return equipamento


def excluir(equipamento_id):
    equipamento = buscar(equipamento_id)

    portas = (
        InterfaceEquipamento.query
        .filter_by(equipamento_id=equipamento.id)
        .all()
    )

    ids_portas = [porta.id for porta in portas]

    try:
        if ids_portas:
            conexoes = Conexao.query.filter(
                db.or_(
                    Conexao.interface_origem_id.in_(ids_portas),
                    Conexao.interface_destino_id.in_(ids_portas),
                )
            ).all()

            for conexao in conexoes:
                db.session.delete(conexao)

            for porta in portas:
                db.session.delete(porta)

        db.session.delete(equipamento)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise