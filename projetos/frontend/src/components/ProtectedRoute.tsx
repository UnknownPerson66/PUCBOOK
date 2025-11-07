import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { JSX } from "react";

export const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { usuarioAtual, loading } = useAuth();

  if (loading) {
    return <div>Carregando...</div>;
  }

  if (!usuarioAtual) {
    return <Navigate to="/" replace />;
  }

  return children;
};