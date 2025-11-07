import { Request, Response } from "express";
import mongoose from "mongoose";
import { PostService } from "src/service/postService";
import Usuario from "src/models/usuario";
import { Multer } from 'multer'
import Comunidade from "src/models/comunidade";


export class PostControllers {
  private postService = new PostService();

  public async obterPost(request: Request, response: Response): Promise<Response> {
  try {
    const { comunidade_id } = request.query;

    let filtro: any = {};

    // Se houver comunidade_id válido, filtra por ele
    if (comunidade_id && typeof comunidade_id === 'string' && mongoose.Types.ObjectId.isValid(comunidade_id)) {
      filtro.comunidade_id = new mongoose.Types.ObjectId(comunidade_id);
    } else {
      // Se não houver comunidade_id, busca posts gerais (onde comunidade_id não existe)
      filtro.comunidade_id = { $exists: false };
    }

      const posts = await this.postService.obterPostsPorComunidade(filtro);

      const resultado = posts.map((post) => {
        const autorPopulado =
          post.autor_id &&
          typeof post.autor_id === "object" &&
          "_id" in post.autor_id &&
          "nome" in post.autor_id;

        if (autorPopulado) {
          const autor = post.autor_id as {
            _id: any;
            nome: string;
            fotoPerfil?: string;
          };
          return {
            _id: post._id.toString(),
            autor: autor.nome,
            avatar: autor.fotoPerfil || null,
            conteudo: post.conteudo,
            midia: post.midia,
            createdAt: post.createdAt,
            autor_id: autor._id?.toString() ?? post.autor_id?.toString(),
            comunidade_id: post.comunidade_id?.toString() ?? null,
          };
        }

        return {
          _id: post._id.toString(),
          autor: (post as any).autor ?? "Desconhecido",
          avatar: (post as any).avatar ?? null,
          conteudo: post.conteudo,
          midia: post.midia,
          createdAt: post.createdAt,
          autor_id: (post as any).autor_id?.toString() ?? null,
          comunidade_id: post.comunidade_id?.toString() ?? null,
        };
      });

      return response.json(resultado);
    } catch (error) {
      console.error("Erro ao buscar posts:", error); // Log para capturar o erro completo
      return response.status(500).json({
        message: "Erro ao buscar posts",
        error: (error as Error).message,
      });
    }
  }

