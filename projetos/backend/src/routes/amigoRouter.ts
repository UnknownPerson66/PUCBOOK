
import { Router } from "express";
import { AmigoController } from "src/controllers/AmigoControllers";


const amigosRouter = Router();
const amigoControllers = new AmigoController();

amigosRouter.get(
  "/amigos",
  (req, res) => {
    amigoControllers.getAmigos(req, res);
  }
);
amigosRouter.delete(
  "/amigos/:id",
  (req, res) => {
    amigoControllers.delete(req, res);
  }
)

amigosRouter.post(
  "/amigos",
  (req, res) => {
    amigoControllers.createAmizade(req, res);
  }
)

amigosRouter.get(
  "/buscarAmigos/:id",
  (req, res) => {
    amigoControllers.buscarAmizade(req, res);
  }
)

amigosRouter.put(
  "/aceitarAmizade/:id",
  (req, res) => {
    amigoControllers.update(req, res);
  }
)

amigosRouter.delete(
  "/removerAmizade/:usuario1/:usuario2",
  (req, res) => {
    amigoControllers.deleteAmizade(req, res);
  }


)

amigosRouter.get(
  "/verificarAmizade/:usuario1/:usuario2",
  (req, res) => {
    amigoControllers.verificarAmizade(req, res);
  }
)


amigosRouter.get(
  "/contarAmigos/:id",
  (req, res) => {
    amigoControllers.contarAmigos(req, res);
  }
)

export { amigosRouter }
