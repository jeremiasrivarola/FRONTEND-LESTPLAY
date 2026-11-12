import { useState } from "react";
import { Link } from "react-router";

import Navbar from "../components/Navbar.jsx";
import { AuthIcon } from "../components/AuthLayout.jsx";

import "../Home.css";

const jogosDemo = [
  {
    id: 1,
    modalidade: "Futebol",
    titulo: "Futebol 5 ao fim da tarde",
    data: "2026-11-14",
    hora: "18:30",
    local: "Urban Soccer Lisboa",
    cidade: "Lisboa",
    inscritos: 7,
    capacidade: 10,
    descricao: "Jogo descontraído de futebol 5. Todos são bem-vindos.",
  },
  {
    id: 2,
    modalidade: "Padel",
    titulo: "Padel — nível intermédio",
    data: "2026-11-15",
    hora: "10:00",
    local: "Clube VII",
    cidade: "Lisboa",
    inscritos: 3,
    capacidade: 4,
    descricao: "Procuramos mais um participante para completar o jogo.",
  },
  {
    id: 3,
    modalidade: "Basquetebol",
    titulo: "Basquetebol descontraído",
    data: "2026-11-17",
    hora: "20:00",
    local: "Pavilhão do Restelo",
    cidade: "Belém",
    inscritos: 8,
    capacidade: 10,
    descricao: "Uma partida amigável para terminar o dia a jogar.",
  },
  {
    id: 4,
    modalidade: "Voleibol",
    titulo: "Voleibol entre amigos",
    data: "2026-11-18",
    hora: "19:00",
    local: "Pavilhão Municipal",
    cidade: "Viana do Castelo",
    inscritos: 9,
    capacidade: 12,
    descricao: "Jogo de voleibol aberto a diferentes níveis de experiência.",
  },
  {
    id: 5,
    modalidade: "Futebol",
    titulo: "Futebol de domingo",
    data: "2026-11-22",
    hora: "09:30",
    local: "Campo Municipal",
    cidade: "Valença",
    inscritos: 8,
    capacidade: 10,
    descricao: "Começa o domingo com uma partida de futebol.",
  },
  {
    id: 6,
    modalidade: "Ténis",
    titulo: "Ténis ao início da tarde",
    data: "2026-11-22",
    hora: "14:00",
    local: "Clube de Ténis",
    cidade: "Viana do Castelo",
    inscritos: 1,
    capacidade: 2,
    descricao: "Procuramos um parceiro para uma partida amigável.",
  },
];

