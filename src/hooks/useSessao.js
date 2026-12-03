import { useEffect, useState } from "react";

const CHAVE_TOKEN = "token";
const CHAVE_UTILIZADOR = "utilizador";

function normalizarTipo(valor) {
  const tipo = String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  if (tipo.startsWith("admin")) return "administrador";
  if (tipo.startsWith("criador")) return "criador";
  if (tipo.startsWith("jogador")) return "jogador";

  return tipo;
}

function lerSessao() {
  const token = localStorage.getItem(CHAVE_TOKEN);
  if (!token) return null;

  try {
    const utilizador = JSON.parse(localStorage.getItem(CHAVE_UTILIZADOR));
    if (!utilizador) return null;

    return {
      token,
      ...utilizador,
      tipo: normalizarTipo(utilizador.tipo_utilizador?.tipo),
    };
  } catch {
    return null;
  }
}

export function guardarSessao(token, utilizador) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_UTILIZADOR, JSON.stringify(utilizador));
  window.dispatchEvent(new Event("sessao-alterada"));
}

export function terminarSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_UTILIZADOR);
  window.dispatchEvent(new Event("sessao-alterada"));
}

export default function useSessao() {
  const [sessao, setSessao] = useState(lerSessao);

  useEffect(() => {
    const atualizar = () => setSessao(lerSessao());

    window.addEventListener("sessao-alterada", atualizar);
    window.addEventListener("storage", atualizar);

    return () => {
      window.removeEventListener("sessao-alterada", atualizar);
      window.removeEventListener("storage", atualizar);
    };
  }, []);

  return sessao;
}