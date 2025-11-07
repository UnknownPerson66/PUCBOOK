import { Router } from "express";
import { CurtidasController } from "src/controllers/CurtidasControllers";

 
const curtidasRouter = Router();
const curtidasController = new CurtidasController();
 
curtidasRouter.post("/", (req, res) => {
    curtidasController.createCurtida(req, res);
});
 
curtidasRouter.get("/", (req, res) => {
    curtidasController.listarCurtidas(req, res);
});
 
curtidasRouter.delete("/", (req, res) => {
    curtidasController.deleteCurtida(req, res);
});
 
curtidasRouter.get("/check", (req, res) => {
    curtidasController.checkUserLike(req, res);
});
 
curtidasRouter.get("/:post_id", (req, res) => {
    curtidasController.countCurtidasByPost(req, res);
});
 
curtidasRouter.get("/user/:usuario_id", (req, res) => {
    curtidasController.listCurtidasByUser(req, res);
});
 
export { curtidasRouter };
 
 