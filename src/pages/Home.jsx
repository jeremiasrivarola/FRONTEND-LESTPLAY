// useEffect corre código quando a página abre (ex.: ir buscar os jogos à API)
// useState guarda valores que mudam e fazem a página atualizar
import { useEffect, useState } from "react";
import { Link } from "react-router";

import Navbar from "../components/Navbar.jsx";
import { AuthIcon } from "../components/AuthLayout.jsx";
import useSessao from "../hooks/useSessao.js";

import "../Home.css";

// Endereço da API: vem do ficheiro .env (VITE_API_URL).
// Se não existir, usa localhost:3000. O replace remove a "/" final, se houver.
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

// Quantos jogos aparecem em cada página
const JOGOS_POR_PAGINA = 6;

// Converte um anúncio devolvido pela API para o formato que os cartões usam
function converterAnuncio(anuncio) {
  // A API envia a data e a hora juntas (ex.: 2026-12-12T18:30:00.000Z)
  const data = new Date(anuncio.data);

  // Põe sempre 2 dígitos (ex.: 5 passa a 05)
  const dois = (n) => String(n).padStart(2, "0");

  // Sem sessão, a API envia o local como null. Usa texto vazio nesse caso
  const nomeLocal = anuncio.local ?? "";

  // O local vem como "Clube VII, Lisboa". Separa pela vírgula para obter a cidade
  const partes = nomeLocal.split(",").map((parte) => parte.trim());

  return {
    id: anuncio.id,
    modalidade: anuncio.modalidade,
    titulo: anuncio.titulo,
    descricao: anuncio.descricao,
    // Data no formato AAAA-MM-DD, usado no filtro de data
    data: `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`,
    // Hora no formato HH:mm
    hora: `${dois(data.getHours())}:${dois(data.getMinutes())}`,
    local: anuncio.local,
    // Se houver vírgula, a cidade é a última parte. Se não, usa o nome todo
    cidade: partes.length > 1 ? partes.at(-1) : nomeLocal,
    inscritos: anuncio.inscritos,
    capacidade: anuncio.capacidade,
  };
}

