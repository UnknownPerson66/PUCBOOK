import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

interface Usuario {
  _id: string;
  nome: string;
  email: string;
  fotoPerfil: string;
}

interface Amizade {
  usuario1: Usuario;
  usuario2: Usuario;

  status: boolean;
}

interface AmigosProps {
  id?: string;
}

const Amigos: React.FC<AmigosProps> = ({ id }) => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    if (!id) return;

    const buscarAmigos = async () => {
      try {
        const resposta = await axios.get<Amizade[]>(
          `http://localhost:5000/api/amigos/buscarAmigos/${id}`
        );

        // 1. Filtrar entradas inválidas primeiro
        const amigosValidos = resposta.data.filter(
          amigo => amigo?.usuario1?._id && amigo?.usuario2?._id && amigo?.status === true
        );

        // 2. Mapear com verificação de segurança
        const outrosUsuarios = amigosValidos
          .map((amigo) => {
            if (amigo.usuario1._id !== id) return amigo.usuario1;
            if (amigo.usuario2._id !== id) return amigo.usuario2;
            return null;
          })
          .filter(Boolean) as Usuario[]; 

        setUsuarios(outrosUsuarios);
      } catch (erro) {
        console.error("Detalhes do erro:", erro);
      }
    };

    buscarAmigos();
  }, [id]);

  return (
    <div className="mt-4 w-80 h-auto overflow-y-auto scrollbar-none mb-[2%]">
      <div className="grid grid-cols-3 gap-2">
        {usuarios.map((usuario) => {
         const imagemUrl = usuario.fotoPerfil
  ? usuario.fotoPerfil.startsWith("http")
    ? usuario.fotoPerfil
    : `http://localhost:5000${usuario.fotoPerfil}`
  : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg";


          return (
            <Link
              key={usuario._id}
              to={`/perfil/${usuario._id}`}
              className="bg-white border border-gray-200 rounded-lg flex flex-col items-center p-4 hover:shadow"
            >
              <div className="rounded-full overflow-hidden w-[50px] h-[50px] flex items-center justify-center">
                <img
                  src={imagemUrl}
                  alt={usuario.nome}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2 text-gray-800 text-center">
                <h1 className="text-sm font-medium">{usuario.nome}</h1>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Amigos;