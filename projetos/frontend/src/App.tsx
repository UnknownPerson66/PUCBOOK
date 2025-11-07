import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Feed from "./pages/Feed";
import Chat from "./pages/chat";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import EditProfilePage from "./pages/EditProfilePage";
import Post from "./components/shared/post";
import CriarComunidade from "./pages/criarcomunidade";
import Comunidade from "./pages/comunidade";
import UserProfile from "./pages/profileUser";


function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Rotas protegidas */}
          <Route path="/feed" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/perfil/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><Comunidade /></ProtectedRoute>} />
          <Route path="/communitycreate" element={<ProtectedRoute><CriarComunidade /></ProtectedRoute>} />
          <Route path="/community/:id" element={<ProtectedRoute><Comunidade /></ProtectedRoute>} />
          <Route path="/editar-perfil" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
          <Route
            path="/post"
            element={
              <ProtectedRoute>
                <Post
                  id="680ab35b25280b9bf20c085c"
                  username="puc"
                  userImage="https://plus.unsplash.com/premium_photo-1689568126014-06fea9d5d341?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8cGVyZmlsfGVufDB8fDB8fHww"
                  postText="Hello World!"
                  postImage="https://static.vecteezy.com/ti/fotos-gratis/t2/36324708-ai-gerado-cenario-do-uma-tigre-caminhando-dentro-a-floresta-foto.jpg"
                  createdAt=""
                  autorId=""
                />
              </ProtectedRoute>
            }
          />
         
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
