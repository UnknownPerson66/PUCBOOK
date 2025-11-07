import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const RegisterPage = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
  
    try {
      const response = await fetch("https://pmv-ads-2025-1-e4-proj-infra-t4-grupo05032025-production.up.railway.app/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
        }),
      });
  
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Erro ao cadastrar");
      }
  
      const data = await response.json();
      toast.success(`${data.message}`);
  
      setTimeout(() => navigate("/"), 2000);
    } catch (err: any) {
      toast.error(`❌ Erro no cadastro: ${err.message}`);
    }
  };
  

  return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center">
          <h1 className="text-4xl font-bold text-pink-500 mb-4">PucBook</h1>
          <div className="bg-white shadow-md rounded-md p-8 w-96">
            <h2 className="text-xl font-semibold text-center mb-1">
              Criar uma conta
            </h2>
            <p className="text-sm text-center text-gray-500 mb-4">
              É rápido e fácil!
            </p>
            <form onSubmit={handleRegister} className="space-y-4">
              <input
                type="text"
                placeholder="Nome de usuário"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full border border-gray-300 rounded px-4 py-2"
                required
              />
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
                className="w-full bg-pink-600 text-white font-bold py-2 rounded hover:bg-pink-700"
              >
                Cadastre-se
              </button>
            </form>
            <p className="text-[10px] text-gray-500 mt-4 text-justify">
              As pessoas que usam nosso serviço podem ter carregado suas
              informações de contato no PucBook. Saiba mais.
              <br />
              Ao clicar em "Cadastre-se", você concorda com nossos Termos,
              Política de Privacidade e Política de Cookies. Você poderá receber
              notificações por SMS e cancelar isso quando quiser.
            </p>
          </div>
        </div>
      </div>
  );
};

export default RegisterPage;
