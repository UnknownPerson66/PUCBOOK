import { useState, useEffect } from "react";
import Layout from "../components/layout";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import { FiEdit } from "react-icons/fi";

const EditProfilePage = () => {
  const { usuarioAtual, setUsuarioAtual } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [editandoNome, setEditandoNome] = useState(false);
  const [sobre, setSobre] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPerfilAtual, setFotoPerfilAtual] = useState<string | null>(null);
  const [capa, setCapa] = useState<File | null>(null);
  const [fotoCapaAtual, setFotoCapaAtual] = useState<string | null>(null);

  const [abaAtiva, setAbaAtiva] = useState<"visualizacao" | "dados">(
    "visualizacao"
  );

  useEffect(() => {
    if (usuarioAtual) {
      setNome(usuarioAtual.nome);
      setEmail(usuarioAtual.email);
      setSobre(usuarioAtual.sobre || "");
      setFotoPerfilAtual(
        usuarioAtual.fotoPerfil
          ? `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/${usuarioAtual.fotoPerfil}`
          : null
      );
      setFotoCapaAtual(
        usuarioAtual.fotoCapa
          ? `https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/${usuarioAtual.fotoCapa}`
          : null
      );
    }
  }, [usuarioAtual]);

  const handleFileChangePerfil = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFoto(e.target.files[0]);
  };
  const handleFileChangeCapa = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setCapa(e.target.files[0]);
  };

  const handleSaveVisual = async () => {
    if (!usuarioAtual?._id) return toast.error("ID do usuário não encontrado.");
    try {
      const respInfo = await fetch(
        `http://localhost:5000/api/usuarios/${usuarioAtual._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, sobre }),
        }
      );
      if (!respInfo.ok) throw new Error("Erro ao atualizar sobre.");

      let novoPerfil = usuarioAtual.fotoPerfil;
      if (foto) {
        const fd = new FormData();
        fd.append("foto", foto);
        const resp = await fetch(
          `http://localhost:5000/api/usuarios/${usuarioAtual._id}/foto-perfil`,
          { method: "PUT", body: fd }
        );
        if (resp.ok) {
          const data = await resp.json();
          novoPerfil = data.fotoPerfil;
          setFotoPerfilAtual(`http://localhost:5000${data.fotoPerfil}`);
        }
      }

      let novaCapa = usuarioAtual.fotoCapa;
      if (capa) {
        const fd2 = new FormData();
        fd2.append("capa", capa);
        const resp2 = await fetch(
          `http://localhost:5000/api/usuarios/${usuarioAtual._id}/foto-capa`,
          { method: "PUT", body: fd2 }
        );
        if (resp2.ok) {
          const d2 = await resp2.json();
          novaCapa = d2.fotoCapa;
          setFotoCapaAtual(`http://localhost:5000${d2.fotoCapa}`);
        }
      }

      setUsuarioAtual((prev) =>
        prev
          ? { ...prev, nome, sobre, fotoPerfil: novoPerfil, fotoCapa: novaCapa }
          : null
      );
      setEditandoNome(false);
      toast.success("Visualização atualizada com sucesso!");
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`);
    }
  };

  const handleSaveDados = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioAtual?._id) return toast.error("ID do usuário não encontrado.");
    try {
      const body: any = { nome, email };
      if (senha) body.senha = senha;

      const resp = await fetch(
        `http://localhost:5000/api/usuarios/${usuarioAtual._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      if (!resp.ok) throw new Error("Erro ao atualizar dados.");
      const updated = await resp.json();

      setUsuarioAtual((prev) =>
        prev ? { ...prev, nome: updated.nome, email: updated.email } : null
      );
      setSenha("");
      toast.success("Dados atualizados com sucesso!");
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`);
    }
  };

  return (
    <Layout>
      <div className="bg-gray-100 min-h-screen pt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 px-4">
          <aside className="md:w-1/4 bg-white rounded shadow p-4">
            <h2 className="text-2xl font-semibold mb-4 w-full text-pink-400">
              Editar cadastro
            </h2>
            <button
              className={`w-full text-[16px] text-left px-3 py-2 rounded hover:cursor-pointer ${
                abaAtiva === "visualizacao"
                  ? "bg-pink-400 text-white"
                  : "hover:bg-pink-100"
              }`}
              onClick={() => setAbaAtiva("visualizacao")}
            >
              Perfil
            </button>
            <button
              className={`w-full text-left px-3 py-2 mt-2 rounded hover:cursor-pointer ${
                abaAtiva === "dados"
                  ? "bg-pink-400 text-white"
                  : "hover:bg-pink-100"
              }`}
              onClick={() => setAbaAtiva("dados")}
            >
              Privacidade e segurança
            </button>
          </aside>

          <div className="md:w-3/4 space-y-6">
            {abaAtiva === "visualizacao" ? (
              <div className="bg-white p-6 rounded shadow">
                <div className="relative h-80 bg-gray-200 rounded overflow-hidden">
                  {capa ? (
                    <img
                      src={URL.createObjectURL(capa)}
                      alt="Capa preview"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : fotoCapaAtual ? (
                    <img
                      src={fotoCapaAtual}
                      alt="Capa atual"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      Sem foto de capa
                    </div>
                  )}
                  <label className="absolute bottom-2 right-4 bg-pink-400 bg-opacity-50 text-white px-3 py-1 rounded z-10 cursor-pointer text-sm hover:bg-opacity-70 hover:bg-pink-700">
                    Alterar capa
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChangeCapa}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="relative">
                  <div className="absolute left-6 -top-16">
                    <div className="relative">
                      {foto ? (
                        <img
                          src={URL.createObjectURL(foto)}
                          alt="Perfil preview"
                          className="w-32 h-32 rounded-full border-4 border-white object-cover"
                        />
                      ) : fotoPerfilAtual ? (
                        <img
                          src={fotoPerfilAtual}
                          alt="Perfil atual"
                          className="w-32 h-32 rounded-full border-4 border-white object-cover"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gray-300 border-4 border-white flex items-center justify-center text-gray-500">
                          Sem foto
                        </div>
                      )}
                      <label className="absolute bottom-0 right-0 bg-pink-400 text-white rounded p-1 text-xs z-10 cursor-pointer hover:bg-pink-700">
                        Alterar foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChangePerfil}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="h-16" />
                </div>

                <div className="mt-4 text-left ml-4 mr-4">
                  <div className="flex items-center mb-2">@
                    {editandoNome ? (
                      <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="px-3 py-1 border rounded text-[16px] w-full max-w-sm"
                        placeholder="Seu nome"
                      />
                    ) : (
                      <h3 className="text-[14px] font-semibold mr-2">{nome}</h3>
                    )}
                    <button
                      onClick={() => setEditandoNome((prev) => !prev)}
                      type="button"
                      className="text-pink-400 hover:text-pink-800"
                      title={editandoNome ? "Cancelar edição" : "Editar nome"}
                    >
                      <FiEdit size={20} className="hover:cursor-pointer" />
                    </button>
                  </div>

                  <h3 className="text-[16px] font-semibold mb-2 text-pink-400">Sobre</h3>
                  <textarea
                    value={sobre}
                    onChange={(e) => setSobre(e.target.value)}
                    placeholder="Conte um pouco sobre você..."
                    className="w-full px-4 py-2 border rounded h-28 resize-none"
                  />
                </div>

                <button
                  onClick={handleSaveVisual}
                  className="mt-6 w-full bg-pink-400 text-white py-2 rounded hover:cursor-pointer hover:scale-101 duration-300"
                >
                  Salvar alterações
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSaveDados}
                className="bg-white p-6 rounded shadow space-y-4"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail"
                  className="w-full px-4 py-2 border rounded"
                  required
                />
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Nova senha"
                  className="w-full px-4 py-2 border rounded"
                />
                <button
                  type="submit"
                  className="w-full bg-pink-400 text-white py-2 rounded hover:bg-pink-700"
                >
                  Salvar dados
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditProfilePage;
