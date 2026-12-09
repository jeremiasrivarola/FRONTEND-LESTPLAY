// useEffect corre código quando a página abre (ir buscar o anúncio à API)
// useState guarda valores que mudam e fazem a página atualizar
import { useEffect, useState } from "react";

// useParams lê o número que vem no endereço (/jogos/3 -> id = "3")
import { Link, useParams } from "react-router";

// Componentes do mapa (Leaflet) e a biblioteca base para o ícone do marcador
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";

// Estilos do Leaflet (sem isto o mapa aparece partido) e imagens do marcador
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

import Navbar from "../components/Navbar.jsx";
import { AuthIcon } from "../components/AuthLayout.jsx";
import useSessao from "../hooks/useSessao.js";

import "../Home.css";
import "../Detalhes.css";

// Endereço da API: vem do ficheiro .env (VITE_API_URL)
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

// O Vite não encontra os ícones do Leaflet sozinho, por isso definimos aqui
const iconeMarcador = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41], // ponta do marcador fica em cima da coordenada
});

// Texto mostrado para cada estado vindo da base de dados
const TEXTO_ESTADO = {
  ATIVO: "Aberto",
  CANCELADO: "Cancelado",
  CONCLUIDO: "Concluído",
  REMOVIDO: "Removido",
};

// Põe a primeira letra em maiúscula ("sábado" -> "Sábado")
function maiuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Mostra a data por extenso, ex.: "Sábado, 12 de dezembro"
function formatarDataLonga(iso) {
  return maiuscula(
    new Date(iso).toLocaleDateString("pt-PT", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
  );
}

// Mostra a hora, ex.: "18:30"
function formatarHora(iso) {
  return new Date(iso).toLocaleTimeString("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Iniciais do nome para o círculo do criador (ex.: "Ricardo Martins" -> "RM")
function iniciais(nome) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export default function DetalhesAnuncio() {
  const { id } = useParams(); // número do anúncio que vem no endereço
  const sessao = useSessao(); // null se não tiver sessão iniciada
  const token = sessao?.token;

  const [anuncio, setAnuncio] = useState(null); // dados do anúncio
  const [aCarregar, setACarregar] = useState(true); // true enquanto espera pela API
  const [erro, setErro] = useState(""); // mensagem de erro, se houver

  // Corre quando a página abre, quando o id muda e quando a sessão muda
  useEffect(() => {
    // Permite cancelar o pedido se saíres da página antes de acabar
    const controlador = new AbortController();

    async function carregarAnuncio() {
      try {
        // Com sessão, envia o token para a API devolver também o local
        const resposta = await fetch(`${API_URL}/anuncios/${id}`, {
          signal: controlador.signal,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        // 404 = o anúncio não existe
        if (resposta.status === 404) {
          throw new Error("Este anúncio não existe.");
        }

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar o anúncio.");
        }

        setAnuncio(await resposta.json());
        setErro("");
      } catch (error) {
        // Ignora o erro causado por cancelar o pedido de propósito
        if (error.name !== "AbortError") {
          setErro(
            // TypeError = não conseguiu ligar à API
            error instanceof TypeError
              ? "Não foi possível contactar a API."
              : error.message
          );
        }
      } finally {
        if (!controlador.signal.aborted) setACarregar(false);
      }
    }

    carregarAnuncio();

    // Ao sair da página, cancela o pedido que ainda esteja a decorrer
    return () => controlador.abort();
  }, [id, token]);

  // Vagas livres. Math.max evita números negativos
  const vagas = anuncio
    ? Math.max(anuncio.capacidade - anuncio.inscritos, 0)
    : 0;

  // Coordenadas [latitude, longitude]. Só existem se a API enviou o local
  // (utilizador com sessão) e o local tem as duas coordenadas preenchidas
  const coordenadas =
    anuncio?.local?.latitude != null && anuncio?.local?.longitude != null
      ? [anuncio.local.latitude, anuncio.local.longitude]
      : null;

  return (
    <div className="home-page">
      {/* Barra de navegação do topo */}
      <Navbar />

      <main className="detalhe-container">
        {/* Link para voltar à lista de jogos */}
        <Link to="/" className="detalhe-voltar">
          <span aria-hidden="true">←</span> Voltar aos jogos
        </Link>

        {/* Mensagem enquanto a API ainda não respondeu */}
        {aCarregar && <p className="home-demo-note">A carregar anúncio...</p>}

        {/* Mensagem de erro, se a API falhou ou o anúncio não existe */}
        {erro && (
          <p className="auth-message auth-message--error" role="alert">
            {erro}
          </p>
        )}

        {/* Só desenha a página quando o anúncio já foi carregado */}
        {anuncio && (
          <div className="detalhe-layout">
            {/* ===== Coluna principal (esquerda) ===== */}
            <div className="detalhe-principal">
              {/* Cartão com o título e as informações do jogo */}
              <section className="detalhe-card">
                <div className="detalhe-cabecalho">
                  <span className="game-icon detalhe-icone">
                    <AuthIcon name="ball" width="34" height="34" />
                  </span>

                  <div>
                    <div className="detalhe-etiquetas">
                      <span className="game-category">
                        {anuncio.modalidade}
                      </span>

                      {/* Estado do anúncio (Aberto, Cancelado...) */}
                      <span className="game-status">
                        {TEXTO_ESTADO[anuncio.estado.toUpperCase()] ??
                          anuncio.estado}
                      </span>
                    </div>

                    <h1>{anuncio.titulo}</h1>

                    {/* Subtítulo: só aparece se a categoria tiver descrição */}
                    {anuncio.subtitulo && (
                      <p className="detalhe-subtitulo">{anuncio.subtitulo}</p>
                    )}
                  </div>
                </div>

                {/* Os quatro quadrados: data, hora, local e participantes */}
                <div className="detalhe-info">
                  <div>
                    <span>Data</span>
                    <strong>{formatarDataLonga(anuncio.data)}</strong>
                  </div>

                  <div>
                    <span>Hora</span>
                    <strong>{formatarHora(anuncio.data)}</strong>
                  </div>

                  <div>
                    <span>Local</span>
                    <strong>
                      {/* Com sessão mostra o local. Sem sessão, convida a entrar */}
                      {anuncio.local ? (
                        anuncio.local.nome
                      ) : (
                        <Link to="/login">Inicia sessão para ver o local</Link>
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Participantes</span>
                    <strong>
                      {anuncio.inscritos} de {anuncio.capacidade} jogadores
                    </strong>
                  </div>
                </div>

                <hr className="detalhe-linha" />

                <h2>Sobre o jogo</h2>
                <p className="detalhe-texto">{anuncio.descricao}</p>
              </section>

              {/* Cartão da localização: só mostra o local a quem tem sessão */}
              <section className="detalhe-card">
                <div className="detalhe-cabecalho-local">
                  <div>
                    <h2>Localização</h2>

                    <p className="detalhe-subtitulo">
                      {anuncio.local
                        ? anuncio.local.nome
                        : "Disponível para utilizadores com sessão iniciada."}
                    </p>
                  </div>

                  {/* Botão que abre a coordenada no Google Maps (num novo separador) */}
                  {coordenadas && (
                    <a
                      className="home-outline-button"
                      href={`https://www.google.com/maps/search/?api=1&query=${coordenadas[0]},${coordenadas[1]}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir no Google Maps
                    </a>
                  )}

                  {/* Sem sessão: botão para iniciar sessão */}
                  {!anuncio.local && (
                    <Link className="home-button" to="/login">
                      Iniciar sessão
                    </Link>
                  )}
                </div>

                {/* Mapa do OpenStreetMap, só se houver coordenadas */}
                {coordenadas && (
                  <div className="detalhe-mapa">
                    <MapContainer
                      center={coordenadas}
                      zoom={15}
                      scrollWheelZoom={false}
                    >
                      {/* As imagens do mapa vêm dos servidores do OpenStreetMap */}
                      <TileLayer
                        attribution='&copy; Contribuidores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      {/* Marcador na posição do jogo */}
                      <Marker position={coordenadas} icon={iconeMarcador} />
                    </MapContainer>
                  </div>
                )}
              </section>
            </div>

            {/* ===== Coluna lateral (direita) ===== */}
            <aside className="detalhe-lateral">
              {/* Cartão das vagas e dos botões de ação */}
              <section className="detalhe-card">
                <div className="detalhe-vagas">
                  <p>
                    <strong>{vagas}</strong>{" "}
                    {vagas === 1 ? "vaga disponível" : "vagas disponíveis"}
                  </p>
                </div>

                {/* Barra de ocupação: inscritos em relação à capacidade */}
                <progress
                  className="detalhe-progresso"
                  value={anuncio.inscritos}
                  max={anuncio.capacidade}
                  aria-label="Ocupação do jogo"
                />

                <p className="detalhe-confirmados">
                  {anuncio.inscritos} de {anuncio.capacidade} jogadores
                  confirmados
                </p>

                {/* Botões sem ação, por agora */}
                <button className="home-button detalhe-botao" type="button">
                  Solicitar participação
                </button>

                <button
                  className="home-outline-button detalhe-botao"
                  type="button"
                >
                  Contactar criador
                </button>

                <button className="detalhe-denunciar" type="button">
                  Denunciar anúncio
                </button>
              </section>

              {/* Cartão do criador do anúncio */}
              <section className="detalhe-card detalhe-criador">
                <span className="detalhe-avatar">
                  {iniciais(anuncio.criador.nome)}
                </span>

                <div>
                  <span>Criado por</span>
                  <strong>{anuncio.criador.nome}</strong>

                  <p>
                    Membro desde{" "}
                    {new Date(anuncio.criador.membroDesde).getFullYear()} ·{" "}
                    {anuncio.criador.jogos}{" "}
                    {anuncio.criador.jogos === 1 ? "jogo" : "jogos"}
                  </p>
                </div>
              </section>

              {/* Aviso de segurança */}
              <section className="detalhe-seguranca">
                <strong>Joga em segurança</strong>

                <p>
                  Combina sempre em locais públicos e não partilhes dados
                  sensíveis.
                </p>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}