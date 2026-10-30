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

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [aCarregar, setACarregar] = useState(false);

  async function fazerRegisto(event) {
    event.preventDefault();

    setErro("");
    setSucesso("");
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
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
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
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              value={palavraPasse}
              onChange={(event) => setPalavraPasse(event.target.value)}
              minLength={8}
              disabled={aCarregar}
              required
            />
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