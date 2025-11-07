import Layout from "../components/layout";
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import io from "socket.io-client";

interface Mensagem {
  id: string;
  remetenteId: string;
  remetenteNome: string;
  conteudo: string;
  data: Date;
  ehRemetente: boolean;
}

interface Usuario {
  _id: string;
  nome: string;
  fotoPerfil?: string;
}

interface Conversa {
  participanteId: string;
  participanteNome: string;
  ultimaMensagem: string;
  ultimaData: Date;
  totalMensagens: number;
  naoLidas: number;
  fotoPerfil?: string;
}

interface ConversaItem extends Conversa {
  tipo: "conversa";
}

interface AmigoItem {
  tipo: "amigo";
  participanteId: string;
  participanteNome: string;
  fotoPerfil?: string;
}

type ResultadoPesquisa = ConversaItem | AmigoItem;

const ordenarConversas = (lista: Conversa[]) =>
  [...lista].sort((a, b) => b.ultimaData.getTime() - a.ultimaData.getTime());

const Chat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [socket, setSocket] = useState<ReturnType<typeof io> | null>(null);
  const [conversas, setConversas] = useState<Conversa[]>([]);
  const [destinatarioId, setDestinatarioId] = useState<string>("");
  const [destinatarioNome, setDestinatarioNome] = useState<string>("");
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [novaMensagem, setNovaMensagem] = useState("");
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [destinatarioFoto, setDestinatarioFoto] = useState<string>();
  const [amigos, setAmigos] = useState<Usuario[]>([]);

  const conversasFiltradas = conversas.filter((c) =>
    c.participanteNome.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const amigosSemConversa = amigos.filter(
    (a) => !conversas.some((c) => c.participanteId === a._id)
  );

  const resultadosPesquisa: ResultadoPesquisa[] = [
    ...conversasFiltradas.map((c) => ({
      tipo: "conversa" as const,
      ...c,
    })),
    ...(searchQuery.trim()
      ? amigosSemConversa
          .filter((a) =>
            a.nome.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((a) => ({
            tipo: "amigo" as const,
            participanteId: a._id,
            participanteNome: a.nome,
            fotoPerfil: a.fotoPerfil,
          }))
      : []),
  ];

  useEffect(() => {
    const stored = localStorage.getItem("userId");
    if (!stored) {
      navigate("/");
      return;
    }
    setUserId(stored);
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (!userId) return;

    fetch(`http://localhost:5000/api/amigos/buscarAmigos/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        const amigosFiltrados = data
          .filter((am: any) => am.status === true && am.usuario1 && am.usuario2)
          .map((am: any) => {
            if (!am.usuario1 || !am.usuario2) return null;
            return am.usuario1._id === userId ? am.usuario2 : am.usuario1;
          })
          .filter(Boolean);

        setAmigos(amigosFiltrados);
      })
      .catch(console.error);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    const friendData = location.state?.friendId
      ? {
          id: location.state.friendId,
          name: location.state.friendName,
          photo: location.state.friendPhoto,
        }
      : JSON.parse(localStorage.getItem("redirectToChatWith") || "null");

    if (friendData?.id) {
      setDestinatarioFoto(friendData.photo);
      iniciarConversaComAmigo(friendData.id, friendData.name, friendData.photo);
      localStorage.removeItem("redirectToChatWith");
    }
  }, [location.state, userId]);

  useEffect(() => {
    if (!userId) return;
    const sock = io("http://localhost:5000");
    setSocket(sock);

    sock.on("connect", () => {
      sock.emit("entrar", userId);
    });

    return () => {
      sock.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    fetch(`http://localhost:5000/api/mensagens/conversas/${userId}`)
      .then((res) => res.json())
      .then((json) => {
        const convs = (json.conversas.conversas || []).map((c: any) => ({
          participanteId: c.participanteId,
          participanteNome: c.participanteNome,
          ultimaMensagem: c.ultimaMensagem,
          ultimaData: new Date(c.ultimaData),
          totalMensagens: c.totalMensagens,
          naoLidas: parseInt(
            localStorage.getItem(`naoLidas_${userId}_${c.participanteId}`) ||
              "0"
          ),
          fotoPerfil: c.fotoPerfil || c.participanteFoto || null,
        }));
        setConversas(ordenarConversas(convs));
      })
      .catch(() => setConversas([]));
  }, [userId]);

  const iniciarConversaComAmigo = async (
    amigoId: string,
    amigoNome: string,
    amigoFoto?: string
  ) => {
    if (!userId) return;
    abrirConversa(amigoId, amigoNome, amigoFoto);
  };

  useEffect(() => {
    if (!socket || !destinatarioId || !userId) return;

    setCarregandoHistorico(true);
    setMensagens([]);

    socket.emit("solicitar_historico", { usuarioId: userId, destinatarioId });

    const handler = (historico: any[]) => {
      const formatted = historico.map((msg) => ({
        id: msg.id,
        remetenteId: msg.remetenteId,
        remetenteNome: msg.remetenteNome,
        conteudo: msg.texto,
        data: new Date(msg.data),
        ehRemetente: msg.remetenteId === userId,
      }));
      setMensagens(formatted);
      setCarregandoHistorico(false);
    };

    socket.on("historico_mensagens", handler);
    return () => {
      socket.off("historico_mensagens", handler);
    };
  }, [socket, destinatarioId, userId]);

  useEffect(() => {
    if (!socket || !userId) return;

    const handler = (m: any) => {
      const remetenteId = String(m.remetenteId);
      const ehRemetente = remetenteId === userId;
      const otherParticipantId = ehRemetente ? m.destinatarioId : remetenteId;
      const isCurrentChat =
        otherParticipantId === destinatarioId || remetenteId === destinatarioId;

      if (isCurrentChat) {
        const msg: Mensagem = {
          id: String(m.id),
          remetenteId,
          remetenteNome: m.remetenteNome,
          conteudo: m.conteudo,
          data: new Date(m.data),
          ehRemetente,
        };
        setMensagens((prev) => [...prev, msg]);
      }

      setConversas((prev) => {
        const updated = prev.map((c) => {
          if (c.participanteId === otherParticipantId) {
            const novoNaoLidas = isCurrentChat ? 0 : c.naoLidas + 1;
            localStorage.setItem(
              `naoLidas_${userId}_${otherParticipantId}`,
              novoNaoLidas.toString()
            );
            return {
              ...c,
              ultimaMensagem: m.conteudo,
              ultimaData: new Date(m.data),
              naoLidas: novoNaoLidas,
            };
          }
          return c;
        });
        return ordenarConversas(updated);
      });
    };

    socket.on("nova_mensagem", handler);
    return () => {
      socket.off("nova_mensagem", handler);
    };
  }, [socket, userId, destinatarioId]);

  const abrirConversa = (id: string, nome: string, foto?: string) => {
    if (id === destinatarioId) return;

    const conversaExistente = conversas.find((c) => c.participanteId === id);

    if (!conversaExistente) {
      setConversas((prev) =>
        ordenarConversas([
          ...prev,
          {
            participanteId: id,
            participanteNome: nome,
            ultimaMensagem: "",
            ultimaData: new Date(),
            totalMensagens: 0,
            naoLidas: 0,
            fotoPerfil: foto,
          },
        ])
      );
    }

    setDestinatarioId(id);
    setDestinatarioNome(nome);
    setDestinatarioFoto(foto);
    localStorage.setItem(`naoLidas_${userId}_${id}`, "0");
    if (window.innerWidth <= 768) setIsChatOpen(true);
  };

  const enviarMensagem = () => {
    if (!socket || !novaMensagem.trim() || !userId || !destinatarioId) return;
    const texto = novaMensagem.trim();
    const agora = new Date();

    socket.emit("enviar", {
      remetenteId: userId,
      destinatarioId,
      texto,
    });
    setNovaMensagem("");

    setConversas((prev) => {
      const idx = prev.findIndex((c) => c.participanteId === destinatarioId);

      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          ultimaMensagem: texto,
          ultimaData: agora,
          totalMensagens: updated[idx].totalMensagens + 1,
        };
        return ordenarConversas(updated);
      } else {
        const novaConversa: Conversa = {
          participanteId: destinatarioId,
          participanteNome: destinatarioNome,
          ultimaMensagem: texto,
          ultimaData: agora,
          totalMensagens: 1,
          naoLidas: 0,
          fotoPerfil: destinatarioFoto || undefined,
        };
        return ordenarConversas([novaConversa, ...prev]);
      }
    });
  };

  const excluirMensagem = async (mensagemId: string) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/mensagens/${mensagemId}`,
        {
          method: "DELETE",
        }
      );
      if (!res.ok) throw new Error("Erro ao excluir mensagem");
      setMensagens((prev) => {
        const novasMensagens = prev.filter((m) => m.id !== mensagemId);
        const deletedMsg = prev.find((m) => m.id === mensagemId);
        const wasLastMessage = deletedMsg?.id === prev[prev.length - 1]?.id;

        if (wasLastMessage) {
          const newLast = novasMensagens[novasMensagens.length - 1];
          setConversas((prevConv) =>
            prevConv.map((c) =>
              c.participanteId === destinatarioId
                ? {
                    ...c,
                    ultimaMensagem: newLast?.conteudo || "",
                    ultimaData: newLast?.data || new Date(0),
                    totalMensagens: Math.max(c.totalMensagens - 1, 0),
                  }
                : c
            )
          );
        } else {
          setConversas((prevConv) =>
            prevConv.map((c) =>
              c.participanteId === destinatarioId
                ? {
                    ...c,
                    totalMensagens: Math.max(c.totalMensagens - 1, 0),
                  }
                : c
            )
          );
        }
        return novasMensagens;
      });
      socket?.emit("mensagem_excluida", {
        mensagemId,
        conversaId: destinatarioId,
      });
    } catch (err) {
      console.error("Erro ao excluir mensagem:", err);
      alert("Não foi possível excluir a mensagem.");
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  const formatarData = useCallback((date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <p>Carregando...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-4 h-[calc(100vh-80px)] flex gap-4">
        <div
          className={`flex flex-col w-full md:w-1/3 border-r pr-4 h-full overflow-hidden ${
            isChatOpen ? "hidden" : "flex"
          } md:flex`}
        >
          <h2 className="text-lg font-semibold mb-2">Conversas</h2>

          <div className="mb-4">
            <input
              type="text"
              placeholder="Pesquisar conversas..."
              className="w-full px-4 py-2 rounded-full border focus:outline-none focus:border-pink-500 focus:ring-pink-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="overflow-y-auto flex-1 space-y-2">
            {resultadosPesquisa.length > 0 ? (
              resultadosPesquisa.map((item) => (
                <div
                  key={item.participanteId}
                  onClick={() =>
                    abrirConversa(
                      item.participanteId,
                      item.participanteNome,
                      item.fotoPerfil
                    )
                  }
                  className={`p-3 rounded-lg cursor-pointer transition flex items-center gap-3 ${
                    destinatarioId === item.participanteId
                      ? "bg-pink-100 border-pink-500 border"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <img
                    src={
                      item.fotoPerfil
                        ? item.fotoPerfil.startsWith("http")
                          ? item.fotoPerfil
                          : `http://localhost:5000/${item.fotoPerfil.replace(
                              /^\/+/,
                              ""
                            )}`
                        : "/avatar-default.png"
                    }
                    className="w-10 h-10 rounded-full mr-2"
                    alt={`Foto de ${item.participanteNome}`}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-medium">
                        {item.participanteNome}
                      </span>
                      {item.tipo === "conversa" && item.naoLidas > 0 && (
                        <span className="bg-pink-500 text-white text-sm px-2 py-0.5 rounded-full">
                          {item.naoLidas}
                        </span>
                      )}
                    </div>

                    {item.tipo === "conversa" ? (
                      <>
                        <p className="text-sm text-gray-600 truncate">
                          {item.ultimaMensagem || "Nova conversa"}
                        </p>
                        {item.ultimaData && (
                          <time className="text-xs text-gray-400">
                            {new Date(item.ultimaData).toLocaleTimeString(
                              "pt-BR",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </time>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-gray-600">
                        Iniciar nova conversa
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4">
                {searchQuery.trim()
                  ? "Nenhum resultado encontrado"
                  : "Nenhuma conversa recente"}
              </div>
            )}
          </div>
        </div>

        {destinatarioId && (
          <div
            className={`flex flex-col flex-1 bg-white h-[calc(100vh-70px)] md:h-full ${
              isChatOpen
                ? "fixed top-[70px] left-0 right-0 bottom-0 z-50"
                : "hidden"
            } md:static md:mt-0 md:flex`}
          >
            <header className="flex items-center p-4 border-b">
              <button
                onClick={() => setIsChatOpen(false)}
                className="md:hidden mr-2"
              >
                <img src="back_button.png" alt="Voltar" />
              </button>
              <img
                src={
                  destinatarioFoto
                    ? destinatarioFoto.startsWith("http")
                      ? destinatarioFoto
                      : `http://localhost:5000/${destinatarioFoto.replace(
                          /^\/+/,
                          ""
                        )}`
                    : "/avatar-default.png"
                }
                className="w-10 h-10 rounded-full mr-2"
              />
              <div>
                <h3 className="font-semibold">{destinatarioNome}</h3>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {carregandoHistorico && (
                <div className="text-center text-gray-500">
                  Carregando histórico...
                </div>
              )}
              {mensagens.map((msg, i) => {
                const dateLabel = formatarData(msg.data);
                const prevLabel =
                  i > 0 ? formatarData(mensagens[i - 1].data) : null;
                const alinhamento = msg.ehRemetente
                  ? "justify-end"
                  : "justify-start";
                const bgColor = msg.ehRemetente
                  ? "bg-pink-500 text-white"
                  : "bg-gray-100 text-gray-800";

                return (
                  <div key={msg.id}>
                    {dateLabel !== prevLabel && (
                      <div className="flex items-center my-4 text-gray-500 text-sm">
                        <div className="flex-1 border-t" />
                        <span className="mx-2">{dateLabel}</span>
                        <div className="flex-1 border-t" />
                      </div>
                    )}
                    <div className={`flex ${alinhamento}`}>
                      <div
                        className={`relative group p-3 rounded-lg max-w-[75%] ${bgColor}`}
                      >
                        <p className="text-sm">{msg.conteudo}</p>
                        <time className="block text-xs mt-1 opacity-70">
                          {msg.data.toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                        {msg.ehRemetente && (
                          <button
                            onClick={() => excluirMensagem(msg.id)}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-white"
                          >
                            <img
                              src="/delete_icon.png"
                              alt="Delete"
                              className="w-4"
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <footer className="p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Digite uma mensagem..."
                  className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:border-pink-500 focus:ring-pink-500"
                  value={novaMensagem}
                  onChange={(e) => setNovaMensagem(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && enviarMensagem()}
                />
                <button
                  onClick={enviarMensagem}
                  className="p-2 rounded-full text-white duration-300 delay-100 hover:scale-110 hover:cursor-pointer"
                >
                  <img src="send_button.png" alt="Enviar" />
                </button>
              </div>
            </footer>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Chat;
