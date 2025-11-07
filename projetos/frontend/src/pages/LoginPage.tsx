import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const navigate = useNavigate();

  const { setUsuarioAtual } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      if (!response.ok) {
        throw new Error("Erro no login");
      }

      const data = await response.json();

      // Persistência no localStorage
      localStorage.setItem("userId", data.usuario._id);
      localStorage.setItem("token", data.token);
      localStorage.setItem("isAdmin", data.usuario.isAdmin);
      localStorage.setItem(
        "usuario",
        JSON.stringify({
          _id: data.usuario._id,
          nome: data.usuario.nome,
          email: data.usuario.email,
          fotoPerfil: data.usuario.fotoPerfil || "",
          fotoCapa: data.usuario.fotoCapa || "",
        })
      );

      // Atualiza o estado global
      setUsuarioAtual({
        _id: data.usuario._id,
        nome: data.usuario.nome,
        email: data.usuario.email,
        fotoPerfil: data.usuario.fotoPerfil || "",
        fotoCapa: data.usuario.fotoCapa || "",
      });

      toast.success("Login realizado com sucesso!");

      // Aguardar a atualização do estado e navegar para a página Feed
      setTimeout(() => {
        navigate("/feed"); // redireciona sem atraso
      }, 500);

    } catch (err: any) {
      toast.error(`Erro no login: ${err.message}`);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50">
      <div className="flex w-10/12 max-w-5xl justify-between items-center">
        <div className="w-1/2">
          <h1 className="text-4xl font-bold text-pink-500 mb-4">PucBook</h1>
          <p className="text-gray-600 text-lg">
            No Pucbook, você compartilha aprendizado, troca experiências e
            cresce junto com sua rede.
          </p>
        </div>

        <div className="bg-white shadow-md rounded-md p-8 w-96">
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded px-4 py-2"
              required
            />
            <input
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full border border-gray-300 rounded px-4 py-2"
              required
            />
            <button
              type="submit"
              className="w-full bg-pink-400 text-white font-semibold py-2 rounded hover:bg-pink-500"
            >
              Entrar
            </button>
          </form>
          <hr className="my-4" />
          <button
            onClick={() => navigate("/register")}
            className="w-full bg-pink-600 text-white font-semibold py-2 rounded hover:bg-pink-700"
          >
            Criar conta
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
