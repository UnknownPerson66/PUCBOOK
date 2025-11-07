import { Router } from "express";
import { MensagemControllers } from "src/controllers/MensagemControllers";


const mensagemRouter = Router();
const mensagemControllers = new MensagemControllers();

mensagemRouter.post(
    "/",
    (req, res) => {
        mensagemControllers.createMensagem(req, res);
    }
)

mensagemRouter.get(
    "/",
    (req, res) => {
        mensagemControllers.ListarMensagens(req, res);
    }
);

mensagemRouter.get(
    "/conversas/:userId",
    (req, res) => {
        mensagemControllers.getConversasUsuario(req, res);
    }
);

mensagemRouter.get(
    "/:id",
    (req, res) => {
        mensagemControllers.ListarEspecificaMensagem(req, res);
    }
)

mensagemRouter.delete(
    "/:id",
    (req, res) => {
        mensagemControllers.deleteMensagem(req, res);
    }
)

mensagemRouter.get(
    "/between-users/:user1/:user2",
    (req, res) => {
        mensagemControllers.getConversa(req, res);
    }
);

export { mensagemRouter };