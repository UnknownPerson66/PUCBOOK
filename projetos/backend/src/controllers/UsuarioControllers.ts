import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Multer } from 'multer';
import path from 'node:path';
import Usuario from 'src/models/usuario';

export class UsuarioControllers {

    // Função para obter todos os usuários
    public async getUsuario(request: Request, response: Response): Promise<Response> {
        try {
            const usuarios = await Usuario.find();
            return response.json(usuarios);
        } catch (error) {
            return response.status(500).json({ message: "Erro ao buscar usuários", error: (error as Error).message });
        }
    }

    // Função para criar um novo usuário
    public async createUsuario(request: Request, response: Response): Promise<Response> {
        const { nome, email, senha }: { nome: string, email: string, senha: string } = request.body;

        try {
            // Verificar se o email já existe
            const usuarioExistente = await Usuario.findOne({ email });
            if (usuarioExistente) {
                return response.status(400).json({ message: "Email já está em uso" });
            }

            // Criptografar a senha
            const salt = await bcrypt.genSalt(10);
            const senhaHash = await bcrypt.hash(senha, salt);

            // Criar o novo usuário
            const newUsuario = await Usuario.create({
                nome,
                email,
                senha: senhaHash,
            });

            return response.status(201).json(newUsuario); // Retornar status 201 para criação bem-sucedida
        } catch (error) {
            return response.status(500).json({ message: "Erro ao adicionar usuário", error: (error as Error).message });
        }
    }

    // Função para deletar um usuário
    public async deleteUsuario(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;  // Pegando o ID do usuário na URL

        try {
            const usuarioDeletado = await Usuario.findByIdAndDelete(id); // Deletar o usuário

            if (!usuarioDeletado) {
                return response.status(404).json({ message: "Usuário não encontrado" });
            }

            return response.status(200).json({ message: "Usuário deletado com sucesso" });
        } catch (error) {
            return response.status(500).json({ message: "Erro ao deletar usuário", error: (error as Error).message });
        }
    }

    // Função para editar o usuário
    public async editUsuario(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;  // Pegando o ID do usuário na URL
        const { nome, email, senha, sobre }: { nome: string, email: string, senha: string, sobre: string } = request.body;
    
        console.log("Tentando editar usuário:", id); // Adicionando um log para depuração
    
        try {
            // Verifica se o usuário existe
            const usuario = await Usuario.findById(id);
    
            if (!usuario) {
                return response.status(404).json({ message: "Usuário não encontrado" });
            }
    
            // Atualizando nome e email
            usuario.nome = nome || usuario.nome;
            usuario.email = email || usuario.email;
            usuario.sobre = sobre || usuario.sobre;
    
            // Se a senha for fornecida, criptografa e atualiza
            if (senha) {
                const salt = await bcrypt.genSalt(10);
                usuario.senha = await bcrypt.hash(senha, salt);
            }
    
            // Salva o usuário atualizado
            await usuario.save();
    
            return response.status(200).json({ message: "Usuário atualizado com sucesso", usuario });
        } catch (error) {
            console.error("Erro ao editar usuário:", error); // Adicionando um log de erro
            return response.status(500).json({ message: "Erro ao editar usuário", error: (error as Error).message });
        }
    }

    public async getUsuarioById(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  try {
    const user = await Usuario.findById(id).select("nome email sobre fotoPerfil fotoCapa isAdmin");
    if (!user) {
      return res.status(404).json({ sucesso: false, mensagem: "Usuário não encontrado" });
    }
    return res.json({
      sucesso: true,
      usuario: {
        _id: user._id,
        nome: user.nome,
        email: user.email,
        sobre: user.sobre,
        fotoPerfil: user.fotoPerfil,
        fotoCapa: user.fotoCapa,
        isAdmin: user.isAdmin ?? false,
      },
    });
  } catch (err) {
    console.error("[BACKEND] erro em getUsuarioById:", err);
    return res.status(500).json({ sucesso: false, mensagem: "Erro no servidor" });
  }
}

 public async uploadFotoPerfil(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  const fotoPath = req.file?.filename;

  if (!fotoPath) {
    return res.status(400).json({ message: "Arquivo de imagem não enviado" });
  }

  try {
    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    // Salvar apenas o caminho relativo
    usuario.fotoPerfil = `/uploads/${fotoPath}`;
    await usuario.save();

    return res.status(200).json({
      message: "Foto de perfil atualizada",
      fotoPerfil: usuario.fotoPerfil // ex: /uploads/1747xxxx.png
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao atualizar foto de perfil",
      error: (error as Error).message
    });
  }
}

public async uploadFotoCapa(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  const fotoPath = req.file?.filename;

  if (!fotoPath) {
    return res.status(400).json({ message: "Arquivo de imagem não enviado" });
  }

  try {
    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    usuario.fotoCapa = `/uploads/${fotoPath}`;
    await usuario.save();

    return res.status(200).json({
      message: "Foto de capa atualizada",
      fotoCapa: usuario.fotoCapa
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao atualizar foto de capa",
      error: (error as Error).message
    });
  }
}

}
