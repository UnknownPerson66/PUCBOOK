import { Router } from "express";
import { ComentarioController } from "src/controllers/ComentarioControllers";
import { CurtidasController } from "src/controllers/CurtidasControllers";
import { PostControllers } from "src/controllers/postControllers";
import upload from "src/middlewares/uploadprofile";
 
const postRouter = Router();
const postControllers = new PostControllers();
const comentarioController = new ComentarioController();
const curtidasController = new CurtidasController();

// Rotas para Usuários
postRouter.get("/post", (req, res) => { postControllers.obterPost(req, res) });
// postRouter.post("/post", (req, res) => { postControllers.criarPost(req, res); })
postRouter.post(
  "/post",
  upload.single("midia"),
  (req, res) => { postControllers.criarPost(req, res); }
);
postRouter.delete("/post/:id", (req, res) => { postControllers.deletePost(req, res); })
postRouter.post("/post/:id/comentar", (req, res) => {comentarioController.createComentario(req, res);});
 
postRouter.delete(
  "/post/:postId/comentario/:id",  
  (req, res) => { comentarioController.deleteComentario(req, res); }
);

postRouter.get(
  "/comunidades/:id",
  postControllers.listarPostsPorComunidade.bind(postControllers)
);

postRouter.post(
  "/post/comunidade/:id",
  upload.single("midia"),
  (req, res) => { postControllers.criarPostNaComunidade(req, res); }
);

export { postRouter };