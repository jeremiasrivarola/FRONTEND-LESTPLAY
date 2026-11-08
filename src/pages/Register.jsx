import { useState } from "react";
import { Link } from "react-router";

import AuthLayout, { AuthIcon } from "../components/AuthLayout.jsx";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

export default function Register() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  const [palavraPasse, setPalavraPasse] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [aCarregar, setACarregar] = useState(false);

  async function fazerRegisto(event) {
    event.preventDefault();

    setErro("");
    setSucesso("");

    if (palavraPasse !== confirmarPassword) {
      setErro("As palavras-passe não coincidem.");
      return;
    }

    setACarregar(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          palavra_passe: palavraPasse,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Não foi possível criar a conta."
        );
      }

      setSucesso("Conta criada com sucesso! Já podes iniciar sessão.");

      setNome("");
      setEmail("");
      setPalavraPasse("");
      setConfirmarPassword("");
      setMostrarPassword(false);
      setMostrarConfirmacao(false);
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

  return (
    <AuthLayout variant="register">
      <span className="auth-eyebrow">Junta-te à comunidade</span>

      <h1 className="auth-title">Criar conta</h1>

      <p className="auth-description">
        Começa a encontrar jogos perto de ti.
      </p>

      <form className="auth-form" onSubmit={fazerRegisto}>
        <div className="auth-field">
          <label htmlFor="register-nome">Nome completo</label>

          <div className="auth-input-wrap">
            <AuthIcon name="user" />

            <input
              id="register-nome"
              type="text"
              autoComplete="name"
              placeholder="Ex.: Mariana Silva"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              minLength={2}
              maxLength={150}
              disabled={aCarregar}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">E-mail</label>

          <div className="auth-input-wrap">
            <AuthIcon name="mail" />

            <input
              id="register-email"
              type="email"
              autoComplete="email"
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
          <label htmlFor="register-password">Palavra-passe</label>

          <div className="auth-input-wrap">
            <input
              id="register-password"
              type={mostrarPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              value={palavraPasse}
              onChange={(event) => setPalavraPasse(event.target.value)}
              minLength={8}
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
              aria-controls="register-password"
              disabled={aCarregar}
            >
              {mostrarPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="register-confirmar-password">
            Confirmar palavra-passe
          </label>

          <div className="auth-input-wrap">
            <input
              id="register-confirmar-password"
              type={mostrarConfirmacao ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repete a palavra-passe"
              value={confirmarPassword}
              onChange={(event) =>
                setConfirmarPassword(event.target.value)
              }
              minLength={8}
              disabled={aCarregar}
              required
            />

            <button
              className="auth-password-toggle"
              type="button"
              onClick={() =>
                setMostrarConfirmacao((anterior) => !anterior)
              }
              aria-label={
                mostrarConfirmacao
                  ? "Ocultar confirmação da palavra-passe"
                  : "Mostrar confirmação da palavra-passe"
              }
              aria-controls="register-confirmar-password"
              disabled={aCarregar}
            >
              {mostrarConfirmacao ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        {erro && (
          <p className="auth-message auth-message--error" role="alert">
            {erro}
          </p>
        )}

        {sucesso && (
          <p className="auth-message auth-message--success" role="status">
            {sucesso}
          </p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={aCarregar}
        >
          <AuthIcon name="register" />

          {aCarregar ? "A criar conta..." : "Criar a minha conta"}
        </button>
      </form>

      <p className="auth-footer">
        Já tens conta? <Link to="/login">Inicia sessão</Link>
      </p>
    </AuthLayout>
  );
}