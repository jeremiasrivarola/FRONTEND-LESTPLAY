import { Link } from "react-router";
import logoIcon from "../assets/icone_voleibol_vetor.svg";

export default function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-navbar" aria-label="Navegação principal">
        <Link to="/" className="site-brand" aria-label="LetsPlay — início">
          <img src={logoIcon} alt="" />

          <span>
            Lets<span>Play</span>
          </span>
        </Link>

        <a href="#jogos" className="site-nav-link">
          Encontrar jogos
        </a>

        <div className="site-nav-actions">
          <Link to="/login" className="site-login-link">
            Iniciar sessão
          </Link>

          <Link to="/register" className="home-button">
            Criar conta
          </Link>
        </div>
      </nav>
    </header>
  );
}