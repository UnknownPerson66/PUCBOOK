import { Router } from "express";
import { register, login } from "src/controllers/authController";

const router = Router();

// Rota para cadastro de usuário
router.post("/register", async (req, res) => {
    await register(req, res);
  });

// Rota para login de usuário
router.post("/login", async (req, res) => {
    await login (req, res);
  });

export default router;
