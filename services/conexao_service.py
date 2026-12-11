from sqlalchemy import or_, select

from config import db
from models.conexao import Conexao
from models.interface_equipamento import InterfaceEquipamento
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(equipamento_id=None):
    consulta = Conexao.query

    if equipamento_id is not None:
        interfaces = select(InterfaceEquipamento.id).where(
            InterfaceEquipamento.equipamento_id == equipamento_id
        )

        consulta = consulta.filter(
            or_(
                Conexao.interface_origem_id.in_(interfaces),
                Conexao.interface_destino_id.in_(interfaces),
            )
        )

    return consulta.order_by(Conexao.id).all()


def buscar(conexao_id):
    conexao = db.session.get(Conexao, conexao_id)

    if conexao is None:
        raise NaoEncontradoError("Conexão não encontrada.")

    return conexao


def _interface(interface_id, campo):
    try:
        interface_id = int(interface_id)
    except (TypeError, ValueError):
        raise ValidacaoError(f"O campo {campo} é inválido.")

    interface = db.session.get(InterfaceEquipamento, interface_id)

    if interface is None:
        raise ValidacaoError(
            f"A interface informada em {campo} não existe."
        )

    return interface


def criar(
    interface_origem_id,
    interface_destino_id,
    tipo_cabo="Ethernet",
    descricao=None,
):
    origem = _interface(interface_origem_id, "interface_origem_id")
    destino = _interface(interface_destino_id, "interface_destino_id")

    if origem.id == destino.id:
        raise ValidacaoError("Escolha duas interfaces diferentes.")

    if not origem.habilitada or not destino.habilitada:
        raise ValidacaoError("As duas interfaces precisam estar habilitadas.")

    if origem.equipamento_id == destino.equipamento_id:
        raise ValidacaoError(
            "Escolha interfaces de equipamentos diferentes."
        )

    tipo_cabo = (tipo_cabo or "").strip() or "Ethernet"

    if len(tipo_cabo) > 50:
        raise ValidacaoError(
            "O tipo de cabo deve ter no máximo 50 caracteres."
        )

    descricao = (descricao or "").strip() or None

    if descricao is not None and len(descricao) > 250:
        raise ValidacaoError(
            "A descrição deve ter no máximo 250 caracteres."
        )

    existente = Conexao.query.filter(
        or_(
            Conexao.interface_origem_id.in_([origem.id, destino.id]),
            Conexao.interface_destino_id.in_([origem.id, destino.id]),
        )
    ).first()

    if existente is not None:
        raise ConflitoError("Uma das interfaces já está conectada.")

    conexao = Conexao(
        interface_origem_id=origem.id,
        interface_destino_id=destino.id,
        tipo_cabo=tipo_cabo,
        descricao=descricao,
    )

    try:
        db.session.add(conexao)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return conexao


def excluir(conexao_id):
    conexao = buscar(conexao_id)

    try:
        db.session.delete(conexao)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
