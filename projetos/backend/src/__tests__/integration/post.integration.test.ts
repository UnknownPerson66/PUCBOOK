import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Post from "../../models/post";
import Usuario from "../../models/usuario";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Posts", () => {
  let userId: mongoose.Types.ObjectId;
  let usuario: any;

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    usuario = await Usuario.create({
      nome: "Autor do Post",
      email: "autor@exemplo.com",
      senha: "senha123",
    });

    userId = usuario._id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Post.deleteMany({});
  });

  it("POST /api/posts/post → deve criar um novo post", async () => {
    const res = await request(app)
      .post("/api/posts/post")
      .field("autor_id", userId.toString())
      .field("conteudo", "Conteúdo de teste")
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    
    // Mantendo a lógica original de verificação de autor populado
    const autorIdResposta = 
      typeof res.body.autor_id === "object" 
        ? res.body.autor_id._id.toString()
        : res.body.autor_id;

    expect(autorIdResposta).toBe(userId.toString());
    expect(res.body.conteudo).toBe("Conteúdo de teste");
  });

  it("GET /api/posts/post → deve retornar lista de posts", async () => {
    // Criando posts com autor populado corretamente
    await Post.create([
      { 
        autor_id: {
          _id: userId,
          nome: usuario.nome,
          fotoPerfil: usuario.fotoPerfil
        },
        conteudo: "Post 1"
      },
      { 
        autor_id: {
          _id: userId,
          nome: usuario.nome,
          fotoPerfil: usuario.fotoPerfil
        },
        conteudo: "Post 2"
      },
    ]);

    const res = await request(app)
      .get("/api/posts/post")
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    
    // Verificando estrutura dos posts de forma flexível
    res.body.forEach((post: any) => {
      // Verificando propriedades obrigatórias
      expect(post).toHaveProperty("_id");
      expect(post).toHaveProperty("autor", usuario.nome);
      expect(post).toHaveProperty("avatar", usuario.fotoPerfil || null);
      expect(post).toHaveProperty("conteudo");
      expect(post).toHaveProperty("createdAt");
      expect(post).toHaveProperty("autor_id", userId.toString());
      expect(post).toHaveProperty("comunidade_id", null);
      
      // Verificando propriedade midia - pode estar ausente ou ser nula
      if ("midia" in post) {
        expect(post.midia).toBeDefined();
      }
    });
  });

  it("DELETE /api/posts/post/:id → deve deletar um post", async () => {
    const post = await Post.create({
      autor_id: {
        _id: userId,
        nome: usuario.nome,
        fotoPerfil: usuario.fotoPerfil
      },
      conteudo: "Post para deletar"
    });

    const res = await request(app)
      .delete(`/api/posts/post/${post._id}`)
      .send({ usuario_id: userId.toString() })
      .expect(200);

    expect(res.body).toHaveProperty("message", "Post deletado");
    expect(await Post.findById(post._id)).toBeNull();
  });

  it("DELETE /api/posts/post/:id → deve retornar 404 se post não existir", async () => {
    const idFake = new mongoose.Types.ObjectId().toHexString();

    const res = await request(app)
      .delete(`/api/posts/post/${idFake}`)
      .send({ usuario_id: userId.toString() })
      .expect(404);

    expect(res.body).toHaveProperty("message", "Post não encontrado");
  });
});