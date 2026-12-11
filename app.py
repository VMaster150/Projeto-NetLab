from flask import Flask, jsonify
from flask_login import LoginManager

from config import db
from models.usuarios import Usuario
from services.erros import ErroDeNegocio

from rotas.conexoes import bp_conexoes
from rotas.conexoes_api import bp_conexoes_api
from rotas.regioes import bp_regioes
from rotas.equipamentos import bp_equipamentos
from rotas.fabricantes import bp_fabricantes
from rotas.modelos import bp_modelos
from rotas.sistema import bp_sistema
from rotas.login import bp_login
from rotas.usuarios import bp_usuarios

app = Flask(__name__)

app.config["SECRET_KEY"] = "chave-temporaria-netlab"
app.config["SQLALCHEMY_DATABASE_URI"] = (
    "postgresql://postgres:4548@localhost:5432/netlab"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Deixa acentos legíveis no JSON (em vez de \u00e7 etc.)
app.json.ensure_ascii = False

db.init_app(app)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.session_protection = "strong"


@login_manager.user_loader
def carregar_usuario(usuario_id):
    try:
        return db.session.get(Usuario, int(usuario_id))
    except (TypeError, ValueError):
        return None




@login_manager.unauthorized_handler
def nao_autenticado():
    # Em API não se redireciona para /login: devolve 401 em JSON.
    return jsonify({"erro": "Autenticação necessária."}), 401


@app.errorhandler(ErroDeNegocio)
def tratar_erro_de_negocio(erro):
    return jsonify({"erro": erro.mensagem}), erro.status


@app.errorhandler(404)
def nao_encontrado(erro):
    return jsonify({"erro": "Recurso não encontrado."}), 404


@app.errorhandler(500)
def erro_interno(erro):
    return jsonify({"erro": "Erro interno do servidor."}), 500


app.register_blueprint(bp_regioes)
app.register_blueprint(bp_equipamentos)
app.register_blueprint(bp_fabricantes)
app.register_blueprint(bp_modelos)
app.register_blueprint(bp_conexoes)
app.register_blueprint(bp_conexoes_api)
app.register_blueprint(bp_sistema)
app.register_blueprint(bp_login)
app.register_blueprint(bp_usuarios)



with app.app_context():
    db.create_all()

    admin = Usuario.query.filter_by(nome="admin").first()

    if admin is None:
        admin = Usuario(nome="admin", papel="admin")
        admin.definir_senha("netlab")
        db.session.add(admin)
        db.session.commit()
    elif admin.papel != "admin":
        admin.papel = "admin"
        db.session.commit()


if __name__ == "__main__":
    app.run(debug=True)
