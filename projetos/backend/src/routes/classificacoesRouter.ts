/*
router.get("/classificacoes", listarClassificacoesPost);
router.get("/classificacoes/:id", exatoClassificacoesPost);
router.post("/classificacoes", CreateClassificacaoPost); 
*/

import { Router } from "express";
import { ClassificacoesControllers } from "src/controllers/ClassificacoesControllers";

const classificacaoRouter = Router();
const classificacoesControllers = new ClassificacoesControllers();

classificacaoRouter.get(
    "/classificacoes",
    (req, res) => {
        classificacoesControllers.listarClassificacoesPost(req, res);
    }
  );
  classificacaoRouter.get(
    "/classificacoes/:id", 
    (req, res) => {
        classificacoesControllers.exatoClassificacoesPost(req, res);
      }
)

classificacaoRouter.post(
    "/classificacoes", 
    (req, res) => {
        classificacoesControllers.CreateClassificacaoPost(req, res);
      }
)

export { classificacaoRouter };