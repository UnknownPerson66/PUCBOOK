import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

interface Usuario {
  _id: string;
  nome: string;
  fotoPerfil?: string;
}

interface Amizade {
  usuario1: Usuario;
  usuario2: Usuario;
  status: boolean;
}

interface Comunidade {
  _id: string;
  nome: string;
  fotoPerfilComunidade?: string;
}

const Aside: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"amigos" | "comunidades">(
    "amigos"
  );
  const [amigos, setAmigos] = useState<Usuario[]>([]);
  const [loadingAmigos, setLoadingAmigos] = useState(true);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [loadingComus, setLoadingComus] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const userId = localStorage.getItem("userId") ?? "";

  useEffect(() => {
    if (!userId) {
      setLoadingAmigos(false);
      return;
    }
    (async () => {
      try {
        const { data } = await axios.get<Amizade[]>(
          `http://localhost:5000/api/amigos/buscarAmigos/${userId}`
        );
        const outros = data
          .filter((am) => am?.usuario1 && am?.usuario2 && am.status === true)
          .map((am) => {
            if (am.usuario1._id !== userId) return am.usuario1;
            if (am.usuario2._id !== userId) return am.usuario2;
            return null;
          })
          .filter(Boolean) as Usuario[];
        setAmigos(outros);
      } catch (err) {
        console.error("Erro ao buscar amigos:", err);
      } finally {
        setLoadingAmigos(false);
      }
    })();
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setLoadingComus(false);
      return;
    }
    (async () => {
      try {
        const { data } = await axios.get<Comunidade[]>(
          `http://localhost:5000/api/comunidades/membros/${userId}`
        );
        setComunidades(data);
      } catch (err) {
        console.error("Erro ao carregar comunidades:", err);
      } finally {
        setLoadingComus(false);
      }
    })();
  }, [userId]);

  return (
    <>
      <button
        className="fixed right-4 top-[75px] z-[60] bg-[#EC68AA] text-white p-2 rounded-full shadow 2xl:hidden h-10 w-10"
        onClick={() => setIsOpen(!isOpen)}
      >
        <i
          className={`bx ${isOpen ? "bx-x" : "bx-chevron-left"} text-medium`}
        ></i>
      </button>

      <aside
        className={`fixed top-[70px] h-[calc(100vh-70px)] w-80 bg-white rounded-l-lg shadow-lg border-l border-gray-200 p-4 flex flex-col z-[55] transition-transform duration-300
    ${isOpen ? "translate-x-0" : "translate-x-full"} 2xl:translate-x-0 right-0`}
      >
        <div className="flex gap-2 mb-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("amigos")}
            className={`pb-2 px-4 cursor-pointer ${
              activeTab === "amigos"
                ? "border-b-2 border-[#EC68AA] text-[#EC68AA]"
                : "text-gray-600 hover:text-[#EC68AA]"
            }`}
          >
            Amigos
          </button>
          <button
            onClick={() => setActiveTab("comunidades")}
            className={`pb-2 px-4 cursor-pointer ${
              activeTab === "comunidades"
                ? "border-b-2 border-[#EC68AA] text-[#EC68AA]"
                : "text-gray-600 hover:text-[#EC68AA]"
            }`}
          >
            Comunidades
          </button>
        </div>

        {activeTab === "amigos" ? (
          loadingAmigos ? (
            <div className="flex-1 flex items-center justify-center">
              <i className="bx bx-loader-alt bx-spin text-2xl text-gray-400"></i>
            </div>
          ) : amigos.length > 0 ? (
            <ul className="overflow-y-auto space-y-2 flex-1 max-h-[calc(100vh-180px)]">
              {amigos.map((u) => (
                <li
                  key={u._id}
                  className="flex items-center hover:bg-gray-50 rounded"
                >
                  <Link
                    to={`/perfil/${u._id}`}
                    className="flex items-center gap-3 p-2 flex-1"
                  >
                    <img
                      src={
                        u.fotoPerfil
                          ? `http://localhost:5000${u.fotoPerfil}`
                          : "https://thumbs.dreamstime.com/b/vetor-de-ícone-perfil-do-avatar-padrão-foto-usuário-mídia-social-183042379.jpg"
                      }
                      alt={u.nome}
                       className="w-11 h-11 rounded-full object-cover"
                    />
                    <span className="text-sm font-medium text-gray-800">
                      {u.nome}
                    </span>
                  </Link>
                  <Link
                    to="/chat"
                    onClick={() => {
                      console.log(
                        "[Aside] Clicou para chat com:",
                        u._id,
                        u.nome,
                      );
                      localStorage.setItem(
                        "redirectToChatWith",
                        JSON.stringify({
                          id: u._id,
                          name: u.nome,
                          photo: u.fotoPerfil,
                        })
                      );
                    }}
                    state={{ friendId: u._id, friendName: u.nome, friendPhoto: u.fotoPerfil }}
                    className="ml-auto mr-2 text-gray-500 hover:text-[#EC68AA]"
                    title="Enviar mensagem"
                  >
                    <img src="send_button.png" alt="Enviar Mensagem"
                    className="h-5 w-auto duration-300 delay-100 hover:scale-110" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
              <i className="bx bx-user-x text-2xl mb-2"></i>
              <p className="text-sm">Nenhum amigo adicionado</p>
            </div>
          )
        ) : loadingComus ? (
          <div className="flex-1 flex items-center justify-center">
            <i className="bx bx-loader-alt bx-spin text-2xl text-gray-400"></i>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <Link
              to="/communitycreate"
              className="flex items-center gap-3 p-2 mb-2 hover:bg-gray-50 rounded cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#EC68AA] flex items-center justify-center">
                <i className="bx bx-plus text-xl text-white"></i>
              </div>
              <span className="text-sm font-medium text-gray-800">
                Criar Comunidade
              </span>
            </Link>

            {comunidades.length > 0 ? (
              <ul className="overflow-y-auto space-y-2 max-h-[calc(100vh-220px)]">
                {comunidades.map((c) => (
                  <li key={c._id}>
                    <Link
                      to={`/community/${c._id}`}
                      className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <img
                        src={
                          c.fotoPerfilComunidade
                            ? `http://localhost:5000${c.fotoPerfilComunidade}`
                            : "https://cdn-icons-png.flaticon.com/512/2102/2102647.png"
                        }
                        alt={c.nome}
                        className="w-11 h-11 rounded-full object-cover"
                      />
                      <span className="text-sm font-medium text-gray-800">
                        {c.nome}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                <i className="bx bx-group text-2xl mb-2"></i>
                <p className="text-sm">Não participa de nenhuma comunidade</p>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

export default Aside;