  /** Lista todos os posts de uma comunidade específica */
  public async listarPostsPorComunidade(
    request: Request,
    response: Response
  ): Promise<Response> {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).json({
        message: "ID de comunidade inválido",
      });
    }

    try {
      const posts = await this.postService.obterPostsPorComunidade(
        new mongoose.Types.ObjectId(id)
      );

      const resultado = posts.map((post) => {
        const autor = post.autor_id as {
          _id: mongoose.Types.ObjectId;
          nome: string;
          fotoPerfil?: string;
        };

        return {
          _id: post._id.toString(),
          autor: autor?.nome ?? "Desconhecido",
          avatar: autor?.fotoPerfil ?? null,
          conteudo: post.conteudo,
          midia: post.midia,
          createdAt: post.createdAt,
          autor_id: autor?._id?.toString() ?? post.autor_id?.toString(),
          comunidade_id: post.comunidade_id?.toString() ?? null,
        };
      });

      return response.json(resultado);
    } catch (error) {
      return response.status(500).json({
        message: "Erro ao buscar posts da comunidade",
        error: (error as Error).message,
      });
    }
  }

  /** Cria um post geral (comunidade_id opcional) */
 public async criarPost(
  req: Request,
  res: Response
): Promise<Response> {
  console.log("➡️ Entrou em criarPost com upload");

  const { autor_id, comunidade_id, conteudo } = req.body;

  // Validação do autor_id
  if (!autor_id || !mongoose.Types.ObjectId.isValid(autor_id)) {
    return res.status(400).json({ message: "autor_id deve ser ObjectId válido" });
  }
  const autorObjectId = new mongoose.Types.ObjectId(autor_id);

  // Validação do comunidade_id (opcional)
  let comunidadeObjectId: mongoose.Types.ObjectId | undefined;
  if (comunidade_id && mongoose.Types.ObjectId.isValid(comunidade_id)) {
    comunidadeObjectId = new mongoose.Types.ObjectId(comunidade_id);
  }

  // Caminho da mídia (se existir)
  const midiaPath = req.file ? `/uploads/${req.file.filename}` : undefined;

  // 🔥 Aqui garantimos que pelo menos UM dos dois seja enviado
  if (!conteudo && !midiaPath) {
    return res.status(400).json({
      message: "Você deve enviar ao menos texto ou uma imagem.",
    });
  }

  try {
    const usuario = await Usuario.findById(autorObjectId);
    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    const newPost = await this.postService.criarPost(
      autorObjectId,
      comunidadeObjectId,
      conteudo,
      midiaPath
    );

    return res.status(201).json(newPost);
  } catch (err) {
    console.error("Erro ao criar post:", err);
    return res.status(500).json({
      message: "Erro ao criar post",
      error: (err as Error).message,
    });
  }
}

  /** Cria um post vinculado a uma comunidade específica */
  public async criarPostNaComunidade(
    request: Request, 
    response: Response
  ): Promise<Response> {
    const { id } = request.params; 
    const { autor_id, conteudo } = request.body;

  
    const arquivo = request.file; 
    let midiaPath: string | undefined;

    if (arquivo) {
      midiaPath = `/uploads/${arquivo.filename}`; 
    }

    // valida comunidade_id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response
        .status(400)
        .json({ message: "ID de comunidade inválido" });
    }
    const comunidadeObjectId = new mongoose.Types.ObjectId(id);

    // valida autor_id
    if (
      !autor_id ||
      typeof autor_id !== "string" ||
      !mongoose.Types.ObjectId.isValid(autor_id)
    ) {
      return response
        .status(400)
        .json({ message: "autor_id deve ser ObjectId válido" });
    }
    const autorObjectId = new mongoose.Types.ObjectId(autor_id);

    try {
      const usuario = await Usuario.findById(autorObjectId);
      if (!usuario) {
        return response.status(404).json({ message: "Usuário não encontrado" });
      }

      // Criar o post, incluindo a mídia se fornecida
      const newPost = await this.postService.criarPost(
        autorObjectId,
        comunidadeObjectId,
        conteudo,
        midiaPath 
      );

      return response.status(201).json(newPost);
    } catch (err) {
      return response.status(500).json({
        message: "Erro ao criar post na comunidade",
        error: (err as Error).message,
      });
    }
  }

  /** Deleta post */
  public async deletePost(request: Request, response: Response): Promise<Response> {
  const postId = request.params.id;
  const { usuario_id } = request.body;
console.log("deletePost foi chamado", { postId, usuario_id });
  try {
  const post = await this.postService.obterPostPorId(postId);
if (!post) return response.status(404).json({ message: "Post não encontrado" });

const usuario = await Usuario.findById(usuario_id);
if (!usuario) return response.status(404).json({ message: "Usuário não encontrado" });

const isAutor = post.autor_id.toString() === usuario_id;
const isAdmin = usuario.isAdmin;

let isCommunityAuthor = false;
let comunidade = null;

if (post.comunidade_id) {
  comunidade = await Comunidade.findById(post.comunidade_id);
  if (comunidade && comunidade.autor_id.toString() === usuario_id) {
    isCommunityAuthor = true;
  }
}

console.log("🔍 Dados brutos para validação:");
console.log("comunidade.autor_id:", comunidade?.autor_id?.toString());
console.log("usuario_id:", usuario_id);
console.log("Permissões =>", {
  isAutor,
  isAdmin,
  isCommunityAuthor,
  usuario_id,
  postId
});

if (!isAutor && !isAdmin && !isCommunityAuthor) {
  return response.status(403).json({ message: "Acesso negado" });
}

await this.postService.deletarPost(postId);
return response.status(200).json({ message: "Post deletado" });

  } catch (error) {
    return response.status(500).json({
      message: "Erro ao deletar Post",
      error: (error as Error).message,
    });
  }
}

  /** Curtir post */
  public async likePost(
    request: Request,
    response: Response
  ): Promise<Response> {
    const postId = request.params.id;
    try {
      const post = await this.postService.likePost(postId);
      return response.status(200).json(post);
    } catch (error) {
      return response.status(500).json({
        message: "Erro ao curtir post",
        error: (error as Error).message,
      });
    }
  }

  /** Descurtir post */
  public async descurtirPost(
    request: Request,
    response: Response
  ): Promise<Response> {
    const postId = request.params.id;
    try {
      const post = await this.postService.unlikePost(postId);
      if (!post) {
        return response.status(404).json({ message: "Post não encontrado" });
      }
      return response.status(200).json(post);
    } catch (error) {
      return response.status(500).json({
        message: "Erro ao descurtir post",
        error: (error as Error).message,
      });
    }
  }
}
