import { Request, Response } from "express";
import { IComentario } from "src/models/comentario";
import Post from "src/models/post";
import Usuario from "src/models/usuario";
import { ComentarioService } from "src/service/comentarioService";
import  Comunidade  from "src/models/comunidade";
 
export class ComentarioController {
  // Criar um comentário
  public async createComentario(req: Request, res: Response): Promise<Response> {
    try {
      const { usuario_id, post_id, texto }: IComentario = req.body;
     
 
      if (!usuario_id || !post_id || !texto) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios." });
      }
 
      const usuario = await Usuario.findById(usuario_id);
      if (!usuario) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
 
      const newComentario = await ComentarioService.createComentario({
        usuario_id,
        post_id,
        texto,
        autor: usuario.nome,
        userImage: usuario.fotoPerfil
      });
 
      return res.status(201).json({
        _id: newComentario._id,
        usuario_id: newComentario.usuario_id,
        post_id: newComentario.post_id,
        texto: newComentario.texto,
        autor: newComentario.autor,
        fotoPerfil: newComentario.userImage,
        createdAt: newComentario.createdAt,
        updatedAt: newComentario.updatedAt
      });
    } catch (error) {
      return res.status(500).json({
        message: "Erro ao salvar o comentário.",
        error: (error as Error).message
      });
    }
  }
 
  // Obter comentários (todos ou por post_id)
public async getComentarios(req: Request, res: Response): Promise<Response> {
    try {
        const { post_id } = req.query;
 
        let comentarios;
 
        if (post_id) {
            // Buscar comentários do post específico
            comentarios = await ComentarioService.getComentariosByPostId(post_id.toString());
        } else {
            // Buscar todos os comentários
            comentarios = await ComentarioService.getComentarios();
        }
 
        // Sempre retorna 200, mesmo com array vazio
        return res.status(200).json(comentarios);
 
    } catch (error) {
        return res.status(500).json({
            message: "Erro ao buscar comentários.",
            error: (error as Error).message
        });
    }
}
 
  // Deletar um comentário
  public async deleteComentario(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  const { usuario_id } = req.body; // ID do usuário logado

  try {
    // Busca o comentário
    const comentario = await ComentarioService.getComentarioById(id);
    if (!comentario) {
      return res.status(404).json({ message: "Comentário não encontrado." });
    }

    // Busca o usuário
    const usuario = await Usuario.findById(usuario_id);
    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    // Verifica se é o autor do comentário
    const isAutor = comentario.usuario_id.toString() === usuario_id;
    const isAdmin = usuario.isAdmin;

    let isCommunityAuthor = false;

    // Busca o post relacionado ao comentário
    const post = await Post.findById(comentario.post_id);
    if (post?.comunidade_id) {
      // Verifica se o post pertence a uma comunidade
      const comunidade = await Comunidade.findById(post.comunidade_id);
      if (comunidade && comunidade.autor_id.toString() === usuario_id) {
        isCommunityAuthor = true;
      }
    }

    // Permitir deletar se for autor, admin ou autor da comunidade
    if (!isAutor && !isAdmin && !isCommunityAuthor) {
      return res.status(403).json({ message: "Acesso negado" });
    }

    await ComentarioService.deleteComentario(id);
    return res.status(200).json({ message: "Comentário deletado com sucesso." });

  } catch (error) {
    return res.status(500).json({
      message: "Erro ao deletar o comentário.",
      error: (error as Error).message
    });
  }
}
} 