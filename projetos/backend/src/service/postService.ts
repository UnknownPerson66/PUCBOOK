
import mongoose, { Types } from "mongoose";
import Post from "src/models/post";
import postRepository from "src/repository/postRepository";

export class PostService {
  // Criar uma nova postagem (geral ou em comunidade)
  async criarPost(
  autor_id: mongoose.Types.ObjectId,
  comunidade_id?: mongoose.Types.ObjectId, // Opcional
  conteudo?: string,
  midia?: string
) {
  const postData: any = {
    autor_id,
    conteudo,
    midia
  };

  // Adiciona comunidade_id apenas se existir
  if (comunidade_id) {
    postData.comunidade_id = comunidade_id;
  }

  const post = new Post(postData);
  await post.save();
  return post.populate("autor_id", "nome fotoPerfil");
}

  // Buscar todas as postagens
  async obterPosts() {
  return await Post.find({ comunidade_id: null })
    .populate("autor_id", "nome fotoPerfil")
    .sort({ createdAt: -1 });
}


  async obterPostsPorComunidade(filtro: any) {
  return Post.find(filtro)
    .populate("autor_id", "nome fotoPerfil")
    .populate("comunidade_id", "nome")
    .sort({ createdAt: -1 });
}

  // Buscar uma postagem por ID
  public async obterPostPorId(postId: string) {
    return await postRepository.obterPostPorId(postId);
  }

  // Atualizar uma postagem
  public async atualizarPost(postId: string, conteudo: string) {
    return await postRepository.atualizarPost(postId, conteudo);
  }

  // Deletar uma postagem
  public async deletarPost(postId: string) {
    return await postRepository.deletarPost(postId);
  }

  // Dar like em uma postagem
  public async likePost(postId: string) {
    return await postRepository.likePost(postId);
  }

  // Dar unlike em uma postagem
  public async unlikePost(postId: string) {
    return await postRepository.unlikePost(postId);
  }

  // Método para descurtir um post
  public async descurtirPost(postId: string) {
    try {
      const post = await this.unlikePost(postId);
      return post;
    } catch (error) {
      throw new Error("Erro ao descurtir o post");
    }
  }
}

export default new PostService();