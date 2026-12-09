from config import db
from models.equipamento import Equipamento
from models.fabricante import Fabricante
from models.interface_equipamento import InterfaceEquipamento
from models.interface_modelo import InterfaceModelo
from models.modelo_equipamento import ModeloEquipamento
from models.porta_alimentacao_modelo import PortaAlimentacaoModelo
from services.erros import ConflitoError, NaoEncontradoError, ValidacaoError


def listar(pagina, por_pagina, busca=None, fabricante_id=None):
    consulta = ModeloEquipamento.query

    if busca:
        termo = f"%{busca.strip()}%"

        consulta = consulta.join(Fabricante).filter(
            db.or_(
                ModeloEquipamento.modelo.ilike(termo),
                Fabricante.nome.ilike(termo),
            )
        )

    if fabricante_id is not None:
        consulta = consulta.filter(
            ModeloEquipamento.fabricante_id == fabricante_id
        )

    return consulta.order_by(ModeloEquipamento.modelo).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(modelo_id):
    modelo = db.session.get(ModeloEquipamento, modelo_id)

    if modelo is None:
        raise NaoEncontradoError("Modelo não encontrado.")

    return modelo


def contagens(modelo_id):
    modelo = buscar(modelo_id)

    return {
        "interfaces": InterfaceModelo.query.filter_by(
            modelo_id=modelo.id
        ).count(),
        "portas_alimentacao": PortaAlimentacaoModelo.query.filter_by(
            modelo_id=modelo.id
        ).count(),
    }


def _id_ou_none(valor, campo):
    if valor in (None, ""):
        return None

    try:
        return int(valor)
    except (TypeError, ValueError):
        raise ValidacaoError(f"O campo {campo} é inválido.")


def _converter_float(valor, campo, padrao=None):
    if valor in (None, ""):
        return padrao

    if isinstance(valor, str):
        valor = valor.strip().replace(",", ".")

    try:
        numero = float(valor)
    except (TypeError, ValueError):
        raise ValidacaoError(f"{campo} deve ser um número.")

    if numero < 0:
        raise ValidacaoError(f"{campo} não pode ser negativo.")

    return numero


def _normalizar_booleano(valor):
    if isinstance(valor, str):
        return valor.strip().lower() in ("1", "true", "sim", "on")

    return bool(valor)


def _validar_dados(
    fabricante_id,
    modelo,
    altura_u,
    profundidade_completa,
    fluxo_ar,
    peso,
    unidade_peso,
    modelo_id=None,
):
    fabricante_id = _id_ou_none(fabricante_id, "fabricante_id")

    if fabricante_id is None:
        raise ValidacaoError("Selecione um fabricante.")

    if db.session.get(Fabricante, fabricante_id) is None:
        raise ValidacaoError("O fabricante selecionado não existe.")

    modelo = (modelo or "").strip()

    if not modelo:
        raise ValidacaoError("Informe o nome do modelo.")

    if len(modelo) > 150:
        raise ValidacaoError(
            "O nome do modelo deve ter no máximo 150 caracteres."
        )

    consulta = ModeloEquipamento.query.filter_by(modelo=modelo)

    if modelo_id is not None:
        consulta = consulta.filter(ModeloEquipamento.id != modelo_id)

    if consulta.first():
        raise ConflitoError("Já existe um modelo com esse nome.")

    altura_u = _converter_float(altura_u, "A altura em U", padrao=0.0)
    peso = _converter_float(peso, "O peso", padrao=None)

    fluxo_ar = (fluxo_ar or "").strip() or None

    if fluxo_ar and len(fluxo_ar) > 50:
        raise ValidacaoError(
            "O fluxo de ar deve ter no máximo 50 caracteres."
        )

    unidade_peso = (unidade_peso or "").strip() or None

    if unidade_peso and len(unidade_peso) > 20:
        raise ValidacaoError(
            "A unidade de peso deve ter no máximo 20 caracteres."
        )

    return {
        "fabricante_id": fabricante_id,
        "modelo": modelo,
        "altura_u": altura_u,
        "profundidade_completa": _normalizar_booleano(
            profundidade_completa
        ),
        "fluxo_ar": fluxo_ar,
        "peso": peso,
        "unidade_peso": unidade_peso,
    }


def criar(
    fabricante_id,
    modelo,
    altura_u=None,
    profundidade_completa=None,
    fluxo_ar=None,
    peso=None,
    unidade_peso=None,
):
    dados = _validar_dados(
        fabricante_id,
        modelo,
        altura_u,
        profundidade_completa,
        fluxo_ar,
        peso,
        unidade_peso,
    )

    registro = ModeloEquipamento(**dados)

    try:
        db.session.add(registro)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return registro


def atualizar(
    modelo_id,
    fabricante_id,
    modelo,
    altura_u=None,
    profundidade_completa=None,
    fluxo_ar=None,
    peso=None,
    unidade_peso=None,
):
    registro = buscar(modelo_id)

    dados = _validar_dados(
        fabricante_id,
        modelo,
        altura_u,
        profundidade_completa,
        fluxo_ar,
        peso,
        unidade_peso,
        modelo_id=registro.id,
    )

    for campo, valor in dados.items():
        setattr(registro, campo, valor)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return registro


def excluir(modelo_id):
    registro = buscar(modelo_id)

    if Equipamento.query.filter_by(modelo_id=registro.id).first():
        raise ConflitoError(
            "Não é possível excluir: existem equipamentos com este modelo."
        )

    ids_interfaces = [interface.id for interface in registro.interfaces]

    if ids_interfaces:
        interface_em_uso = InterfaceEquipamento.query.filter(
            InterfaceEquipamento.interface_modelo_id.in_(ids_interfaces)
        ).first()

        if interface_em_uso:
            raise ConflitoError(
                "Não é possível excluir: as interfaces deste modelo "
                "estão sendo usadas por equipamentos."
            )

    try:
        db.session.delete(registro)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise