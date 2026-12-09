import { Navigate, Route, Routes } from "react-router";

import useSessao from "./hooks/useSessao.js";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MeusPedidos from "./pages/MeusPedidos.jsx";
import AreaCriador from "./pages/AreaCriador.jsx";
import Administracao from "./pages/Administracao.jsx";
import Notificacoes from "./pages/Notificacoes.jsx";
import DetalhesAnuncio from "./pages/DetalhesAnuncio.jsx";

function Protegida({ tipos, children }) {
  const sessao = useSessao();

  if (!sessao) return <Navigate to="/login" replace />;
  if (tipos && !tipos.includes(sessao.tipo)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/meus-pedidos"
        element={
          <Protegida tipos={["jogador"]}>
            <MeusPedidos />
          </Protegida>
        }
      />
      <Route
        path="/area-criador"
        element={
          <Protegida tipos={["criador"]}>
            <AreaCriador />
          </Protegida>
        }
      />
      <Route
        path="/administracao"
        element={
          <Protegida tipos={["administrador"]}>
            <Administracao />
          </Protegida>
        }
      />
      <Route
        path="/notificacoes"
        element={
          <Protegida>
            <Notificacoes />
          </Protegida>
        }
      />
      <Route path="/jogos/:id" element={<DetalhesAnuncio />} />
    </Routes>
  );
}