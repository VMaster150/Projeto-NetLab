
from config import db


class Conexao(db.Model):
    __tablename__ = "conexoes"

    id = db.Column(db.Integer, primary_key=True)

    interface_origem_id = db.Column(
        db.Integer,
        db.ForeignKey("interfaces_equipamento.id"),
        nullable=False,
        unique=True
    )

    interface_destino_id = db.Column(
        db.Integer,
        db.ForeignKey("interfaces_equipamento.id"),
        nullable=False,
        unique=True
    )

    tipo_cabo = db.Column(
        db.String(50),
        nullable=False,
        default="Ethernet"
    )

    descricao = db.Column(
        db.String(250),
        nullable=True
    )

    interface_origem = db.relationship(
        "InterfaceEquipamento",
        foreign_keys=[interface_origem_id]
    )

    interface_destino = db.relationship(
        "InterfaceEquipamento",
        foreign_keys=[interface_destino_id]
    )

    def to_dict(self):
        origem = self.interface_origem
        destino = self.interface_destino

        return {
            "id": self.id,
            "tipo_cabo": self.tipo_cabo,
            "descricao": self.descricao,
            "interface_origem_id": self.interface_origem_id,
            "interface_origem_nome": origem.nome if origem else None,
            "equipamento_origem_id": (
                origem.equipamento_id if origem else None
            ),
            "equipamento_origem_nome": (
                origem.equipamento.nome
                if origem and origem.equipamento
                else None
            ),
            "interface_destino_id": self.interface_destino_id,
            "interface_destino_nome": destino.nome if destino else None,
            "equipamento_destino_id": (
                destino.equipamento_id if destino else None
            ),
            "equipamento_destino_nome": (
                destino.equipamento.nome
                if destino and destino.equipamento
                else None
            ),
        }

    def __repr__(self):
        return f"<Conexao {self.id}>"
