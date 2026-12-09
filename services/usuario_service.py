from sqlalchemy import func

from config import db
from models.usuarios import Usuario
from services.erros import (
    ConflitoError,
    CredenciaisInvalidasError,
    NaoEncontradoError,
    ValidacaoError,
)

PAPEIS = ("admin", "operador")


def autenticar(nome, senha):
    nome = (nome or "").strip()

    if not nome or not senha:
        raise CredenciaisInvalidasError("Usuário ou senha inválidos.")

    usuario = Usuario.query.filter(
        func.lower(Usuario.nome) == nome.lower()
    ).first()

    if usuario is None or not usuario.verificar_senha(senha):
        raise CredenciaisInvalidasError("Usuário ou senha inválidos.")

    return usuario


def listar(pagina, por_pagina, busca=None):
    consulta = Usuario.query

    if busca:
        consulta = consulta.filter(
            Usuario.nome.ilike(f"%{busca.strip()}%")
        )

    return consulta.order_by(Usuario.nome).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False,
    )


def buscar(usuario_id):
    usuario = db.session.get(Usuario, usuario_id)

    if usuario is None:
        raise NaoEncontradoError("Usuário não encontrado.")

    return usuario


def _validar_nome(nome, usuario_id=None):
    nome = (nome or "").strip()

    if not nome:
        raise ValidacaoError("O nome do usuário é obrigatório.")

    if len(nome) > 50:
        raise ValidacaoError(
            "O nome do usuário deve ter no máximo 50 caracteres."
        )

    consulta = Usuario.query.filter(
        func.lower(Usuario.nome) == nome.lower()
    )

    if usuario_id is not None:
        consulta = consulta.filter(Usuario.id != usuario_id)

    if consulta.first():
        raise ConflitoError("Já existe um usuário com esse nome.")

    return nome


def _validar_senha(senha, obrigatoria=True):
    if senha in (None, ""):
        if obrigatoria:
            raise ValidacaoError("A senha é obrigatória.")

        return None

    if len(senha) < 6:
        raise ValidacaoError(
            "A senha deve ter pelo menos 6 caracteres."
        )

    return senha


def _validar_papel(papel, padrao="operador"):
    papel = (papel or padrao).strip().lower()

    if papel not in PAPEIS:
        raise ValidacaoError(
            "Papel inválido. Use 'admin' ou 'operador'."
        )

    return papel


def _total_admins():
    return Usuario.query.filter_by(papel="admin").count()


def criar(nome, senha, papel="operador"):
    nome = _validar_nome(nome)
    senha = _validar_senha(senha)
    papel = _validar_papel(papel)

    usuario = Usuario(nome=nome, papel=papel)
    usuario.definir_senha(senha)

    try:
        db.session.add(usuario)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return usuario


def atualizar(usuario_id, nome, papel=None, senha=None):
    usuario = buscar(usuario_id)
    nome = _validar_nome(nome, usuario.id)
    papel = _validar_papel(papel, padrao=usuario.papel)
    senha = _validar_senha(senha, obrigatoria=False)

    if (
        usuario.papel == "admin"
        and papel != "admin"
        and _total_admins() <= 1
    ):
        raise ConflitoError(
            "Não é possível rebaixar o último administrador."
        )

    usuario.nome = nome
    usuario.papel = papel

    if senha is not None:
        usuario.definir_senha(senha)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return usuario


def excluir(usuario_id, solicitante_id):
    usuario = buscar(usuario_id)

    if usuario.id == solicitante_id:
        raise ConflitoError(
            "Você não pode excluir o próprio usuário."
        )

    if usuario.papel == "admin" and _total_admins() <= 1:
        raise ConflitoError(
            "Não é possível excluir o último administrador."
        )

    try:
        db.session.delete(usuario)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise