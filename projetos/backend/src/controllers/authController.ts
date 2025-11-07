import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import dotenv from "dotenv";
import Usuario from "src/models/usuario";

dotenv.config();


interface AuthRequest extends Request {
    user?: { id: string };
}

// Função para registrar um novo usuário
export const register = async (req: Request, res: Response): Promise<Response> => {
    try {
        const { nome, email, senha } = req.body;

        // Verifica se o usuário já existe
        const usuarioExistente = await Usuario.findOne({ email });
        if (usuarioExistente) {
            return res.status(400).json({ sucesso: false, mensagem: "E-mail já cadastrado!" });
        }

        // Criptografa a senha antes de salvar
        const salt = await bcrypt.genSalt(10);
        const senhaHash = await bcrypt.hash(senha, salt);

        // Cria o novo usuário
        const novoUsuario = new Usuario({ nome, email, senha: senhaHash });
        await novoUsuario.save();

        return res.status(201).send({ message: 'Usuário cadastrado com sucesso!' });
    } catch (error: unknown) {
        console.error("Erro ao registrar usuário:", error);
        return res.status(500).json({ sucesso: false, mensagem: "Erro no servidor!", erro: (error as Error).message });
    }
};

// Função para autenticar um usuário e gerar um token JWT
export const login = async (req: Request, res: Response): Promise<Response> => {
    try {
        const { email, senha } = req.body;

        // Verifica se o usuário existe
        const usuario = await Usuario.findOne({ email });
        if (!usuario) {
            return res.status(400).json({ sucesso: false, mensagem: "Usuário não encontrado!" });
        }

        // Compara a senha informada com a senha salva no banco
        const senhaValida = await bcrypt.compare(senha, usuario.senha);
        if (!senhaValida) {
            return res.status(400).json({ sucesso: false, mensagem: "Credenciais inválidas!" });
        }

        // Verifica se a chave secreta do JWT está configurada
        if (!process.env.JWT_SECRET) {
            console.error("Erro: JWT_SECRET não está configurado no .env!");
            return res.status(500).json({ sucesso: false, mensagem: "Erro interno no servidor!" });
        }

        // Gera o token JWT com a conversão correta do ID
        const token = jwt.sign({ id: usuario._id.toString() }, process.env.JWT_SECRET, {
            expiresIn: "2h",
        });

        return res.json({ 
            sucesso: true,
            token,
            usuario: { 
                _id: usuario._id.toString(),
                nome: usuario.nome, 
                email: usuario.email, 
                fotoPerfil: usuario.fotoPerfil,
                fotoCapa: usuario.fotoCapa, 
                isAdmin: usuario.isAdmin
            } 
        });
    } catch (error: unknown) {
        console.error("Erro ao fazer login:", error);
        return res.status(500).json({ sucesso: false, mensagem: "Erro no servidor!", erro: (error as Error).message });
    }
};

// Função para obter dados do usuário autenticado
export const perfilUsuario = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
        if (!req.user) {
            return res.status(401).json({ sucesso: false, mensagem: "Acesso negado!" });
        }

        const usuario = await Usuario.findById(req.user.id).select("-senha");
        if (!usuario) {
            return res.status(404).json({ sucesso: false, mensagem: "Usuário não encontrado!" });
        }

        return res.json({ sucesso: true, usuario });
    } catch (error: unknown) {
        console.error("Erro ao obter perfil do usuário:", error);
        return res.status(500).json({ sucesso: false, mensagem: "Erro no servidor!", erro: (error as Error).message });
    }
};
