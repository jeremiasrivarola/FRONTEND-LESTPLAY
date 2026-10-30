import { Link } from "react-router";
import "../Auth.css";

export function AuthIcon({ name, ...props }) {
  const paths = {
    user: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),

    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),

    login: (
      <>
        <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
        <path d="m9 7 5 5-5 5M14 12H3" />
      </>
    ),

    register: (
      <>
        <circle cx="9" cy="7" r="3" />
        <path d="M3 21v-2a6 6 0 0 1 10-4.5" />
        <path d="m15 17 2 2 4-5" />
      </>
    ),

    arrow: <path d="m12 5-7 7 7 7M5 12h15" />,

    ball: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3c-2 4-1 7 2 9" />
        <path d="M20 8c-4-1-7 0-9 3" />
        <path d="M18 19c-1-4-3-6-7-6" />
        <path d="M7 20c3-2 4-5 3-8" />
        <path d="M3 10c3 2 6 2 9 0" />
      </>
    ),
  };

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export default function AuthLayout({ variant, children }) {
  const isRegister = variant === "register";

  return (
    <main className={`auth-page auth-page--${variant}`}>
      <aside className="auth-sidebar">
        <Link to="/" className="auth-brand" aria-label="LetsPlay — início">
          <span className="auth-brand-icon">
            <AuthIcon name="ball" width="28" height="28" />
          </span>

          <span>
            Lets<span className="auth-brand-highlight">Play</span>
          </span>
        </Link>

        <div className="auth-presentation">
          <span className="auth-badge">
            Feito para quem gosta de jogar
          </span>

          <h2>
            {isRegister
              ? "A tua equipa está à tua espera."
              : "É bom ter-te de volta ao jogo."}
          </h2>

          <p>
            Encontra pessoas, organiza partidas e vive o desporto à tua maneira.
          </p>
        </div>

    
      </aside>

      <section className="auth-main">
        <Link to="/" className="auth-back">
          <AuthIcon name="arrow" width="19" height="19" />
          Voltar
        </Link>

        <div className="auth-content">{children}</div>
      </section>
    </main>
  );
}