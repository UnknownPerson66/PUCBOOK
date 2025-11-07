import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Curtida from "../../models/curtidas";
import Usuario from "../../models/usuario";
import Post from "../../models/post";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Curtidas", () => {
  let usuarioId: string;
  let postId: string;
  let usuario2Id: string;
  const baseUrl = "/api/curtidas";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    // Criar usuário
    const usuario = await Usuario.create({
      nome: "Usuário Teste",
      email: "usuario@curtida.com",
      senha: "senha123",
    });
    usuarioId = usuario._id.toString();

    // Criar segundo usuário
    const usuario2 = await Usuario.create({
      nome: "Outro Usuário",
      email: "outro@curtida.com",
      senha: "senha123",
    });
    usuario2Id = usuario2._id.toString();

    // Criar post
    const post = await Post.create({
      autor_id: usuarioId,
      conteudo: "Post para curtidas"
    });
    postId = post._id.toString();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Curtida.deleteMany({});
  });

  it("POST / → cria uma nova curtida", async () => {
    const payload = {
      usuario_id: usuarioId,
      post_id: postId
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("usuario_id", usuarioId);
    expect(res.body).toHaveProperty("post_id", postId);
  });

  it("POST / → 409 ao tentar curtir o mesmo post duas vezes", async () => {
    // Primeira curtida
    await request(app)
      .post(baseUrl)
      .send({ usuario_id: usuarioId, post_id: postId });

    // Segunda tentativa
    const res = await request(app)
      .post(baseUrl)
      .send({ usuario_id: usuarioId, post_id: postId })
      .expect(409);

    expect(res.body).toHaveProperty("message");
    expect(res.body.message).toMatch(/já foi curtido/);
  });

  it("POST / → 400 se faltar campos obrigatórios", async () => {
    const payload = {
      // usuario_id faltando
      post_id: postId
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(400);

    expect(res.body).toHaveProperty("message", "Usuário e Post são obrigatórios.");
  });

  it("GET /:post_id → conta curtidas de um post", async () => {
    // Criar 2 curtidas
    await Curtida.create([
      { usuario_id: usuarioId, post_id: postId },
      { usuario_id: usuario2Id, post_id: postId }
    ]);

    const res = await request(app)
      .get(`${baseUrl}/${postId}`)
      .expect(200);

    expect(res.body).toHaveProperty("post_id", postId);
    expect(res.body).toHaveProperty("totalCurtidas", 2);
  });

  it("GET /:post_id → 0 curtidas para post sem curtidas", async () => {
    const res = await request(app)
      .get(`${baseUrl}/${postId}`)
      .expect(200);

    expect(res.body).toHaveProperty("totalCurtidas", 0);
  });

  it("GET /check → verifica se usuário curtiu um post (true)", async () => {
    // Criar curtida
    await Curtida.create({ usuario_id: usuarioId, post_id: postId });

    const res = await request(app)
      .get(`${baseUrl}/check?usuario_id=${usuarioId}&post_id=${postId}`)
      .expect(200);

    expect(res.body).toHaveProperty("curtido", true);
  });

  it("GET /check → verifica se usuário curtiu um post (false)", async () => {
    const res = await request(app)
      .get(`${baseUrl}/check?usuario_id=${usuarioId}&post_id=${postId}`)
      .expect(200);

    expect(res.body).toHaveProperty("curtido", false);
  });

  it("GET /check → 400 se faltar parâmetros", async () => {
    const res = await request(app)
      .get(`${baseUrl}/check?usuario_id=${usuarioId}`) // post_id faltando
      .expect(400);

    expect(res.body).toHaveProperty("message", "Parâmetros obrigatórios faltando");
  });

  it("GET /user/:usuario_id → lista curtidas de um usuário", async () => {
    // Criar 2 curtidas para o usuário
    await Curtida.create([
      { usuario_id: usuarioId, post_id: postId },
      { usuario_id: usuarioId, post_id: new mongoose.Types.ObjectId() }
    ]);

    // Criar curtida para outro usuário (não deve aparecer)
    await Curtida.create({ 
      usuario_id: usuario2Id, 
      post_id: postId 
    });

    const res = await request(app)
      .get(`${baseUrl}/user/${usuarioId}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    res.body.forEach((curtida: any) => {
      expect(curtida.usuario_id).toBe(usuarioId);
    });
  });

  it("DELETE / → remove uma curtida", async () => {
    // Criar curtida
    await Curtida.create({ usuario_id: usuarioId, post_id: postId });

    const payload = {
      usuario_id: usuarioId,
      post_id: postId
    };

    const res = await request(app)
      .delete(baseUrl)
      .send(payload)
      .expect(200);

    expect(res.body).toHaveProperty("message", "Curtida removida com sucesso.");

    // Verificar se foi removida
    const curtidaExistente = await Curtida.findOne(payload);
    expect(curtidaExistente).toBeNull();
  });

  it("DELETE / → 400 se faltar campos obrigatórios", async () => {
    const payload = {
      usuario_id: usuarioId
      // post_id faltando
    };

    const res = await request(app)
      .delete(baseUrl)
      .send(payload)
      .expect(400);

    expect(res.body).toHaveProperty("message", "Usuário e Post são obrigatórios.");
  });
});