// Tira acentos e maiúsculas, para a pesquisa encontrar "ténis" ao escrever "tenis"
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Mostra a data como "sáb., 12 dez."
function formatarData(data) {
  return new Date(`${data}T12:00:00`).toLocaleDateString("pt-PT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Diz se uma hora cabe no período escolhido (manhã, tarde ou noite)
function correspondeAoHorario(hora, periodo) {
  const horas = Number(hora.split(":")[0]);

  if (periodo === "manha") return horas < 12;
  if (periodo === "tarde") return horas >= 12 && horas < 18;
  if (periodo === "noite") return horas >= 18;

  // Sem período escolhido, todos os jogos servem
  return true;
}

export default function Home() {
  // Sessão do utilizador (null se não tiver iniciado sessão)
  const sessao = useSessao();
  const token = sessao?.token;

  // ----- Jogos vindos da API -----
  const [jogos, setJogos] = useState([]); // lista de jogos
  const [aCarregar, setACarregar] = useState(true); // true enquanto espera pela API
  const [erroJogos, setErroJogos] = useState(""); // mensagem de erro, se houver

  // ----- Valores dos filtros -----
  const [pesquisa, setPesquisa] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [cidade, setCidade] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [ordem, setOrdem] = useState("proximos");

  // ----- Interface -----
  const [mostrarFiltros, setMostrarFiltros] = useState(true); // mostra/esconde filtros
  const [pagina, setPagina] = useState(1); // página atual da lista

  // Corre quando a página abre e sempre que a sessão muda (entrar ou sair)
  useEffect(() => {
    // Permite cancelar o pedido se saíres da página antes de acabar
    const controlador = new AbortController();

    async function carregarJogos() {
      try {
        // Pedido GET à rota /anuncios. Com sessão, envia o token para a API
        // devolver também o local dos jogos
        const resposta = await fetch(`${API_URL}/anuncios`, {
          signal: controlador.signal,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        // Se a API respondeu com erro (ex.: 500), lança um erro
        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os jogos.");
        }

        const dados = await resposta.json();

        // Converte cada anúncio para o formato dos cartões e guarda a lista
        setJogos(dados.map(converterAnuncio));
        setErroJogos("");
      } catch (error) {
        // Ignora o erro causado por cancelar o pedido de propósito
        if (error.name !== "AbortError") {
          setErroJogos(
            // TypeError = não conseguiu ligar à API (desligada, porta errada, CORS)
            error instanceof TypeError
              ? "Não foi possível contactar a API."
              : error.message
          );
        }
      } finally {
        // Termina o "A carregar...", com sucesso ou erro
        if (!controlador.signal.aborted) setACarregar(false);
      }
    }

    carregarJogos();

    // Ao sair da página, cancela o pedido que ainda esteja a decorrer
    return () => controlador.abort();
  }, [token]); // volta a carregar quando se inicia ou termina a sessão

  // Listas sem repetições para preencher as opções dos filtros
  const modalidades = [...new Set(jogos.map((jogo) => jogo.modalidade))];
  const cidades = [...new Set(jogos.map((jogo) => jogo.cidade))];

  // Aplica os filtros e a ordenação à lista de jogos
  const jogosFiltrados = jogos
    .filter((jogo) => {
      // Junta os campos onde a pesquisa por texto procura
      const texto = normalizar(
        `${jogo.titulo} ${jogo.modalidade} ${jogo.local ?? ""} ${jogo.cidade}`
      );

      // O jogo só aparece se cumprir TODAS as condições.
      // Um filtro vazio ("") deixa passar todos os jogos.
      // O filtro de cidade só conta para quem tem sessão.
      return (
        texto.includes(normalizar(pesquisa.trim())) &&
        (!modalidade || jogo.modalidade === modalidade) &&
        (!sessao || !cidade || jogo.cidade === cidade) &&
        (!data || jogo.data === data) &&
        correspondeAoHorario(jogo.hora, horario)
      );
    })
    .sort((a, b) => {
      // "Mais vagas": o jogo com mais vagas livres vem primeiro
      if (ordem === "vagas") {
        return (
          b.capacidade - b.inscritos -
          (a.capacidade - a.inscritos)
        );
      }

      // "Mais próximos": ordena por data e hora, da mais cedo para a mais tarde
      return `${a.data}T${a.hora}`.localeCompare(
        `${b.data}T${b.hora}`
      );
    });

  // Número total de páginas (pelo menos 1)
  const totalPaginas = Math.max(
    1,
    Math.ceil(jogosFiltrados.length / JOGOS_POR_PAGINA)
  );

  // Garante que a página atual nunca passa do total (ex.: depois de filtrar)
  const paginaAtual = Math.min(pagina, totalPaginas);

  // Só os jogos da página atual (6 de cada vez)
  const jogosDaPagina = jogosFiltrados.slice(
    (paginaAtual - 1) * JOGOS_POR_PAGINA,
    paginaAtual * JOGOS_POR_PAGINA
  );

  // Muda de página e sobe até ao início da lista de jogos
  function irParaPagina(numero) {
    setPagina(numero);
    document.getElementById("jogos")?.scrollIntoView({ behavior: "smooth" });
  }

  // Muda um filtro e volta à página 1
  function alterar(setter) {
    return (event) => {
      setter(event.target.value);
      setPagina(1);
    };
  }

  // Repõe todos os filtros no valor inicial
  function limparFiltros() {
    setPesquisa("");
    setModalidade("");
    setCidade("");
    setData("");
    setHorario("");
    setOrdem("proximos");
    setPagina(1);
  }

  return (
    <div className="home-page">
      {/* Barra de navegação do topo (muda consoante a sessão) */}
      <Navbar />

      <main>
        {/* Zona de apresentação, com o título grande */}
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
              {/* #jogos desce até à secção com id="jogos" */}
              <a className="home-button" href="#jogos">
                Encontrar jogo
              </a>

              <a className="home-text-link" href="#como-funciona">
                Como funciona? <span aria-hidden="true">›</span>
              </a>
            </div>
          </div>
        </section>

        {/* Secção dos jogos disponíveis */}
        <section className="home-games home-container" id="jogos">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">Perto de ti</span>
              <h2>Jogos disponíveis</h2>
              <p>Descobre o jogo certo e pede para participar.</p>
            </div>

            {/* Botão que mostra ou esconde a barra de filtros */}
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

          {/* Barra de filtros (só aparece se mostrarFiltros for true) */}
          {mostrarFiltros && (
            <div className="home-filters" id="filtros-jogos">
              <input
                type="search"
                aria-label="Pesquisar jogos"
                placeholder="Pesquisar jogos..."
                value={pesquisa}
                onChange={alterar(setPesquisa)}
              />

              {/* As opções vêm dos jogos carregados da API */}
              <select
                aria-label="Modalidade"
                value={modalidade}
                onChange={alterar(setModalidade)}
              >
                <option value="">Todas as modalidades</option>

                {modalidades.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              {/* O filtro de localização só aparece a quem tem sessão */}
              {sessao && (
                <select
                  aria-label="Localização"
                  value={cidade}
                  onChange={alterar(setCidade)}
                >
                  <option value="">Qualquer localização</option>

                  {cidades.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              )}

              <input
                type="date"
                aria-label="Data do jogo"
                value={data}
                onChange={alterar(setData)}
              />

              <select
                aria-label="Horário"
                value={horario}
                onChange={alterar(setHorario)}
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

          {/* Contagem de resultados e ordenação */}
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
              onChange={alterar(setOrdem)}
            >
              <option value="proximos">Mais próximos</option>
              <option value="vagas">Mais vagas</option>
            </select>
          </div>

          {/* Mensagem enquanto a API ainda não respondeu */}
          {aCarregar && (
            <p className="home-demo-note">A carregar jogos...</p>
          )}

          {/* Mensagem de erro, se a API falhou */}
          {erroJogos && (
            <p className="auth-message auth-message--error" role="alert">
              {erroJogos}
            </p>
          )}

          {/* Grelha de cartões: um cartão por cada jogo da página atual */}
          <div className="home-games-grid">
            {jogosDaPagina.map((jogo) => {
              // Vagas livres. Math.max evita números negativos
              const vagas = Math.max(jogo.capacidade - jogo.inscritos, 0);

              return (
                // key ajuda o React a identificar cada cartão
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

                    {/* Com sessão mostra o local. Sem sessão, convida a iniciar sessão */}
                    <p>
                      <span>Local</span>
                      {sessao ? (
                        jogo.local
                      ) : (
                        <Link to="/login">Inicia sessão para ver o local</Link>
                      )}
                    </p>
                  </div>

                  {/* Barra de ocupação: inscritos em relação à capacidade */}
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

                  {/* Abre a página de detalhes deste anúncio */}
                  <Link className="game-details" to={`/jogos/${jogo.id}`}>
                    Ver detalhes
                    <span aria-hidden="true">›</span>
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Botões de página: só aparecem se houver mais de uma página */}
          {totalPaginas > 1 && (
            <nav className="home-pagination" aria-label="Paginação dos jogos">
              <button
                type="button"
                onClick={() => irParaPagina(paginaAtual - 1)}
                disabled={paginaAtual === 1}
              >
                Anterior
              </button>

              {/* Cria um botão por cada página: 1, 2, 3... */}
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
                (numero) => (
                  <button
                    key={numero}
                    type="button"
                    className={numero === paginaAtual ? "ativa" : ""}
                    aria-current={numero === paginaAtual ? "page" : undefined}
                    onClick={() => irParaPagina(numero)}
                  >
                    {numero}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => irParaPagina(paginaAtual + 1)}
                disabled={paginaAtual === totalPaginas}
              >
                Seguinte
              </button>
            </nav>
          )}

          {/* Só aparece se já carregou, não houve erro e nenhum jogo passa nos filtros */}
          {!aCarregar && !erroJogos && jogosFiltrados.length === 0 && (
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
        </section>

        {/* Secção "Como funciona?", para onde o link da zona de apresentação desce */}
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