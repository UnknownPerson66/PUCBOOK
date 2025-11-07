import Layout from "../components/layout";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios, { AxiosError } from "axios";
import Post from "../components/shared/post";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";

const SERVER_URL = "http://localhost:5000";

interface ComunidadeData {
  _id: string;
  nome: string;
  descricao: string;
  regras: string;
  fotoPerfilComunidade: string;
  membros: string[];
  autor_id?: string;
}

interface UsuarioData {
  _id: string;
  nome: string;
  fotoPerfil?: string;
}

interface PostData {
  _id: string;
  autor: string;
  avatar?: string | null;
  conteudo: string;
  midia?: string;
  autor_id: string;
  createdAt: string;
  comunidade_id: string;
}

export default function Comunidade() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuarioAtual } = useAuth();
  const [comunidade, setComunidade] = useState<ComunidadeData | null>(null);
  const [autor, setAutor] = useState<UsuarioData | null>(null);
  const [membrosData, setMembrosData] = useState<UsuarioData[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [textoPost, setTextoPost] = useState("");
  const [postMidia, setPostMidia] = useState<File | null>(null);
  const [previewMidia, setPreviewMidia] = useState<string | null>(null);
  const [postando, setPostando] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [verificandoMembro, setVerificandoMembro] = useState(true);
  const [novaFotoComunidade, setNovaFotoComunidade] = useState<File | null>(
    null
  );
  const [previewFoto, setPreviewFoto] = useState<string | null>(null);
  const [mostrarMenu, setMostrarMenu] = useState(false);

  useEffect(() => {
    axios.defaults.baseURL = `${SERVER_URL}/api`;
  }, []);

  // Fecha o menu se clicar fora de qualquer elemento com classe "menu-comunidade"
  useEffect(() => {
    const fecharMenu = (e: MouseEvent) => {
      if (mostrarMenu && !(e.target as Element).closest(".menu-comunidade")) {
        setMostrarMenu(false);
      }
    };
    document.addEventListener("click", fecharMenu);
    return () => document.removeEventListener("click", fecharMenu);
  }, [mostrarMenu]);

  useEffect(() => {
    console.log("usuarioAtual:", usuarioAtual);
    console.log("comunidade.autor_id:", comunidade?.autor_id);
  }, [usuarioAtual, comunidade]);

  const fetchUsuario = useCallback(
    async (uid: string): Promise<UsuarioData> => {
      const tryFetch = async (path: string) => {
        const res = await axios.get(path);
        return (res.data.usuario as any) ?? (res.data as any);
      };
      try {
        return await tryFetch(`/usuarios/${uid}`);
      } catch (err) {
        if ((err as AxiosError).response?.status === 404) {
          return await tryFetch(`/users/${uid}`);
        }
        throw err;
      }
    },
    []
  );

  const verificarMembro = useCallback(async () => {
    const userId = localStorage.getItem("userId");
    if (!userId || !id) {
      setIsMember(false);
      setVerificandoMembro(false);
      return;
    }
    try {
      const res = await axios.get(
        `/comunidades/${id}/membros/verificar/${userId}`
      );
      setIsMember(res.data.isMember);
    } catch {
      setIsMember(false);
    } finally {
      setVerificandoMembro(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) verificarMembro();
  }, [id, verificarMembro]);

  const fetchComunidade = useCallback(async () => {
    if (!id) return;
    setCarregando(true);
    try {
      const res = await axios.get<{ comunidade: ComunidadeData }>(
        `/comunidades/${id}`
      );
      const comm = res.data.comunidade ?? (res.data as any);
      setComunidade(comm);

      if (comm.autor_id) {
        try {
          const user = await fetchUsuario(comm.autor_id);
          setAutor(user);
        } catch (err) {
          console.error("Não conseguiu buscar autor:", err);
          setAutor(null);
        }
      }

      if (comm.membros.length) {
        const users = await Promise.all(
          comm.membros.map(async (uid) => {
            try {
              const u = await fetchUsuario(uid);
              return u;
            } catch {
              return { _id: uid, nome: "Desconhecido", fotoPerfil: undefined };
            }
          })
        );
        const membrosSemAutor = users.filter((u) => u._id !== comm.autor_id);
        setMembrosData(membrosSemAutor);
      }
    } catch (err) {
      console.error("Erro ao buscar comunidade:", err);
    } finally {
      setCarregando(false);
    }
  }, [id, fetchUsuario]);

  useEffect(() => {
    if (id) fetchComunidade();
  }, [id, fetchComunidade]);

  const fetchPosts = useCallback(async () => {
    if (!id) return;
    try {
      const res = await axios.get<PostData[]>(
        `/posts/post?comunidade_id=${id}`,
        {
          headers: { "user-id": localStorage.getItem("userId") || "" },
        }
      );

      const orderedPosts = res.data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setPosts(orderedPosts);
    } catch (err) {
      console.error("Erro ao buscar posts:", err);
    }
  }, [id]);

  useEffect(() => {
    if (id && isMember) fetchPosts();
  }, [id, isMember, fetchPosts]);

  const handlePostar = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    if ((!textoPost.trim() && !postMidia) || !userId || !id) {
      alert("Você deve escrever algo ou adicionar uma imagem.");
      return;
    }
    setPostando(true);
    const formData = new FormData();
    formData.append("autor_id", userId);
    formData.append("comunidade_id", id);
    if (textoPost.trim()) formData.append("conteudo", textoPost.trim());
    if (postMidia) formData.append("midia", postMidia);

    try {
      await axios.post("/posts/post", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setTextoPost("");
      setPostMidia(null);
      setPreviewMidia(null);
      fetchPosts();
    } catch {
      alert("Erro ao postar.");
    } finally {
      setPostando(false);
    }
  };

  const handleEntrarComunidade = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId || !id) {
      alert("Faça login para entrar na comunidade");
      return;
    }
    try {
      await axios.post(`/comunidades/${id}/membros/entrar`, {
        usuario_id: userId,
      });
      setIsMember(true);
      await fetchComunidade();
      fetchPosts();
    } catch {
      alert("Erro ao entrar na comunidade");
    }
  };

  const handleFileChangeComunidade = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files?.[0]) {
      setNovaFotoComunidade(e.target.files[0]);
      setPreviewFoto(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleExcluirComunidade = async () => {
    if (!id || !usuarioAtual || usuarioAtual._id !== comunidade?.autor_id)
      return;

    if (
      !window.confirm(
        "Tem certeza que deseja excluir esta comunidade? Esta ação não pode ser desfeita."
      )
    ) {
      return;
    }

    try {
      await axios.delete(`/comunidades/${id}`);
      toast.success("Comunidade excluída com sucesso!");
      navigate("/feed");
    } catch (error) {
      toast.error("Erro ao excluir comunidade");
    }
  };

  const handleUploadFoto = async () => {
    if (!novaFotoComunidade || !id || !usuarioAtual) return;

    const formData = new FormData();
    formData.append("foto", novaFotoComunidade);

    try {
      const response = await axios.put(
        `/comunidades/${id}/foto-perfil`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (comunidade) {
        setComunidade({
          ...comunidade,
          fotoPerfilComunidade: response.data.fotoPerfilComunidade,
        });
      }
      setPreviewFoto(null);
      setNovaFotoComunidade(null);
      toast.success("Foto da comunidade atualizada!");
    } catch (error) {
      toast.error("Erro ao atualizar foto");
    }
  };

  if (carregando || verificandoMembro) return <Layout>Carregando...</Layout>;
  if (!comunidade?.nome) {
    return <p>Carregando comunidade...</p>;
  }

  return (
    <Layout>
      <div className="flex flex-col md:flex-row p-4 md:p-8 gap-4 md:gap-8 max-w-6xl mx-auto ">
        <aside className="w-full md:w-72 flex-shrink-0">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="space-y-4">
              {/* Container da imagem */}
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  id="foto-comunidade"
                  className="hidden"
                  onChange={handleFileChangeComunidade}
                  disabled={
                    !usuarioAtual || usuarioAtual._id !== comunidade.autor_id
                  }
                />
                <label
                  htmlFor="foto-comunidade"
                  className={`block cursor-pointer`}
                >
                  <div className="relative mb-[2%]">
                    <img
                      src={
                        previewFoto ||
                        (comunidade.fotoPerfilComunidade.startsWith("http")
                          ? comunidade.fotoPerfilComunidade
                          : `${SERVER_URL}${comunidade.fotoPerfilComunidade}`)
                      }
                      alt="Comunidade"
                      className="w-full h-auto object-cover rounded-md transition-opacity"
                    />

                    {/* “Alterar foto” */}
                    {usuarioAtual?._id === comunidade.autor_id &&
                      !previewFoto && (
                        <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-md pointer-events-none">
                          <span className="text-white text-sm bg-black/40 px-3 py-1 rounded-full">
                            Alterar foto
                          </span>
                        </div>
                      )}
                  </div>
                </label>
              </div>

              {previewFoto && (
                <div className="flex gap-3 justify-end animate-fade-in">
                  <button
                    onClick={handleUploadFoto}
                    className="bg-[#EC68AB] text-white px-4 py-2 rounded-md hover:bg-[#d45f9b] transition-colors flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <i className="bx bx-check-circle text-lg"></i>
                    Salvar
                  </button>
                  <button
                    onClick={() => {
                      setPreviewFoto(null);
                      setNovaFotoComunidade(null);
                    }}
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-2 shadow-md border border-gray-200 cursor-pointer"
                  >
                    <i className="bx bx-x-circle text-lg"></i>
                    Cancelar
                  </button>
                </div>
              )}
            </div>

            {/* Nome da comunidade */}
            <div className="relative mt-4 mb-4 flex justify-center items-center">
              {usuarioAtual?._id === comunidade.autor_id && (
                <div className="absolute left-0 z-20 menu-comunidade top-1">
                  <button
                    onClick={() => setMostrarMenu(!mostrarMenu)}
                    className="text-gray-500 hover:text-gray-700 focus:outline-none"
                  >
                    <i className="bx bx-dots-vertical-rounded text-2xl"></i>
                  </button>

                  {mostrarMenu && (
                    <div className="absolute left-0 w-48 bg-white rounded-md shadow-lg z-30">
                      <button
                        onClick={handleExcluirComunidade}
                        className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <i className="bx bx-trash mr-2"></i> Excluir Comunidade
                      </button>
                    </div>
                  )}
                </div>
              )}

              <h2 className="text-[#EE69AB] text-xl font-semibold break-words text-center ml-2">
                {comunidade.nome}
              </h2>
            </div>
            {/* ===== Fim do cabeçalho ===== */}

            {comunidade.descricao && (
              <div className="mb-4 pb-4 border-b border-gray-200">
                <h3 className="text-base font-medium text-[#EE69AB] mb-2">
                  Sobre
                </h3>
                <p className="text-sm text-gray-600 mb-2 whitespace-pre-line">
                  {comunidade.descricao}
                </p>
              </div>
            )}

            {comunidade.regras && (
              <div className="mb-4 pb-4 border-b border-gray-200">
                <h3 className="text-base font-medium text-[#EE69AB] mb-2">
                  Regras da Comunidade
                </h3>
                <p className="text-sm text-gray-600 whitespace-pre-line">
                  {comunidade.regras}
                </p>
              </div>
            )}

            {autor && (
              <div className="mb-6 pb-4 border-b border-gray-200">
                <h3 className="text-base font-medium text-[#EE69AB] mb-2">
                  Autor da Comunidade
                </h3>
                <div className="flex items-center gap-3">
                  <img
                    src={
                      autor.fotoPerfil?.startsWith("http")
                        ? autor.fotoPerfil
                        : `${SERVER_URL}${
                            autor.fotoPerfil || "/avatar-default.png"
                          }`
                    }
                    alt={autor.nome}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {autor.nome}
                    </p>
                    <p className="text-xs text-gray-500">
                      Criador da comunidade
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-base font-medium text-gray-700">Membros</h3>
              <div className="flex flex-wrap gap-2 mt-2 max-h-48 overflow-auto">
                {membrosData
                  .sort((a, b) => a.nome.localeCompare(b.nome))
                  .map((u) => (
                    <img
                      key={u._id}
                      src={
                        u.fotoPerfil?.startsWith("http")
                          ? u.fotoPerfil
                          : `${SERVER_URL}${
                              u.fotoPerfil || "/avatar-default.png"
                            }`
                      }
                      alt={u.nome}
                      className="w-12 h-12 object-cover rounded-full"
                    />
                  ))}
              </div>
              <p className="text-xs mt-2 text-gray-500">
                {comunidade.membros.length}{" "}
                {comunidade.membros.length === 1 ? "membro" : "membros"}
              </p>
            </div>
          </div>
        </aside>

        <main className="w-full md:flex-1 md:max-w-3xl">
          {isMember ? (
            <>
              <form
                onSubmit={handlePostar}
                className="flex flex-col gap-2 bg-white p-4 rounded-md shadow-sm border border-gray-200 mb-4"
              >
                <input
                  type="text"
                  placeholder="No que você está pensando?"
                  value={textoPost}
                  onChange={(e) => setTextoPost(e.target.value)}
                  disabled={postando}
                  className="w-full border border-gray-300 rounded px-3 py-1 focus:outline-none focus:border-[#EC68AA] mb-2"
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="relative flex items-center">
                    <input
                      type="file"
                      accept="image/*"
                      id="midia-upload-comunidade"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setPostMidia(e.target.files[0]);
                          setPreviewMidia(
                            URL.createObjectURL(e.target.files[0])
                          );
                        }
                      }}
                    />
                    <label
                      htmlFor="midia-upload-comunidade"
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
                  </div>
                  <button
                    type="submit"
                    className="bg-[#EC68AB] text-white px-4 py-2 rounded-md hover:bg-pink-500 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <i className="bx bx-send"></i>
                    Publicar
                  </button>
                </div>
              </form>

              {posts.length === 0 ? (
                <div className="bg-white rounded-xl p-5 text-center text-gray-500">
                  Nenhum post ainda. Seja o primeiro!
                </div>
              ) : (
                posts.map((p) => (
                  <Post
                    key={p._id}
                    id={p._id}
                    username={p.autor}
                    userImage={
                      p.avatar?.startsWith("http")
                        ? p.avatar
                        : `${SERVER_URL}${p.avatar || "/avatar-default.png"}`
                    }
                    postText={p.conteudo}
                    postImage={
                      p.midia?.startsWith("http")
                        ? p.midia
                        : p.midia
                        ? `${SERVER_URL}${p.midia}`
                        : undefined
                    }
                    onPostUpdated={fetchPosts}
                    createdAt={p.createdAt}
                    autorId={p.autor_id}
                    isCommunityAuthor={
                      usuarioAtual?._id === comunidade?.autor_id
                    }
                  />
                ))
              )}
            </>
          ) : (
            <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-gray-200">
              <h3 className="text-xl font-semibold text-[#EE69AB] mb-4">
                Junte-se à comunidade para ver os posts!
              </h3>
              <button
                onClick={handleEntrarComunidade}
                className="bg-[#EE69AB] text-white px-6 py-2 rounded-full hover:bg-pink-500 transition"
              >
                Entrar na Comunidade
              </button>
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}
