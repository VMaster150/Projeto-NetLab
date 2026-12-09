from flask_login import UserMixin
from werkzeug.security import check_password_hash, generate_password_hash

from config import db


class Usuario(UserMixin, db.Model):
    __tablename__ = "usuarios"

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(50), nullable=False, unique=True)
    senha_hash = db.Column(db.String(255), nullable=False)
    papel = db.Column(db.String(20), nullable=False, default="operador")

    @property
    def is_admin(self):
        return self.papel == "admin"

    def definir_senha(self, senha):
        self.senha_hash = generate_password_hash(senha)

    def verificar_senha(self, senha):
        return check_password_hash(self.senha_hash, senha or "")

    def to_dict(self):
        return {
            "id": self.id,
            "nome": self.nome,
            "papel": self.papel,
        }