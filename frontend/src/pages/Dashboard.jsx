import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { usuario } = useAuth();

  return (
    <>
      <section className="titulo-pagina">
        <span className="etiqueta">GESTÃO DE INFRAESTRUTURA</span>
        <h1>Bem-vindo, {usuario?.nome}</h1>
        <p>Login funcionando. As telas de CRUD entram na próxima fase.</p>
      </section>

      <div className="cartao">
        <p>
          Usuário: <strong>{usuario?.nome}</strong>
        </p>
        <p>
          Papel: <strong>{usuario?.papel}</strong>
        </p>
      </div>
    </>
  );
}
