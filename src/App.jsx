import { Link, Route, Routes } from "react-router";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <main className="pagina">
            <div className="botoes-iniciais">
              <Link className="botao" to="/login">
                Login
              </Link>

              <Link className="botao" to="/register">
                Registo
              </Link>
            </div>
          </main>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}