function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatarData(data) {
  return new Date(`${data}T12:00:00`).toLocaleDateString("pt-PT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function correspondeAoHorario(hora, periodo) {
  const horas = Number(hora.split(":")[0]);

  if (periodo === "manha") return horas < 12;
  if (periodo === "tarde") return horas >= 12 && horas < 18;
  if (periodo === "noite") return horas >= 18;

  return true;
}

export default function Home() {
  const [pesquisa, setPesquisa] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [cidade, setCidade] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [ordem, setOrdem] = useState("proximos");

  const [mostrarFiltros, setMostrarFiltros] = useState(true);
  const [jogoSelecionado, setJogoSelecionado] = useState(null);

  const modalidades = [...new Set(jogosDemo.map((jogo) => jogo.modalidade))];
  const cidades = [...new Set(jogosDemo.map((jogo) => jogo.cidade))];

  const jogosFiltrados = jogosDemo
    .filter((jogo) => {
      const texto = normalizar(
        `${jogo.titulo} ${jogo.modalidade} ${jogo.local} ${jogo.cidade}`
      );

      return (
        texto.includes(normalizar(pesquisa.trim())) &&
        (!modalidade || jogo.modalidade === modalidade) &&
        (!cidade || jogo.cidade === cidade) &&
        (!data || jogo.data === data) &&
        correspondeAoHorario(jogo.hora, horario)
      );
    })
    .sort((a, b) => {
      if (ordem === "vagas") {
        return (
          b.capacidade - b.inscritos -
          (a.capacidade - a.inscritos)
        );
      }

      return `${a.data}T${a.hora}`.localeCompare(
        `${b.data}T${b.hora}`
      );
    });

  function limparFiltros() {
    setPesquisa("");
    setModalidade("");
    setCidade("");
    setData("");
    setHorario("");
    setOrdem("proximos");
  }

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <section className="home-hero">
          <div className="home-container">
            <span className="home-badge">
              <AuthIcon name="user" width="17" height="17" />
              A tua próxima equipa está aqui
            </span>

            <h1>
              Joga mais.
              <br />
              <span>Joga em conjunto.</span>
            </h1>

            <p>
              Encontra jogos perto de ti, conhece novas pessoas e entra
              em campo. Sem complicações.
            </p>

            <div className="home-hero-actions">
              <a className="home-button" href="#jogos">
                Encontrar jogo
              </a>

              <a className="home-text-link" href="#como-funciona">
                Como funciona? <span aria-hidden="true">›</span>
              </a>
            </div>
          </div>
        </section>

        <section className="home-games home-container" id="jogos">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">Perto de ti</span>
              <h2>Jogos disponíveis</h2>
              <p>Descobre o jogo certo e pede para participar.</p>
            </div>

            <button
              className="home-outline-button"
              type="button"
              aria-expanded={mostrarFiltros}
              aria-controls="filtros-jogos"
              onClick={() => setMostrarFiltros((anterior) => !anterior)}
            >
              Filtros
            </button>
          </div>

          {mostrarFiltros && (
            <div className="home-filters" id="filtros-jogos">
              <input
                type="search"
                aria-label="Pesquisar jogos"
                placeholder="Pesquisar jogos..."
                value={pesquisa}
                onChange={(event) => setPesquisa(event.target.value)}
              />

              <select
                aria-label="Modalidade"
                value={modalidade}
                onChange={(event) => setModalidade(event.target.value)}
              >
                <option value="">Todas as modalidades</option>

                {modalidades.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                aria-label="Localização"
                value={cidade}
                onChange={(event) => setCidade(event.target.value)}
              >
                <option value="">Qualquer localização</option>

                {cidades.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                type="date"
                aria-label="Data do jogo"
                value={data}
                onChange={(event) => setData(event.target.value)}
              />

              <select
                aria-label="Horário"
                value={horario}
                onChange={(event) => setHorario(event.target.value)}
              >
                <option value="">Qualquer horário</option>
                <option value="manha">Manhã</option>
                <option value="tarde">Tarde</option>
                <option value="noite">Noite</option>
              </select>

              <button
                className="home-clear-button"
                type="button"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            </div>
          )}

          <div className="home-results">
            <p aria-live="polite">
              {jogosFiltrados.length}{" "}
              {jogosFiltrados.length === 1
                ? "jogo encontrado"
                : "jogos encontrados"}
            </p>

            <select
              aria-label="Ordenar jogos"
              value={ordem}
              onChange={(event) => setOrdem(event.target.value)}
            >
              <option value="proximos">Mais próximos</option>
              <option value="vagas">Mais vagas</option>
            </select>
          </div>

          <div className="home-games-grid">
            {jogosFiltrados.map((jogo) => {
              const vagas = jogo.capacidade - jogo.inscritos;

              return (
                <article className="game-card" key={jogo.id}>
                  <div className="game-card-top">
                    <span className="game-icon">
                      <AuthIcon name="ball" width="27" height="27" />
                    </span>

                    <span className="game-status">Aberto</span>
                  </div>

                  <span className="game-category">
                    {jogo.modalidade}
                  </span>

                  <h3>{jogo.titulo}</h3>

                  <div className="game-info">
                    <p>
                      <span>Data</span>
                      <time dateTime={jogo.data}>
                        {formatarData(jogo.data)}
                      </time>
                    </p>

                    <p>
                      <span>Hora</span>
                      {jogo.hora}
                    </p>

                    <p>
                      <span>Local</span>
                      {jogo.local}, {jogo.cidade}
                    </p>
                  </div>

                  <div className="game-occupancy">
                    <div>
                      <span>
                        {jogo.inscritos} de {jogo.capacidade} jogadores
                      </span>

                      <span className="game-vacancies">
                        {vagas} {vagas === 1 ? "vaga" : "vagas"}
                      </span>
                    </div>

                    <progress
                      value={jogo.inscritos}
                      max={jogo.capacidade}
                      aria-label={`Ocupação de ${jogo.titulo}`}
                    />
                  </div>

                  <button
                    className="game-details"
                    type="button"
                    onClick={() => setJogoSelecionado(jogo)}
                  >
                    Ver detalhes
                    <span aria-hidden="true">›</span>
                  </button>
                </article>
              );
            })}
          </div>

          {jogosFiltrados.length === 0 && (
            <div className="home-empty">
              <p>Não existem jogos com os filtros selecionados.</p>

              <button
                className="home-outline-button"
                type="button"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            </div>
          )}

          <p className="home-demo-note">
            Jogos de demonstração — ainda não ligados à base de dados.
          </p>

          {jogoSelecionado && (
            <section
              className="home-selected-game"
              aria-label="Detalhes do jogo selecionado"
            >
              <div className="home-section-heading">
                <h2>{jogoSelecionado.titulo}</h2>

                <button
                  className="home-outline-button"
                  type="button"
                  onClick={() => setJogoSelecionado(null)}
                >
                  Fechar
                </button>
              </div>

              <p>{jogoSelecionado.descricao}</p>
              <p>
                {formatarData(jogoSelecionado.data)} às{" "}
                {jogoSelecionado.hora}
              </p>
              <p>
                {jogoSelecionado.local}, {jogoSelecionado.cidade}
              </p>

              <Link className="home-button" to="/login">
                Iniciar sessão
              </Link>
            </section>
          )}
        </section>

        <section
          className="home-how home-container"
          id="como-funciona"
        >
          <span className="home-eyebrow">Simples e rápido</span>
          <h2>Como funciona?</h2>

          <div className="home-how-grid">
            <article>
              <span>01</span>
              <h3>Encontra um jogo</h3>
              <p>Explora as modalidades, datas e locais disponíveis.</p>
            </article>

            <article>
              <span>02</span>
              <h3>Cria a tua conta</h3>
              <p>Regista-te para aceder às funcionalidades de jogador.</p>
            </article>

            <article>
              <span>03</span>
              <h3>Pede para participar</h3>
              <p>
                Esse será o próximo passo, quando ligarmos os jogos à API.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}