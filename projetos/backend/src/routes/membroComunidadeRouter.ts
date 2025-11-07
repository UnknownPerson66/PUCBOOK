
import { Router } from "express";
import { MembroComunidadeControllers } from "src/controllers/MembrosComunidadeControllers";


const membroComunidadeRouter = Router();
const membroComunidadeControllers = new MembroComunidadeControllers();

membroComunidadeRouter.post(
   "/MembroComunidade",
    (req, res) => {
        membroComunidadeControllers.createMembroComunidade(req, res);
    }
)

membroComunidadeRouter.get(
   "/MembroComunidade",
    (req, res) => {
        membroComunidadeControllers.ListarMembrosComunidade(req, res);
    }
);

membroComunidadeRouter.get(
    "/MembroComunidade/:id",
    (req, res) => {
        membroComunidadeControllers.ListarMembroEspecificaComunidade(req, res);
    }
)
membroComunidadeRouter.delete(
   "/MembroComunidade/:id",
    (req, res) => {
        membroComunidadeControllers.deleteMembroComunidade(req, res);
    }
)

export { membroComunidadeRouter };
