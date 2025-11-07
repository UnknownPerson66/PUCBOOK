import { Router } from "express";
import { ComentarioController } from "src/controllers/ComentarioControllers";

const comentarioRouter = Router();
const comentarioController = new ComentarioController();

comentarioRouter.post("/", (req, res) => {
    comentarioController.createComentario(req, res);
});

comentarioRouter.get("/", (req, res) => {
    comentarioController.getComentarios(req, res);
});

comentarioRouter.delete("/:id", (req, res) => {
    comentarioController.deleteComentario(req, res);
});

export { comentarioRouter };