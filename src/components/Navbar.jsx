import { Link, NavLink, useNavigate } from "react-router";
import logoIcon from "../assets/icone_voleibol_vetor.svg";
import useSessao, { terminarSessao } from "../hooks/useSessao.js";

const LINKS_POR_TIPO = {
  jogador: [
    { to: "/meus-pedidos", texto: "Os meus pedidos" },
    { to: "/notificacoes", texto: "Notificações" },
  ],
  criador: [
    { to: "/area-criador", texto: "Área do criador" },
    { to: "/notificacoes", texto: "Notificações" },
  ],
  administrador: [
    { to: "/administracao", texto: "Administração" },
    { to: "/notificacoes", texto: "Notificações" },
  ],
};

export default function Navbar() {
  const sessao = useSessao();
  const navigate = useNavigate();

  const links = sessao ? LINKS_POR_TIPO[sessao.tipo] ?? [] : [];

  function sair() {
    terminarSessao();
    navigate("/");
  }

  return (
    <header className="site-header">
      <nav className="site-navbar" aria-label="Navegação principal">
        <Link to="/" className="site-brand" aria-label="LetsPlay — início">
          <img src={logoIcon} alt="" />
          <span>
            Lets<span>Play</span>
          </span>
        </Link>

        <div className="site-nav-links">
          <NavLink to="/" end className="site-nav-link">
            Encontrar jogos
          </NavLink>

          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="site-nav-link">
              {link.texto}
            </NavLink>
          ))}
        </div>

        <div className="site-nav-actions">
          {sessao ? (
            <>
              <span className="site-user-name">{sessao.nome}</span>

              <button type="button" className="home-button" onClick={sair}>
                Terminar sessão
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="site-login-link">
                Iniciar sessão
              </Link>

              <Link to="/register" className="home-button">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}