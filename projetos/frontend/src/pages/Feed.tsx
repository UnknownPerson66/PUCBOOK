import Layout from "../components/layout";
import Post from "../components/shared/post";
import Aside from "../components/shared/Aside";
import { useEffect, useState } from "react";
import axios from "axios";

interface PostData {
  createdAt: string;
  _id: string;
  autor: string;
  avatar: string;
  conteudo: string;
  midia?: string;
  autor_id: string;
  comunidade_id?: string | null;
}

interface FeedProps {
  comunidade_id?: string;
}

const Feed = ({ comunidade_id }: FeedProps) => {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [postConteudo, setPostConteudo] = useState("");
  const [postMidia, setPostMidia] = useState<File | null>(null);
  const [previewMidia, setPreviewMidia] = useState<string | null>(null);
  const [feedTab, setFeedTab] = useState<"geral" | "amigos">("geral");
  const [amigosIds, setAmigosIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchAmigos = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      try {
        const { data } = await axios.get(
          `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/amigos/buscarAmigos/${userId}`
        );
        const valid = data.filter(
          (am: any) => am && am.status === true && am.usuario1 && am.usuario2
        );
        const amigos = valid.map((am: any) =>
          am.usuario1._id === userId ? am.usuario2._id : am.usuario1._id
        );
        setAmigosIds(amigos);
      } catch (err) {
        console.error("Erro ao buscar amigos:", err);
      }
    };

    fetchAmigos();
  }, []);

  const fetchPosts = async () => {
    try {
      const url = comunidade_id
        ? `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/posts/post?comunidade_id=${comunidade_id}`
        : "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/posts/post";

      const response = await axios.get<PostData[]>(url);
      let dados = response.data;

      if (feedTab === "amigos") {
        dados = dados.filter((post) => amigosIds.includes(post.autor_id));
      }

      const ordered = dados.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setPosts(ordered);
    } catch (error) {
      console.error("Erro ao buscar posts:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [comunidade_id, feedTab, amigosIds]);

  // Função de criar post
  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Usuário não identificado");
      return;
    }
    if (!postConteudo.trim() && !postMidia) {
      alert("Adicione texto ou imagem.");
      return;
    }

    const form = new FormData();
    form.append("autor_id", userId);
    if (postConteudo.trim()) form.append("conteudo", postConteudo.trim());
    if (postMidia) form.append("midia", postMidia);
    if (comunidade_id) form.append("comunidade_id", comunidade_id);

    try {
      const res = await axios.post(
        "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/posts/post",
        form,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      if (res.status === 201) {
        setPostConteudo("");
        setPostMidia(null);
        setPreviewMidia(null);
        await fetchPosts();
      }
    } catch (err) {
      console.error("Erro ao criar post:", err);
    }
  };

  return (
    <Layout>
      <div className="relative">
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="max-w-4xl mx-auto flex flex-col items-center p-4">
            {/* Seletor de abas */}
            <div className="relative mb-6 w-full">
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-300 z-0" />
              <div className="flex relative z-10 w-full">
                <button
                  onClick={() => setFeedTab("geral")}
                  className={`w-1/2 text-center py-2 font-medium transition-colors hover:cursor-pointer border-b-2 whitespace-nowrap ${
                    feedTab === "geral"
                      ? "border-pink-500 text-pink-500"
                      : "border-transparent text-black hover:text-pink-400"
                  }`}
                >
                  Para você
                </button>
                <button
                  onClick={() => setFeedTab("amigos")}
                  className={`w-1/2 text-center py-2 font-medium transition-colors hover:cursor-pointer border-b-2 whitespace-nowrap ${
                    feedTab === "amigos"
                      ? "border-pink-500 text-pink-500"
                      : "border-transparent text-black hover:text-pink-400"
                  }`}
                >
                  Amigos
                </button>
              </div>
            </div>

            {/* Formulário de postagem */}
            <form
              onSubmit={handlePost}
              className="w-full flex flex-col gap-2 bg-white p-4 rounded-md shadow-sm border border-gray-200 mb-4"
            >
              <input
                type="text"
                placeholder="No que está pensando?"
                value={postConteudo}
                onChange={(e) => setPostConteudo(e.target.value)}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-[#EC68AA] mb-2"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="relative flex items-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="midia-upload"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setPostMidia(f);
                        setPreviewMidia(URL.createObjectURL(f));
                      }
                    }}
                  />
                  <label
                    htmlFor="midia-upload"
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
                  className="bg-[#EC68AA] text-white px-4 py-2 rounded-md hover:bg-pink-500 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <i className="bx bx-send"></i>
                  Publicar
                </button>
              </div>
            </form>

            {/* Lista de posts */}
            {posts.map((post) => (
              <Post
                key={post._id}
                id={post._id}
                username={post.autor}
                userImage={
                  post.avatar
                    ? `http://localhost:5000${post.avatar}`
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
                onPostUpdated={fetchPosts}
                createdAt={post.createdAt}
                autorId={post.autor_id}
              />
            ))}
          </div>
        </div>

        {/* Aside fixo */}
        <Aside />
      </div>
    </Layout>
  );
};

export default Feed;
