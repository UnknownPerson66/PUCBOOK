import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import { Usuario } from "../types/Usuario";



interface AuthContextData {
  usuarioAtual: Usuario | null;
  setUsuarioAtual: React.Dispatch<React.SetStateAction<Usuario | null>>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuarioAtual, setUsuarioAtual] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const initAuth = async () => {
      if (userId) {
        try {
          const res = await axios.get<{ usuario: Usuario }>(
            `http://localhost:5000/api/usuarios/${userId}`
          );
          const usuario = {
            ...res.data.usuario,
            sobre: res.data.usuario.sobre || "",
          };
          setUsuarioAtual(usuario);
          localStorage.setItem("usuario", JSON.stringify(usuario));
        } catch (err) {
          console.error("Erro ao carregar usuário logado", err);
          localStorage.removeItem("userId");
          localStorage.removeItem("usuario");
        }
      }
      setLoading(false);
    };
  
    initAuth();
  }, [userId]);

  return (
    <AuthContext.Provider value={{ usuarioAtual, setUsuarioAtual, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextData => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
};
export type { Usuario };

