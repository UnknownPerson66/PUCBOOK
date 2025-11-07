import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import SolicitacaoAmizade from "./solicitacaoAmizade";

const SERVER_URL = "http://localhost:5000";

interface Usuario {
  _id: string;
  nome: string;
  email: string;
  fotoPerfil?: string;
  isAdmin?: boolean;
}
interface Comunidade {
  _id: string;
  nome: string;
  categoria: string;
  fotoPerfilComunidade?: string;
}

const Header = () => {
  const navigate = useNavigate();
  const { usuarioAtual, loading } = useAuth();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mostrarResultadosBusca, setMostrarResultadosBusca] = useState(false);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [filtro, setFiltro] = useState("");
  const [avatarSrc, setAvatarSrc] = useState("/avatar-default.png");
  const [showUserPlusDropdown, setShowUserPlusDropdown] = useState(false);
  const userPlusDropdownRef = useRef<HTMLDivElement>(null);
  const resultadoBuscaRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const userId = localStorage.getItem("userId") || "";

  useEffect(() => {
    if (!loading && !usuarioAtual?._id) navigate("/");
  }, [loading, usuarioAtual, navigate]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const foto = usuarioAtual?.fotoPerfil;
    if (foto) {
      const src = foto.startsWith("http")
        ? foto
        : `${SERVER_URL}/${foto.replace(/^\/+/, "")}`;
      setAvatarSrc(src);
    } else {
      setAvatarSrc("/avatar-default.png");
    }
  }, [usuarioAtual?.fotoPerfil]);

  useEffect(() => {
    const handleClickFora = (evt: MouseEvent) => {
      const tgt = evt.target as Node;

      if (
        resultadoBuscaRef.current &&
        !resultadoBuscaRef.current.contains(tgt)
      ) {
        setMostrarResultadosBusca(false);
      }

      if (userDropdownRef.current && !userDropdownRef.current.contains(tgt)) {
        setShowUserDropdown(false);
      }

      if (
        userPlusDropdownRef.current &&
        !userPlusDropdownRef.current.contains(tgt)
      ) {
        setShowUserPlusDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickFora);
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get<Usuario[]>("/usuarios");
        setUsuarios(res.data.filter((u) => u._id !== userId));
      } catch (err) {
        console.error(err);
      }
    })();
  }, [userId]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get<Comunidade[]>("/comunidades");
        setComunidades(res.data);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const formatarCategoria = (categoria: string) => {
    if (!categoria) return "Sem categoria";
    return categoria[0].toUpperCase() + categoria.slice(1).toLowerCase();
  };

  const usuariosFiltrados = usuarios.filter((u) =>
    u.nome.toLowerCase().includes(filtro.toLowerCase())
  );
  const comunidadesFiltradas = comunidades.filter((c) => {
    const nome = c.nome?.toLowerCase() || "";
    const categoria = c.categoria?.toLowerCase() || "";
    return (
      nome.includes(filtro.toLowerCase()) ||
      categoria.includes(filtro.toLowerCase())
    );
  });
  const shouldShowSearch = !isMobile || showMobileSearch;

  return (
    <header className="fixed top-0 min-h-[70px] w-full bg-[#f2f3f4] flex items-center justify-between px-4 gap-4 shadow-sm shadow-[#f6f6f6] z-90 flex-nowrap">
      {!showMobileSearch && (
        <Link to={`/feed`}>
          <div className="logo px-2 shrink-0">
            <h1 className="font-bold text-lg sm:text-2xl text-[#EC68AA]">
              PUCBOOK
            </h1>
          </div>
        </Link>
      )}

      {shouldShowSearch && (
        <div
          className={`relative flex-1 mx-4 ${
            isMobile && showMobileSearch
              ? "max-w-none"
              : "max-w-xs sm:max-w-md md:max-w-lg"
          }`}
        >
          <input
            type="text"
            placeholder="Buscar usuário ou comunidade..."
            onClick={() => setMostrarResultadosBusca(true)}
            onBlur={() => {
              if (isMobile) {
                setTimeout(() => setShowMobileSearch(false), 200);
              }
            }}
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full px-3 py-1.5 border rounded-full focus:outline-none focus:border-pink-500 focus:ring-pink-500"
          />

          {mostrarResultadosBusca && filtro && (
            <div
              ref={resultadoBuscaRef}
              className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-md max-h-[40vh] overflow-y-auto z-50 p-2"
            >
              <div className="mb-2">
                <h4 className="text-sm font-semibold text-gray-600">
                  Usuários
                </h4>
                {usuariosFiltrados.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Nenhum usuário encontrado.
                  </p>
                ) : (
                  usuariosFiltrados.map((u) => (
                    <Link
                      key={u._id}
                      to={`/perfil/${u._id}`}
                      onClick={() => setMostrarResultadosBusca(false)}
                      className="bg-white rounded-lg shadow p-2 flex items-center gap-2 mb-1 hover:bg-gray-100"
                    >
                      <img
                        src={
                          u.fotoPerfil
                            ? u.fotoPerfil.startsWith("http")
                              ? u.fotoPerfil
                              : `http://localhost:5000${u.fotoPerfil}`
                            : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg"
                        }
                        alt={u.nome}
                        className="w-[40px] h-[40px] rounded-full object-cover"
                      />
                      <span className="text-gray-800 text-sm font-medium">
                        {u.nome}
                      </span>
                    </Link>
                  ))
                )}
              </div>

              <hr className="my-2" />

              <div>
                <h4 className="text-sm font-semibold text-gray-600">
                  Comunidades
                </h4>
                {comunidadesFiltradas.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Nenhuma comunidade encontrada.
                  </p>
                ) : (
                  comunidadesFiltradas.map((c) => (
                    <Link
                      key={c._id}
                      to={`/community/${c._id}`}
                      onClick={() => setMostrarResultadosBusca(false)}
                      className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded mb-1"
                    >
                      <img
                        src={
                          c.fotoPerfilComunidade
                            ? c.fotoPerfilComunidade.startsWith("http")
                              ? c.fotoPerfilComunidade
                              : `http://localhost:5000${c.fotoPerfilComunidade}`
                            : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg"
                        }
                        alt={c.nome}
                        className="w-[50px] h-[50px] rounded-full object-cover"
                      />
                      <div className="flex flex-col">
                        <span className="text-gray-800 text-sm font-medium">
                          {c.nome}
                        </span>
                        <span className="text-xs text-gray-500 mt-0.5">
                          {formatarCategoria(c.categoria || "Sem categoria")}
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center space-x-4 sm:space-x-5 text-xl sm:text-2xl shrink-0">
        {!showMobileSearch && (
          <>
            {isMobile && (
              <button onClick={() => setShowMobileSearch((s) => !s)}>
                <i className="bx bx-search"></i>
              </button>
            )}
            <Link to="/feed" className="hover:text-[#EC68AA]">
              <i className="bx bx-home-alt-2"></i>
            </Link>
            <Link to="/chat" className="hover:text-[#EC68AA]">
              <i className="bx bx-chat"></i>
            </Link>
            <Link to="/communitycreate" className="hover:text-[#EC68AA]">
              <i className="bx bx-group"></i>
            </Link>
            <div ref={userPlusDropdownRef} className="relative">
              <button
                onClick={() => setShowUserPlusDropdown((s) => !s)}
                className="text-2xl hover:text-[#EC68AA] focus:outline-none cursor-pointer"
                aria-label="Menu Usuário Plus"
              >
                <i className="bx bx-user-plus"></i>
              </button>
              {showUserPlusDropdown && (
                <div
                  className={`
                    z-100 px-2 mt-2 shadow-md rounded-md bg-white min-w-[450px]
                    sm:absolute sm:right-7
                    fixed left-1/2 sm:left-auto -translate-x-1/2 sm:translate-x-0
                  `}
                >
                  <SolicitacaoAmizade id={userId} />
                </div>
              )}
            </div>
          </>
        )}

        <div ref={userDropdownRef} className="relative">
          <button
            onClick={() => setShowUserDropdown((s) => !s)}
            className="w-[35px] h-[35px] rounded-full overflow-hidden border border-gray-300 hover:border-[#EC68AA]"
          >
            <img
              src={avatarSrc}
              alt="Avatar"
              className="w-full h-full object-cover cursor-pointer"
            />
          </button>
          {showUserDropdown && (
            <div className="absolute right-0 mt-2 z-[90] shadow-md rounded-md bg-white min-w-[120px]">
              <Link
                to={usuarioAtual?._id ? `/perfil/${usuarioAtual._id}` : "#"}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#EC68AA]"
              >
                Perfil
              </Link>
              <Link
                to="/editar-perfil"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#EC68AA]"
              >
                Editar Perfil
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#EC68AA]"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
