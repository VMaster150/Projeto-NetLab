from config import db
from models.interface_equipamento import InterfaceEquipamento
from models.interface_modelo import InterfaceModelo
from models.modelo_equipamento import ModeloEquipamento
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(modelo_id, pagina, por_pagina, busca=None):
    modelo = _buscar_modelo(modelo_id)

    consulta = InterfaceModelo.query.filter_by(modelo_id=modelo.id)

    if busca:
        consulta = consulta.filter(
            InterfaceModelo.nome.ilike(f"%{busca.strip()}%")
        )

    return consulta.order_by(InterfaceModelo.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(interface_id):
    interface = db.session.get(InterfaceModelo, interface_id)

    if interface is None:
        raise NaoEncontradoError("Interface do modelo não encontrada.")

    return interface


def _buscar_modelo(modelo_id):
    modelo = db.session.get(ModeloEquipamento, modelo_id)

    if modelo is None:
        raise NaoEncontradoError("Modelo não encontrado.")

    return modelo


def _validar_texto(nome, tipo):
    nome = (nome or "").strip()
    tipo = (tipo or "").strip()

    if not nome or not tipo:
        raise ValidacaoError("Informe o nome e o tipo da interface.")

    if len(nome) > 100:
        raise ValidacaoError(
            "O nome da interface deve ter no máximo 100 caracteres."
        )

    if len(tipo) > 100:
        raise ValidacaoError(
            "O tipo da interface deve ter no máximo 100 caracteres."
        )

    return nome, tipo


def _normalizar_booleano(valor):
    if isinstance(valor, str):
        return valor.strip().lower() in ("1", "true", "sim", "on")

    return bool(valor)


def _validar_nome_unico(modelo_id, nome, interface_id=None):
    consulta = InterfaceModelo.query.filter_by(
        modelo_id=modelo_id,
        nome=nome,
    )

    if interface_id is not None:
        consulta = consulta.filter(InterfaceModelo.id != interface_id)

    if consulta.first():
        raise ConflitoError(
            "Já existe uma interface com esse nome neste modelo."
        )


def criar(modelo_id, nome, tipo, habilitada=None, gerenciamento=None):
    modelo = _buscar_modelo(modelo_id)
    nome, tipo = _validar_texto(nome, tipo)
    _validar_nome_unico(modelo.id, nome)

    interface = InterfaceModelo(
        modelo_id=modelo.id,
        nome=nome,
        tipo=tipo,
        habilitada=(
            True if habilitada is None
            else _normalizar_booleano(habilitada)
        ),
        gerenciamento=(
            False if gerenciamento is None
            else _normalizar_booleano(gerenciamento)
        ),
    )

    try:
        db.session.add(interface)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return interface


def atualizar(interface_id, nome, tipo, habilitada=None, gerenciamento=None):
    interface = buscar(interface_id)
    nome, tipo = _validar_texto(nome, tipo)
    _validar_nome_unico(interface.modelo_id, nome, interface.id)

    interface.nome = nome
    interface.tipo = tipo

    if habilitada is not None:
        interface.habilitada = _normalizar_booleano(habilitada)

    if gerenciamento is not None:
        interface.gerenciamento = _normalizar_booleano(gerenciamento)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return interface


def excluir(interface_id):
    interface = buscar(interface_id)

    if InterfaceEquipamento.query.filter_by(
        interface_modelo_id=interface.id
    ).first():
        raise ConflitoError(
            "Não é possível excluir: esta interface está sendo usada "
            "por equipamentos."
        )

    try:
        db.session.delete(interface)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
