import mongoose, { Types } from "mongoose";
import Post, { IPost } from "src/models/post";


class PostRepository {
  /** Cria uma nova postagem (geral ou em comunidade) */
  public async criarPost(
    autorId: Types.ObjectId,
    comunidadeId: Types.ObjectId | undefined,
    conteudo: string,
    midia?: string
  ): Promise<IPost> {
    const newPost = await Post.create({
      autor_id: autorId,
      comunidade_id: comunidadeId || null, // Garantindo que o valor de comunidade_id seja null se não houver comunidade
      conteudo,
      midia,
    });
    return newPost;
  }

  /** Busca todas as postagens (feed geral) */
  public async obterPosts(): Promise<IPost[]> {
    const posts = await Post.find({ comunidade_id: null })
      .populate({
        path: "autor_id",
        select: "nome fotoPerfil",
      })
      .sort({ createdAt: -1 })
      .lean() // Caso não precise das funcionalidades do Mongoose, mantendo o lean
      .exec();
    return posts;
  }

  /** Busca todas as postagens de uma comunidade específica */
  public async obterPostsPorComunidade(comunidadeId: mongoose.Types.ObjectId) {
    return Post.find({ comunidade_id: comunidadeId })
      .populate("autor_id", "nome fotoPerfil")
      .sort({ createdAt: -1 });
  }

  /** Busca uma postagem por ID */
  public async obterPostPorId(postId: string): Promise<IPost | null> {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("ID inválido"); // Um erro mais claro seria: "Post não encontrado"
    }
    return await Post.findById(postId);
  }

  /** Atualiza o conteúdo de uma postagem */
  public async atualizarPost(
    postId: string,
    conteudo: string
  ): Promise<IPost | null> {
    const post = await Post.findByIdAndUpdate(
      postId,
      { conteudo },
      { new: true }
    );
    return post;
  }

  /** Remove uma postagem */
  public async deletarPost(postId: string): Promise<IPost | null> {
    const post = await Post.findByIdAndDelete(postId);
    return post;
  }

  /** Incrementa curtida */
  public async likePost(postId: string): Promise<IPost | null> {
    const post = await Post.findByIdAndUpdate(
      postId,
      { $inc: { curtidas: 1 } },
      { new: true }
    );
    return post;
  }

  /** Decrementa curtida */
  public async unlikePost(postId: string): Promise<IPost | null> {
    const post = await Post.findByIdAndUpdate(
      postId,
      { $inc: { curtidas: -1 } },
      { new: true }
    );
    return post;
  }

  /** Remove mídia de uma postagem */
  public async removerMidia(postId: string): Promise<IPost | null> {
    const post = await Post.findByIdAndUpdate(
      postId,
      { $unset: { midia: "" } },
      { new: true }
    );
    return post;
  }

  /** Adiciona mídia a uma postagem */
  public async adicionarMidia(
    postId: string,
    filePath: string
  ): Promise<IPost | null> {
    const post = await Post.findByIdAndUpdate(
      postId,
      { midia: filePath },
      { new: true }
    );
    return post;
  }
}

export default new PostRepository();
