import React, { useEffect, useState } from "react";
import axios from "axios";

interface Usuario {
  _id: string;
  nome: string;
  email: string;
  fotoPerfil: string;
}

class NotificacaoSolicitacaoAmizade {
  idSolicitacao: string = '';
  solicitante: Usuario = {
    _id: '',
    nome: '',
    email: '',
    fotoPerfil: '',
  };
  status: boolean = false;
}

interface AmigosProps {
  id: string;
}

const SolicitacaoAmizade: React.FC<AmigosProps> = ({ id }) => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState<Usuario[]>([]);
  const [enviando, setEnviando] = useState<string | null>(null);
  const [filtro, setFiltro] = useState("");
  const [solicitacao, setSolicitacao] = useState<NotificacaoSolicitacaoAmizade[]>([]);
  const userId = localStorage.getItem("userId") || "";

  const buscarSolicitacoes = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/amigos/buscarAmigos/${id}`);
      if (res.status !== 200) {
        throw new Error("Erro ao buscar usuários");
      }
      
      const sol: NotificacaoSolicitacaoAmizade[] = [];
      res.data.forEach((amigo: any) => {
        if (amigo.status === false && amigo.usuario2 && amigo.usuario1._id !== userId) {
          const novaSolicitacao = new NotificacaoSolicitacaoAmizade();
          novaSolicitacao.idSolicitacao = amigo._id;
          novaSolicitacao.solicitante = amigo.usuario1;
          novaSolicitacao.status = amigo.status;
          sol.push(novaSolicitacao);
        }
      });

      setSolicitacao(sol);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
  };

  const aceitarSolicitacao = async (solicitacaoId: string) => {
    try {
      setEnviando(solicitacaoId);
      const res = await axios.put(`http://localhost:5000/api/amigos/aceitarAmizade/${solicitacaoId}`);
      if (res.status !== 200) {
        throw new Error("Erro ao aceitar solicitação");
      }
      removerSolicitacao(solicitacaoId);
    } catch (error) {
      console.error("Erro ao aceitar solicitação:", error);
      alert("Erro ao aceitar solicitação.");
    } finally {
      setEnviando(null);
    }
  };

  const removerSolicitacao = (solicitacaoId: string) => {
    setSolicitacao((sol) => sol.filter((s) => s.idSolicitacao !== solicitacaoId));
  };

  const recusarSolicitacao = async (solicitacaoId: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/amigos/amigos/${solicitacaoId}`);
      removerSolicitacao(solicitacaoId);
    } catch (error) {
      console.error("Erro ao recusar solicitação:", error);
    }
  };

  const removerUsuario = (idRemover: string) => {
    setUsuarios((prev) => prev.filter((u) => u._id !== idRemover));
    setUsuariosFiltrados((prev) => prev.filter((u) => u._id !== idRemover));
  };

  useEffect(() => {
    buscarSolicitacoes();
  }, [id]);

  useEffect(() => {
    const filtrados = usuarios.filter((u) =>
      u.nome.toLowerCase().includes(filtro.toLowerCase())
    );
    setUsuariosFiltrados(filtrados);
  }, [filtro, usuarios]);

  return (
<div className="w-full max-w-xl mx-auto px-4 py-3 sm:px-6">
  <input
    type="text"
    placeholder="Buscar usuário..."
    value={filtro}
    onChange={(e) => setFiltro(e.target.value)}
    className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-pink-500 focus:ring-pink-500 text-[16px]"
  />

  <div className="mt-4 max-h-[400px] overflow-y-auto space-y-3">
    {solicitacao.map((sol) => (
      <div
        key={sol.solicitante._id}
        className="flex flex-wrap items-center justify-between bg-white p-3 rounded-lg shadow-sm hover:shadow transition gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-300 shrink-0">
            <img
              src={
                sol.solicitante.fotoPerfil
                  ? `http://localhost:5000${sol.solicitante.fotoPerfil}`
                  : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg"
              }
              alt="Perfil"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-sm break-words min-w-0">
            <p className="font-semibold text-gray-800 truncate">{sol.solicitante.nome}</p>
            <p className="text-gray-500 truncate">{sol.solicitante.email}</p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap justify-end sm:justify-normal">
          <button
            onClick={() => aceitarSolicitacao(sol.idSolicitacao)}
            disabled={enviando === sol.idSolicitacao}
            className={`px-3 py-1 rounded-md text-white text-sm cursor-pointer ${
              enviando === sol.idSolicitacao
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-pink-500 hover:bg-pink-600"
            }`}
          >
            {enviando === sol.idSolicitacao ? "Enviando..." : "Aceitar"}
          </button>
          <button
            onClick={() => recusarSolicitacao(sol.idSolicitacao)}
            className="px-3 py-1 rounded-md bg-gray-300 hover:bg-gray-400 text-sm text-gray-700 cursor-pointer"
          >
            Recusar
          </button>
        </div>
      </div>
    ))}
    {usuariosFiltrados.length === 0 && (
      <p className="text-center text-gray-500 text-sm">Nenhum usuário encontrado.</p>
    )}
  </div>
</div>
  );
};

export default SolicitacaoAmizade;
