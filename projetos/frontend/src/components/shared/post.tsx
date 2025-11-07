import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Menu } from "@headlessui/react";
import { IoSend, IoEllipsisHorizontal } from "react-icons/io5";
import { timeAgo } from "../../utils/dateDiff";
import { toast } from "react-toastify";

const DEFAULT_COMMENT_AVATAR = "/avatar_default.png";

interface Comentario {
  id: string;
  autor: string;
  texto: string;
  fotoPerfil: string;
  usuario_id: string;
  createdAt: string;
}

interface PostProps {
  id: string;
  username: string;
  userImage: string;
  postText: string;
  postImage?: string;
  onPostUpdated?: () => void;
  likes?: number;
  comments?: Comentario[];
  postDate?: string;
  createdAt: string;
  autorId: string;
  isCommunityAuthor?: boolean;
}

const Post: React.FC<PostProps> = ({
  id,
  username,
  userImage,
  postText,
  postImage,
  onPostUpdated,
  comments = [],
  postDate,
  createdAt,
  autorId,
  isCommunityAuthor,
}) => {
  const navigate = useNavigate();
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [comentarios, setComentarios] = useState<Comentario[]>(comments);
  const [curtidas, setCurtidas] = useState<number>(0);
  const [curtido, setCurtido] = useState<boolean>(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const dataFormatada = timeAgo(postDate || createdAt);

  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("userId");
    if (!stored) {
      navigate("/");
      return;
    }
    setUserId(stored);

    // Busca informações do usuário para verificar se é admin
    const fetchUserData = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/usuarios/${stored}`
        );
        setIsAdmin(data.usuario.isAdmin);
      } catch (error) {
        console.error("Erro ao buscar dados do usuário:", error);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [navigate]);

  // Carrega comentários e mapeia _id → id e fotoPerfil 
  useEffect(() => {
    if (!userId) return;
    axios
      .get<any[]>(`http://localhost:5000/api/comentarios?post_id=${id}`)
      .then((res) => {
        const mapped = res.data.map((com) => {
          const foto = com.fotoPerfil;
          const fotoPerfilUrl = foto
            ? foto.startsWith("http")
              ? foto
              : `http://localhost:5000/${foto.replace(/^\/+/, "")}`
            : DEFAULT_COMMENT_AVATAR;
          return {
            id: com.id ?? com._id,
            autor: com.autor,
            texto: com.texto,
            fotoPerfil: fotoPerfilUrl,
            usuario_id: com.usuario_id,
            createdAt: com.createdAt,
          } as Comentario;
        });

        const sorted = mapped.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setComentarios(sorted);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setComentarios([]);
        } else {
          console.error("Erro ao carregar comentários:", err);
        }
      });
  }, [userId, id]);

  // Carrega curtidas
  useEffect(() => {
    const carregarCurtidas = async () => {
      try {
        const { data: countData } = await axios.get(
          `http://localhost:5000/api/curtidas/${id}`
        );
        setCurtidas(countData.totalCurtidas);
        if (userId) {
          const { data: checkData } = await axios.get(
            `http://localhost:5000/api/curtidas/check?usuario_id=${userId}&post_id=${id}`
          );
          setCurtido(checkData.curtido);
        }
      } catch (error) {
        console.error("Erro ao carregar curtidas:", error);
      }
    };
    carregarCurtidas();
  }, [id, userId]);

  const handleLike = async () => {
    if (!userId) return;
    try {
      if (curtido) {
        await axios.delete(`http://localhost:5000/api/curtidas/`, {
          data: { usuario_id: userId, post_id: id },
        });
      } else {
        await axios.post(`http://localhost:5000/api/curtidas/`, {
          usuario_id: userId,
          post_id: id,
        });
      }
      const { data } = await axios.get(
        `http://localhost:5000/api/curtidas/${id}`
      );
      setCurtidas(data.totalCurtidas);
      setCurtido(!curtido);
    } catch (error) {
      console.error("Erro ao alternar curtida:", error);
    }
  };

  const handleCommentSubmit = async () => {
    if (!comentario.trim() || !userId) return;
    try {
      const { data } = await axios.post(
        `http://localhost:5000/api/posts/post/${id}/comentar`,
        {
          texto: comentario.trim(),
          usuario_id: userId,
          post_id: id,
        }
      );

      const foto = data.fotoPerfil;
      const fotoPerfilUrl = foto
        ? foto.startsWith("http")
          ? foto
          : `http://localhost:5000/${foto.replace(/^\/+/, "")}`
        : DEFAULT_COMMENT_AVATAR;

      const novoComentario: Comentario = {
        id: data._id,
        autor: data.autor,
        texto: data.texto,
        fotoPerfil: fotoPerfilUrl,
        usuario_id: data.usuario_id,
        createdAt: data.createdAt,
      };

      setComentarios((prev) =>
        [novoComentario, ...prev].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
      setComentario("");
      setMensagem("Comentário enviado com sucesso!");
      setTimeout(() => setMensagem(null), 3000);
      onPostUpdated?.();
    } catch (error) {
      console.error("Erro ao comentar:", error);
      setMensagem("Erro ao enviar comentário.");
      setTimeout(() => setMensagem(null), 3000);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!userId) return;
    try {
      const { status } = await axios.delete(
        `http://localhost:5000/api/posts/post/${id}/comentario/${commentId}`,
        { data: { usuario_id: userId } }
      );
      if (status === 200) {
        setComentarios((prev) => prev.filter((com) => com.id !== commentId));
      }
    } catch (error) {
      console.error("Erro ao apagar comentário:", error);
    }
  };

  const handleDeletePost = async () => {
    if (!userId) return;
    try {
      const { status } = await axios.delete(
        `http://localhost:5000/api/posts/post/${id}`,
        { data: { usuario_id: userId } }
      );
      if (status === 200) {
        onPostUpdated?.();
      }
    } catch (error) {
      toast.error("Erro ao apagar post.");
      console.error("Erro ao apagar post:", error);
    }
  };

  const displayedComments = showAll ? comentarios : comentarios.slice(0, 3);

  return (
   <div className="w-full flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-md shadow-sm p-4 mb-4">
        {/* Header do Post */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center">
            <img
              src={userImage}
              alt="Perfil"
              className="w-12 h-12 rounded-full mr-3"
            />
            <div>
              <span className="font-semibold text-gray-700">
                @{username}
              </span>
              {dataFormatada && (
                <p className="text-xs text-gray-500">{dataFormatada}</p>
              )}
            </div>
          </div>

          {((userId && autorId && userId.trim() === autorId.trim()) || isAdmin || isCommunityAuthor) && (
            <Menu as="div" className="relative inline-block text-left">
              <Menu.Button className="text-gray-400 hover:text-gray-600">
                <IoEllipsisHorizontal size={20} />
              </Menu.Button>
              <Menu.Items className="absolute right-0 mt-2 w-28 origin-top-right bg-white border border-gray-200 rounded-md shadow-lg z-10">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={handleDeletePost}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } w-full text-left px-4 py-2 text-sm text-red-600`}
                    >
                      Deletar
                    </button>
                  )}
                </Menu.Item>
              </Menu.Items>
            </Menu>
          )}
        </div>

        {/* Texto e imagem do Post */}
        <p className="text-gray-800 my-4">{postText}</p>
        {postImage && (
          <img
            src={postImage}
            alt="Post"
            className="w-[90%] h-auto object-cover rounded-md mb-4"
          />
        )}

        {/* Ações: Curtir, Comentar, Compartilhar */}
        <div className="flex justify-between text-sm mb-4">
          <button
            onClick={handleLike}
            className={`font-semibold cursor-pointer gap-1 flex items-center rounded-md p-2 transition-all ${
              curtido ? "text-[#EC68AA]" : "text-gray-600 hover:text-[#EC68AA]"
            }`}
          >
            <i className={curtido ? "bx bx-dislike" : "bx bx-like"} />
            {curtido ? "Descurtir" : "Curtir"} ({curtidas})
          </button>
          <button
            onClick={() => setShowComments((s) => !s)}
            className="font-semibold cursor-pointer gap-2 flex items-center hover:text-[#EF83AD] rounded-md p-2 transition-all"
          >
            <i className="bx bx-comment" /> Comentar ({comentarios.length})
          </button>
          <button
            onClick={() => console.log("Compartilhar")}
            className="font-semibold gap-1 flex items-center text-gray-600 hover:text-[#EC68AA] px-2 py-1 rounded-md transition-all"
          >
            Compartilhar
          </button>
        </div>

        {/* Comentários */}
        {showComments && (
          <>
            {/* Campo de novo comentário */}
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                placeholder="Escreva um comentário..."
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCommentSubmit()}
                className="flex-1 border rounded px-3 py-1 focus:outline-none"
              />
              <button
                onClick={handleCommentSubmit}
                className="font-semibold cursor-pointer gap-[5px] flex items-center hover:text-[#EC68AA] rounded-md p-2 transition-all"
              >
                <IoSend size={18} />
              </button>
            </div>

            {/* Lista de comentários */}
            {comentarios.length > 0 && (
              <div>
                {displayedComments.map((com) => {
                  const relative = timeAgo(com.createdAt);
                  return (
                    <div
                      key={com.id}
                      className="flex items-start justify-between mb-2"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={com.fotoPerfil}
                          alt="Perfil"
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="text-sm text-gray-800">
                          <strong>{com.autor}:</strong> {com.texto}
                          <div className="text-xs text-gray-500">
                            {relative}
                          </div>
                        </div>
                      </div>

                      {((userId && com.usuario_id && userId.trim() === com.usuario_id.trim()) || isAdmin || isCommunityAuthor) && (
                        <Menu as="div" className="relative inline-block text-left">
                          <Menu.Button className="text-gray-400 hover:text-gray-600">
                            <IoEllipsisHorizontal size={20} />
                          </Menu.Button>
                          <Menu.Items className="absolute right-0 mt-2 w-28 origin-top-right bg-white border border-gray-200 rounded-md shadow-lg z-10">
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={() => handleDeleteComment(com.id)}
                                  className={`${
                                    active ? "bg-gray-100" : ""
                                  } w-full text-left px-4 py-2 text-sm text-red-600`}
                                >
                                  Deletar
                                </button>
                              )}
                            </Menu.Item>
                          </Menu.Items>
                        </Menu>
                      )}
                    </div>
                  );
                })}

                {comentarios.length > 3 && (
                  <button
                    onClick={() => setShowAll((prev) => !prev)}
                    className="text-sm text-[#EC68AA] hover:underline"
                  >
                    {showAll ? "Mostrar menos" : "Ler mais"}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Post;
