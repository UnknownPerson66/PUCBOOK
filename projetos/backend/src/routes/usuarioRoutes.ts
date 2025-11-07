import { Router } from "express";
import { UsuarioControllers } from "src/controllers/UsuarioControllers";
import upload from "src/middlewares/uploadprofile";


const usuarioRouter = Router();
const usuarioControllers = new UsuarioControllers();


usuarioRouter.get("/:id", (req, res) => {
  usuarioControllers.getUsuarioById(req, res);
});

// Rota para consultar usuários
usuarioRouter.get("/", (req, res) => {
  usuarioControllers.getUsuario(req, res);
});

// Rota para criar um novo usuário
usuarioRouter.post("/", (req, res) => {
  usuarioControllers.createUsuario(req, res);
});

// Rota para editar um usuário
usuarioRouter.put("/:id", (req, res) => {
  usuarioControllers.editUsuario(req, res);
});

// Rota para upload da foto de perfil
usuarioRouter.put("/:id/foto-perfil", upload.single("foto"), (req, res) => {
  usuarioControllers.uploadFotoPerfil(req, res);
});

// Rota para deletar um usuário
usuarioRouter.delete("/:id", (req, res) => {
  usuarioControllers.deleteUsuario(req, res);
});

usuarioRouter.put("/:id/foto-capa", upload.single("capa"), (req, res) => {
  usuarioControllers.uploadFotoCapa(req, res);
});

export { usuarioRouter };