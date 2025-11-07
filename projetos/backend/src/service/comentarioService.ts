// comentarioService.ts

import { ComentarioInput, IComentario } from "src/models/comentario";
import Usuario from "src/models/usuario";
import { ComentarioRepository } from "src/repository/comentarioRepository";

 
export class ComentarioService {
  public static async createComentario(data: ComentarioInput): Promise<IComentario> {
    return await ComentarioRepository.create(data);
  }
 
  public static async getComentarios(): Promise<IComentario[]> {
    return await ComentarioRepository.findAll();
  }
 
  public static async getComentariosByPostId(post_id: string): Promise<any[]> {
    // 1) busca os comentários crus
    const comentarios = await ComentarioRepository.findByPostId(post_id);
 
    // 2) para cada comentário, busca o usuário e injeta o fotoPerfil
    const resultado = await Promise.all(
      comentarios.map(async (c) => {
        const user = await Usuario.findById(c.usuario_id);
        return {
          _id:       c._id.toString(),
          usuario_id:c.usuario_id.toString(),
          post_id:   c.post_id.toString(),
          texto:     c.texto,
          autor:     c.autor,
          fotoPerfil: user?.fotoPerfil ?? null,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt
        };
      })
    );
 
    return resultado;
  }
 
  public static async deleteComentario(id: string): Promise<boolean> {
    const deleted = await ComentarioRepository.deleteById(id);
    if (!deleted) {
      throw new Error("Comentário não encontrado.");
    }
    return true;
  }

  public static async getComentarioById(id: string): Promise<IComentario | null> {
    return await ComentarioRepository.findById(id);
}
}


 
 