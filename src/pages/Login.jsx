import { useState } from "react";
import { Link } from "react-router";

import AuthLayout, { AuthIcon } from "../components/AuthLayout.jsx";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

export default function Login() {
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [sessao, setSessao] = useState(null);
  const [erro, setErro] = useState("");
  const [aCarregar, setACarregar] = useState(false);

  async function fazerLogin(event) {
    event.preventDefault();

    setErro("");
    setACarregar(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          palavra_passe: palavraPasse,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Não foi possível iniciar sessão."
        );
      }

      if (!dados.token) {
        throw new Error("A API não devolveu um token.");
      }

      const respostaPerfil = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${dados.token}`,
        },
      });

      const perfil = await respostaPerfil.json();

      if (!respostaPerfil.ok) {
        throw new Error(
          perfil.mensagem || "Não foi possível consultar o perfil."
        );
      }

      if (!perfil.utilizador) {
        throw new Error("A API não devolveu os dados do utilizador.");
      }

      setSessao({
        token: dados.token,
        utilizador: perfil.utilizador,
      });

      setPalavraPasse("");
      setMostrarPassword(false);
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? "Não foi possível contactar a API."
          : error.message
      );
    } finally {
      setACarregar(false);
    }
  }

  function terminarSessao() {
    setSessao(null);
    setEmail("");
    setPalavraPasse("");
    setMostrarPassword(false);
    setErro("");
  }

  if (sessao) {
    return (
      <AuthLayout variant="login">
        <span className="auth-eyebrow">Sessão iniciada</span>

        <h1 className="auth-title">
          Olá, {sessao.utilizador.nome}!
        </h1>

        <p className="auth-description">
          Bem-vindo à LetsPlay.
        </p>

        <div className="auth-profile">
          <p>{sessao.utilizador.email}</p>
          <p>Perfil: {sessao.utilizador.tipo_utilizador?.tipo}</p>
        </div>

        <button
          className="auth-submit"
          type="button"
          onClick={terminarSessao}
        >
          Terminar sessão
        </button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="login">
      <span className="auth-eyebrow">Bem-vindo de volta</span>

      <h1 className="auth-title">Iniciar sessão</h1>

      <p className="auth-description">
        Introduz os teus dados para continuar.
      </p>

      <form className="auth-form" onSubmit={fazerLogin}>
        <div className="auth-field">
          <label htmlFor="login-email">E-mail</label>

          <div className="auth-input-wrap">
            <AuthIcon name="mail" />

            <input
              id="login-email"
              type="email"
              autoComplete="username"
              placeholder="nome@exemplo.pt"
              value={email}
              onChange={(event) => {
                event.currentTarget.setCustomValidity("");
                setEmail(event.target.value);
              }}
              pattern={String.raw`[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+`}
              title="Introduz um email no formato nome@exemplo.pt."
              maxLength={254}
              onInvalid={(event) => {
                const input = event.currentTarget;

                if (input.validity.valueMissing) {
                  input.setCustomValidity("Introduz o teu email.");
                } else {
                  input.setCustomValidity(
                    "Introduz um email válido, por exemplo: nome@exemplo.pt."
                  );
                }
              }}
              disabled={aCarregar}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Palavra-passe</label>

          <div className="auth-input-wrap">
            <input
              id="login-password"
              type={mostrarPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="A tua palavra-passe"
              value={palavraPasse}
              onChange={(event) => setPalavraPasse(event.target.value)}
              disabled={aCarregar}
              required
            />

            <button
              className="auth-password-toggle"
              type="button"
              onClick={() => setMostrarPassword((anterior) => !anterior)}
              aria-label={
                mostrarPassword
                  ? "Ocultar palavra-passe"
                  : "Mostrar palavra-passe"
              }
              aria-controls="login-password"
              disabled={aCarregar}
            >
              {mostrarPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        <div className="auth-options">
          <label
            className="auth-remember"
            title="Disponível numa próxima etapa"
          >
            <input type="checkbox" disabled />
            Manter sessão iniciada
          </label>

          <button
            className="auth-forgot"
            type="button"
            title="Disponível numa próxima etapa"
            disabled
          >
            Esqueci-me da palavra-passe
          </button>
        </div>

        {erro && (
          <p className="auth-message auth-message--error" role="alert">
            {erro}
          </p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={aCarregar}
        >
          <AuthIcon name="login" />

          {aCarregar ? "A entrar..." : "Entrar"}
        </button>
      </form>

      <p className="auth-footer">
        Ainda não tens conta? <Link to="/register">Cria uma conta</Link>
      </p>
    </AuthLayout>
  );
}