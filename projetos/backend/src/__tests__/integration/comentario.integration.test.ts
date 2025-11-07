import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Comentario from "../../models/comentario";
import Usuario from "../../models/usuario";
import Post from "../../models/post";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Comentários", () => {
  let usuarioId: string;
  let postId: string;
  let comentarioId: string;
  let adminUserId: string;
  const baseUrl = "/api/comentarios";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    // Criar usuário regular
    const usuario = await Usuario.create({
      nome: "Autor do Comentário",
      email: "autor@comentario.com",
      senha: "senha123",
      fotoPerfil: "/foto-autor.jpg"
    });
    usuarioId = usuario._id.toString();

    // Criar usuário admin
    const adminUser = await Usuario.create({
      nome: "Admin",
      email: "admin@teste.com",
      senha: "senha123",
      isAdmin: true
    });
    adminUserId = adminUser._id.toString();

    // Criar post
    const post = await Post.create({
      autor_id: usuarioId,
      conteudo: "Post para comentários"
    });
    postId = post._id.toString();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Comentario.deleteMany({});
  });

  it("POST / → cria um novo comentário", async () => {
    const payload = {
      usuario_id: usuarioId,
      post_id: postId,
      texto: "Este é um comentário de teste"
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body.texto).toBe(payload.texto);
    expect(res.body.usuario_id).toBe(usuarioId);
    expect(res.body.post_id).toBe(postId);
    expect(res.body.autor).toBe("Autor do Comentário");
    expect(res.body.fotoPerfil).toBe("/foto-autor.jpg");
    
    comentarioId = res.body._id;
  });

  it("POST / → 400 se texto for muito curto", async () => {
    const payload = {
      usuario_id: usuarioId,
      post_id: postId,
      texto: "a" // Muito curto
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(400);

    expect(res.body).toHaveProperty("message", "O comentário deve ter pelo menos 3 caracteres.");
  });

  it("POST / → 400 se faltar campos obrigatórios", async () => {
    const payload = {
      usuario_id: usuarioId,
      // post_id faltando
      texto: "Comentário sem post"
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(400);

    expect(res.body).toHaveProperty("message", "Todos os campos são obrigatórios.");
  });

  it("GET / → lista todos os comentários", async () => {
    // Criar alguns comentários
    await Comentario.create([
      { usuario_id: usuarioId, post_id: postId, texto: "Comentário 1" },
      { usuario_id: usuarioId, post_id: postId, texto: "Comentário 2" }
    ]);

    const res = await request(app)
      .get(baseUrl)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0]).toHaveProperty("texto");
  });

  it("GET /?post_id=... → lista comentários de um post específico", async () => {
    // Criar comentários para diferentes posts
    await Comentario.create([
      { usuario_id: usuarioId, post_id: postId, texto: "Comentário no post 1" },
      { usuario_id: usuarioId, post_id: new mongoose.Types.ObjectId(), texto: "Comentário em outro post" }
    ]);

    const res = await request(app)
      .get(`${baseUrl}?post_id=${postId}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].texto).toBe("Comentário no post 1");
  });

  it("DELETE /:id → autor pode deletar seu próprio comentário", async () => {
    const comentario = await Comentario.create({
      usuario_id: usuarioId,
      post_id: postId,
      texto: "Comentário para deletar"
    });
    comentarioId = comentario._id.toString();

    const res = await request(app)
      .delete(`${baseUrl}/${comentarioId}`)
      .send({ usuario_id: usuarioId })
      .expect(200);

    expect(res.body).toHaveProperty("message", "Comentário deletado com sucesso.");
    
    const comentarioDeletado = await Comentario.findById(comentarioId);
    expect(comentarioDeletado).toBeNull();
  });

  it("DELETE /:id → admin pode deletar qualquer comentário", async () => {
    const comentario = await Comentario.create({
      usuario_id: usuarioId,
      post_id: postId,
      texto: "Comentário para admin deletar"
    });
    comentarioId = comentario._id.toString();

    const res = await request(app)
      .delete(`${baseUrl}/${comentarioId}`)
      .send({ usuario_id: adminUserId })
      .expect(200);

    expect(res.body).toHaveProperty("message", "Comentário deletado com sucesso.");
  });

  it("DELETE /:id → 403 se usuário não for autor nem admin", async () => {
    const comentario = await Comentario.create({
      usuario_id: usuarioId,
      post_id: postId,
      texto: "Comentário protegido"
    });
    comentarioId = comentario._id.toString();

    // Criar outro usuário que não é autor nem admin
    const outroUsuario = await Usuario.create({
      nome: "Outro Usuário",
      email: "outro@teste.com",
      senha: "senha123"
    });
    const outroUsuarioId = outroUsuario._id.toString();

    const res = await request(app)
      .delete(`${baseUrl}/${comentarioId}`)
      .send({ usuario_id: outroUsuarioId })
      .expect(403);

    expect(res.body).toHaveProperty("message", "Acesso negado");
  });

  it("DELETE /:id → 404 para comentário inexistente", async () => {
    const idFake = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .delete(`${baseUrl}/${idFake}`)
      .send({ usuario_id: usuarioId })
      .expect(404);

    expect(res.body).toHaveProperty("message", "Comentário não encontrado.");
  });
});