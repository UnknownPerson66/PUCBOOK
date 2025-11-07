// src/__tests__/integration/usuario.integration.test.ts
import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Usuario from "../../models/usuario";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Usuários", () => {
  beforeAll(async () => {
    // Inicia o Mongo em memória (NODE_ENV já está como "test")
    await connectDatabase();

    // Limpa o banco antes de iniciar
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    // Fecha a conexão após todos os testes
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Garante que a coleção de usuários esteja vazia antes de cada teste
    await Usuario.deleteMany({});
  });

  it("POST /api/usuarios → deve criar um novo usuário", async () => {
    const payload = {
      nome: "Teste Usuário",
      email: "teste@exemplo.com",
      senha: "senha123",
    };

    const res = await request(app)
      .post("/api/usuarios")
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body.nome).toBe(payload.nome);
    expect(res.body.email).toBe(payload.email);
    expect(res.body.senha).not.toBe(payload.senha);

    const usuarioSalvo = await Usuario.findById(res.body._id).lean();
    expect(usuarioSalvo).not.toBeNull();
    expect(usuarioSalvo?.email).toBe(payload.email);
  });

  it("POST /api/usuarios → deve retornar 400 se o email já existir", async () => {
    const payload = {
      nome: "Usuário Existente",
      email: "existente@exemplo.com",
      senha: "senha123",
    };
    await Usuario.create({
      nome: payload.nome,
      email: payload.email,
      senha: "hashqualquer",
    });

    const res = await request(app)
      .post("/api/usuarios")
      .send(payload)
      .expect(400);

    expect(res.body).toHaveProperty("message", "Email já está em uso");
  });

  it("GET /api/usuarios → deve retornar lista de usuários", async () => {
    await Usuario.create([
      { nome: "User1", email: "user1@ex.com", senha: "1234" },
      { nome: "User2", email: "user2@ex.com", senha: "5678" },
    ]);

    const res = await request(app)
      .get("/api/usuarios")
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0]).toHaveProperty("email");
  });

  it("GET /api/usuarios/:id → deve retornar usuário pelo ID", async () => {
    const novo = await Usuario.create({
      nome: "Leitura",
      email: "leitura@ex.com",
      senha: "abcd",
    });

    const res = await request(app)
      .get(`/api/usuarios/${novo._id}`)
      .expect(200);

    expect(res.body).toHaveProperty("sucesso", true);
    expect(res.body.usuario).toHaveProperty("_id", novo._id.toString());
    expect(res.body.usuario).toHaveProperty("email", novo.email);
  });

  it("GET /api/usuarios/:id → deve retornar 404 se usuário não existir", async () => {
    const idFake = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .get(`/api/usuarios/${idFake}`)
      .expect(404);

    expect(res.body).toHaveProperty("mensagem", "Usuário não encontrado");
  });

  it("PUT /api/usuarios/:id → deve editar um usuário existente", async () => {
    const novo = await Usuario.create({
      nome: "Original",
      email: "orig@ex.com",
      senha: "senha",
    });

    const payload = {
      nome: "Atualizado",
      email: "atual@ex.com",
      senha: "novasenha",
      sobre: "Texto sobre",
    };

    const res = await request(app)
      .put(`/api/usuarios/${novo._id}`)
      .send(payload)
      .expect(200);

    expect(res.body).toHaveProperty(
      "message",
      "Usuário atualizado com sucesso"
    );
    expect(res.body.usuario).toHaveProperty("nome", payload.nome);
    expect(res.body.usuario).toHaveProperty("email", payload.email);
  });

  it("PUT /api/usuarios/:id → deve retornar 404 se usuário não existir", async () => {
    const idFake = new mongoose.Types.ObjectId().toHexString();
    const payload = {
      nome: "NaoExiste",
      email: "nao@ex.com",
      senha: "1234",
      sobre: "",
    };

    const res = await request(app)
      .put(`/api/usuarios/${idFake}`)
      .send(payload)
      .expect(404);

    expect(res.body).toHaveProperty("message", "Usuário não encontrado");
  });

  it("DELETE /api/usuarios/:id → deve deletar um usuário", async () => {
    const novo = await Usuario.create({
      nome: "ParaDeletar",
      email: "deletar@ex.com",
      senha: "senha",
    });

    const res = await request(app)
      .delete(`/api/usuarios/${novo._id}`)
      .expect(200);

    expect(res.body).toHaveProperty("message", "Usuário deletado com sucesso");

    const agora = await Usuario.findById(novo._id).lean();
    expect(agora).toBeNull();
  });

  it("DELETE /api/usuarios/:id → deve retornar 404 se usuário não existir", async () => {
    const idFake = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .delete(`/api/usuarios/${idFake}`)
      .expect(404);

    expect(res.body).toHaveProperty("message", "Usuário não encontrado");
  });
});
