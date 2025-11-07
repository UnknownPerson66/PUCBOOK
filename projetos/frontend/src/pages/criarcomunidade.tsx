// src/pages/CriarComunidade.tsx

import Layout from "../components/layout";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";

axios.defaults.baseURL = "https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api";

export default function CriarComunidade() {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");
  const [regras, setRegras] = useState("");
  const [tipo, setTipo] = useState<"publica" | "privada">("publica");
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [moderadores, setModeradores] = useState("");
  const [carregando, setCarregando] = useState(false);

  const { usuarioAtual } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!usuarioAtual) {
      toast.error("Faça login para criar comunidade.");
      navigate("/login");
    }
  }, [usuarioAtual, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFotoPerfil(file);
      setFotoPreview(URL.createObjectURL(file));
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);

    if (!usuarioAtual?._id) {
      toast.error("Usuário não autenticado.");
      return;
    }

    const formData = new FormData();
    formData.append("nome", nome);
    formData.append("descricao", descricao);
    formData.append("categoria", categoria);
    formData.append("regras", regras);
    formData.append("tipo", tipo);
    formData.append("autor_id", usuarioAtual._id);
    formData.append("membros", usuarioAtual._id);

    if (fotoPerfil) {
      formData.append("foto", fotoPerfil);
    }

    if (moderadores) {
      formData.append(
        "moderadores",
        JSON.stringify(
          moderadores
            .split(",")
            .map((m) => m.trim())
            .filter((m) => m)
        )
      );
    }

    try {
      const response = await axios.post("/comunidades", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Comunidade criada com sucesso!");
      navigate(`/community/${response.data._id}`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erro ao criar comunidade");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50 p-8 items-start justify-center gap-8">
        {/* ASIDE */}
        <aside className="w-full lg:w-72 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Foto de Perfil
          </h2>

          {/* Área da imagem */}
          <label
            htmlFor="fotoUpload"
            className="relative w-full aspect-square bg-gray-300/60 border border-dashed border-gray-400 rounded-md flex items-center justify-center cursor-pointer overflow-hidden"
          >
            {fotoPreview ? (
              <img
                src={fotoPreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-600">Escolher foto</span>
            )}
            <input
              id="fotoUpload"
              type="file"
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </label>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white rounded-lg shadow-sm p-8"
        >
          <h1 className="text-2xl font-bold text-pink-600 mb-6">
            Criar Nova Comunidade
          </h1>

          {/* Nome da Comunidade */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome da comunidade
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none  focus:border-pink-500"
            />
          </div>

          {/* Descrição */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none  focus:border-pink-500 h-24"
            />
          </div>

          {/* Categoria */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoria
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none   focus:border-pink-500"
            >
              <option value="">Selecione uma categoria</option>
              <option value="jogos">🎮 Jogos</option>
              <option value="educacao">🎓 Educação</option>
              <option value="arte">🎨 Arte & Design</option>
              <option value="livros">📚 Livros</option>
              <option value="esportes">🏆 Esportes</option>
              <option value="musica">🎵 Música</option>
              <option value="tecnologia">💻 Tecnologia</option>
              <option value="pets">🐾 Pets</option>
              <option value="saude">🧠 Saúde Mental</option>
              <option value="fotografia">📸 Fotografia</option>
              <option value="outros">✨ Outros</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Regras da comunidade
            </label>
            <textarea
              value={regras}
              onChange={(e) => setRegras(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none  focus:border-pink-500 h-24"
              placeholder="Exemplo:
- Respeite todos os membros
- Mantenha o conteúdo relevante
- Proibido spam"
            />
          </div>

          {/* Tipo */}
          {/* <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de comunidade
          </label>
           <div className="flex space-x-4">
            {(["publica", "privada"] as const).map((t) => (
              <label 
                key={t}
                className="flex items-center space-x-2 text-sm text-gray-600"
              >
                <input
                  type="radio"
                  name="tipo"
                  value={t}
                  checked={tipo === t}
                  onChange={() => setTipo(t)}
                  className="h-4 w-4 text-pink-600 focus:ring-pink-500"
                />
                <span>{t === "publica" ? "Pública" : "Privada"}</span>
              </label>
            ))}
          </div> 
        </div> */}

          {/* Moderadores */}
          {/* <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Moderadores (IDs separados por vírgula)
          </label>
          <input
            type="text"
            value={moderadores}
            onChange={(e) => setModeradores(e.target.value)}
            placeholder="ID1, ID2, ID3"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none  focus:border-pink-500"
          />
        </div> */}

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-pink-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
          >
            {carregando ? "Criando..." : "CRIAR COMUNIDADE"}
          </button>
        </form>
      </div>
    </Layout>
  );
}
