import { useState, useEffect } from "react";
import Layout from "../components/layout";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Post from "../components/shared/post";
import Amigos from "../components/shared/Amigos";

interface PostData {
  createdAt: string;
  _id: string;
  autor: string;
  avatar: string;
  conteudo: string;
  midia?: string;
  autor_id: string;
}

export default function UserProfile() {
  const { id: perfilId } = useParams();
  const userId = localStorage.getItem("userId");

  const [postConteudo, setPostConteudo] = useState("");
  const [postMidia, setPostMidia] = useState<File | null>(null);
  const [previewMidia, setPreviewMidia] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [perfil, setPerfil] = useState<any>(null);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [seguindo, setSeguindo] = useState(false);
  const [aguardandoAceitar, setAguardandoAceitar] = useState(false);
  const [amizadeId, setAmizadeId] = useState<string | null>(null);

  // Busca posts do usuário
  const fetchPosts = async () => {
    try {
      const res = await axios.get<PostData[]>(
        "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/posts/post"
      );
      const dados = res.data || [];
      const postsUsuario = dados
        .filter((post) => post.autor_id === perfilId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      setPosts(postsUsuario);
    } catch (err) {
      console.error("Erro ao buscar posts:", err);
    }
  };

  // Busca perfil e define ownership
  useEffect(() => {
    if (!perfilId || !userId) return;
    setIsOwner(perfilId === userId);

    const fetchPerfil = async () => {
      try {
        const res = await axios.get(
          `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/usuarios/${perfilId}`
        );
        const user = res.data.usuario;

        const baseUrl = "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/";
        // Avatar URL
        const foto = user?.fotoPerfil;
        const avatar = foto
          ? foto.startsWith("http")
            ? foto
            : `${baseUrl}/${foto.replace(/^\/+/, "")}`
          : "https://cdn-icons-png.flaticon.com/512/709/709699.png";

        // Cover URL
        const capa = user?.fotoCapa;
        const cover = capa
          ? capa.startsWith("http")
            ? capa
            : `${baseUrl}/${capa.replace(/^\/+/, "")}`
          : null;

        setPerfil({ ...user, avatar, cover });
      } catch (err) {
        console.error("Erro ao buscar perfil:", err);
      }
    };

    fetchPerfil();
    fetchPosts();
  }, [perfilId, userId]);

  // Alterna seguir / deixar de seguir
  const toggleSeguir = async () => {
    try {
      if (aguardandoAceitar) return;
      if (!seguindo) {
        await axios.post("https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/amigos/amigos", {
          usuario1: userId,
          usuario2: perfilId,
        });
      } else {
        await axios.delete(
          `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/amigos/amigos/${amizadeId}`,
          { data: { amizadeId } }
        );
      }
      setSeguindo(!seguindo);
    } catch (error) {
      console.error("Erro ao alternar seguir:", error);
    }
  };

  // Checa status de amizade
  useEffect(() => {
    if (!userId || !perfilId) return;
    axios
      .get(
        `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/amigos/verificarAmizade/${userId}/${perfilId}`
      )
      .then((res: any) => {
        if (res.status === 200) {
          if (res.data.status) {
            setSeguindo(res.data.status);
            setAmizadeId(res.data._id);
          } else {
            setAguardandoAceitar(true);
          }
        } else {
          setSeguindo(false);
        }
      })
      .catch((err) => console.error(err));
  }, [perfilId, userId]);

  // Cria novo post
  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      alert("Erro: usuário não identificado. Faça login novamente.");
      return;
    }
    if (!postConteudo.trim() && !postMidia) {
      alert("Você deve adicionar texto ou escolher uma imagem.");
      return;
    }

    const formData = new FormData();
    formData.append("autor_id", userId);
    if (postConteudo.trim()) formData.append("conteudo", postConteudo.trim());
    if (postMidia) formData.append("midia", postMidia);

    try {
      const response = await axios.post(
        "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/posts/post",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      if (response.status === 201) {
        setPostConteudo("");
        setPostMidia(null);
        setPreviewMidia(null);
        await fetchPosts();
      }
    } catch (error) {
      console.error("Erro ao criar o post:", error);
      alert("Erro ao criar o post. Verifique o console.");
    }
  };

  if (!perfil)
    return <div className="text-gray-800 p-4">Carregando perfil...</div>;

  return (
    <Layout>
      <div className="bg-[#f2f3f4] min-h-screen text-gray-800 pt-10">
        <div className="max-w-7xl mx-auto p-4">
          {perfil.cover && (
            <div className="w-full h-115 mb-6 rounded-lg">
              <img
                src={`${perfil.cover}?t=${Date.now()}`}
                alt="Capa do usuário"
                className="w-full h-full object-cover object-top rounded-lg"
              />
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Sidebar */}
            <div className="lg:w-1/3 w-full space-y-6">
              <div className="w-34 h-34 rounded-full border-4 border-white bg-[#f8f9fa] overflow-hidden -mt-20 ">
                <img
                  src={perfil.avatar}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://cdn-icons-png.flaticon.com/512/709/709699.png";
                  }}
                />
              </div>
              <div className="pl-1">
                <p className="text-sm font-medium px-3">@{perfil.nome}</p>

                <div className="mt-4 bg-white p-4 rounded-lg shadow-sm">
                  {/* Sobre */}
                  {perfil.sobre && (
                    <div>
                      <h3 className="text-sm font-semibold text-pink-400 mb-2">
                        Sobre
                      </h3>
                      <p className="text-gray-600 text-sm whitespace-pre-line">
                        {perfil.sobre}
                      </p>
                    </div>
                  )}

                  {/* Botão de editar ou seguir */}
                  <div className="mt-3">
                    {isOwner ? (
                      <Link
                        to="/editar-perfil"
                        className="inline-block px-3 py-1 border border-gray-300 text-xs rounded text-gray-800 hover:bg-pink-400 transition-transform hover:text-white hover:border-none"
                      >
                        <p>Editar perfil</p>
                      </Link>
                    ) : (
                      <button
                        onClick={toggleSeguir}
                        className={`px-3 py-1 text-xs rounded transition ${
                          seguindo
                            ? "bg-gray-300 text-gray-800 hover:bg-gray-400"
                            : "bg-[#EC68AA] text-white hover:bg-pink-400"
                        }`}
                      >
                        {aguardandoAceitar
                          ? "Aguardando aceitação"
                          : seguindo
                          ? "Deixar de seguir"
                          : "Seguir"}
                      </button>
                    )}
                  </div>

                  {/* Amigos */}
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-pink-400">
                      Amigos
                    </h3>
                    <Amigos id={perfilId} />
                  </div>
                </div>
              </div>
            </div>

            {/* Conteúdo Principal */}
            <div className="lg:w-2/3 w-full">
              {isOwner && (
                <form
                  onSubmit={handlePost}
                  className="flex flex-col gap-2 bg-white p-4 rounded-md shadow-sm border border-gray-200 mb-4"
                >
                  <input
                    type="text"
                    placeholder="No que está pensando?"
                    value={postConteudo}
                    onChange={(e) => setPostConteudo(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1 focus:outline-none focus:border-[#EC68AA] mb-2"
                  />

                  <div className="flex items-center justify-between gap-2 relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setPostMidia(f);
                          setPreviewMidia(URL.createObjectURL(f));
                        }
                      }}
                      className="hidden"
                      id="midia-upload-profile"
                    />
                    <label
                      htmlFor="midia-upload-profile"
                      className="cursor-pointer text-gray-600 hover:text-[#EC68AA] flex items-center gap-1"
                    >
                      <i className="bx bx-image-add text-xl"></i>
                      <span className="text-sm">Adicionar imagem</span>
                    </label>
                    {previewMidia && (
                      <div className="absolute top-full mt-2 left-0 bg-white p-2 rounded shadow-lg">
                        <img
                          src={previewMidia}
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewMidia(null);
                            setPostMidia(null);
                          }}
                          className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 text-xs"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="bg-[#EC68AA] text-white px-4 py-2 rounded-md hover:bg-pink-500 transition-colors flex items-center gap-1"
                    >
                      <i className="bx bx-send"></i>
                      Publicar
                    </button>
                  </div>
                </form>
              )}

              {posts.length > 0 ? (
                posts.map((post) => (
                  <Post
                    key={post._id}
                    id={post._id}
                    username={post.autor}
                    userImage={
                      post.avatar
                        ? `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/${post.avatar}`
                        : "https://cdn-icons-png.flaticon.com/512/709/709699.png"
                    }
                    postText={post.conteudo}
                    postImage={
                      post.midia
                        ? post.midia.startsWith("http")
                          ? post.midia
                          : `http://localhost:5000${
                              post.midia.startsWith("/")
                                ? post.midia
                                : `/${post.midia}`
                            }`
                        : undefined
                    }
                    onPostUpdated={isOwner ? fetchPosts : undefined}
                    createdAt={post.createdAt}
                    autorId={post.autor_id}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm text-center">
                  Nenhuma postagem encontrada.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
