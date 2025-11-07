import { Router } from "express";
import Comunidade from "src/models/comunidade";
import upload from "src/middlewares/uploadprofile";
import { Usuario } from "src/models/usuario";
import { ComunidadeControllers } from "src/controllers/ComunidadeControllers";
import { MembroComunidadeControllers } from "src/controllers/MembrosComunidadeControllers";

const comunidadeRouter = Router();
const comunidadeControllers = new ComunidadeControllers();
const membrosComunidadeController = new MembroComunidadeControllers();

comunidadeRouter.post(
  "/",
  upload.single("foto"), 
  (req, res) => {
    comunidadeControllers.createComunidade(req, res);
  }
);

comunidadeRouter.get(
   "/",
    (req, res) => {
        comunidadeControllers.ListarComunidade(req, res);
    }
);

comunidadeRouter.get(
    "/:id",
    (req, res) => {
        comunidadeControllers.ListarEspecificaComunidade(req, res);
    }
)
comunidadeRouter.delete(
   "/:id",
    (req, res) => {
        comunidadeControllers.deleteComunidade(req, res);
    }
)

comunidadeRouter.put(
  "/:id/foto-perfil",
  upload.single("foto"),
  (req, res) => {
    comunidadeControllers.uploadFotoPerfilComunidade(req, res);
  }
);

comunidadeRouter.get('/comunidades/publico/:id', async (req, res) => {
  try {
    const comunidade = await Comunidade.findById(req.params.id)
      .select('nome descricao categoria fotoPerfilComunidade autor_id membros')
      .lean();
    res.json({ comunidade });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar comunidade' });
  }
});

comunidadeRouter.get('/usuarios/publico/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id)
      .select('nome fotoPerfil')
      .lean();
    res.json(usuario);
  } catch (err) {
    res.status(404).json({ error: 'Usuário não encontrado' });
  }
});

comunidadeRouter.get('/membros/:userId', comunidadeControllers.listarComunidadesDoUsuario.bind(comunidadeControllers));
comunidadeRouter.get('/:id/membros/verificar/:userId', comunidadeControllers.verificarMembro.bind(comunidadeControllers));
comunidadeRouter.post('/:id/membros/entrar', comunidadeControllers.entrarComunidade.bind(comunidadeControllers));

export { comunidadeRouter };