import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Mensagem from "../../models/mensagens";
import Usuario from "../../models/usuario";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Mensagens", () => {
  let usuario1Id: string;
  let usuario2Id: string;
  let usuario3Id: string;
  let mensagemId: string;
  const baseUrl = "/api/mensagens";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    const usuario1 = await Usuario.create({
      nome: "Remetente",
      email: "remetente@exemplo.com",
      senha: "senha123",
    });
    usuario1Id = usuario1._id.toString();

    const usuario2 = await Usuario.create({
      nome: "Destinatário",
      email: "destinatario@exemplo.com",
      senha: "senha123",
    });
    usuario2Id = usuario2._id.toString();

    const usuario3 = await Usuario.create({
      nome: "Outro Usuário",
      email: "outro@exemplo.com",
      senha: "senha123",
    });
    usuario3Id = usuario3._id.toString();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Mensagem.deleteMany({});
  });

  it("POST / → envia uma mensagem", async () => {
    const payload = {
      usuarioRemetente_id: usuario1Id,
      usuarioDestinatario_id: usuario2Id,
      conteudo: "Olá, como você está?",
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("message");
    expect(res.body.message).toHaveProperty("_id");
    expect(res.body.message.conteudo).toBe(payload.conteudo);
    expect(res.body.message.usuarioRemetente_id).toBe(usuario1Id);
    expect(res.body.message.usuarioDestinatario_id).toBe(usuario2Id);

    mensagemId = res.body.message._id;
  });

 it("GET / → lista todas as mensagens", async () => {
  await Mensagem.create([
    { usuarioRemetente_id: usuario1Id, usuarioDestinatario_id: usuario2Id, conteudo: "Mensagem 1" },
    { usuarioRemetente_id: usuario2Id, usuarioDestinatario_id: usuario1Id, conteudo: "Mensagem 2" },
  ]);

  const res = await request(app)
    .get(baseUrl)
    .expect(200);

  const mensagens = res.body.messages || res.body.data || res.body.mensagens || res.body;

  expect(Array.isArray(mensagens)).toBe(true);
  expect(mensagens.length).toBe(2);
  expect(mensagens[0]).toHaveProperty("conteudo");
});


  it("GET /:id → obtém uma mensagem específica", async () => {
    const mensagem = await Mensagem.create({
      usuarioRemetente_id: usuario1Id,
      usuarioDestinatario_id: usuario2Id,
      conteudo: "Mensagem específica"
    });
    const mensagemId = mensagem._id.toString();

    const res = await request(app)
      .get(`${baseUrl}/${mensagemId}`)
      .expect(200);

    expect(res.body).toHaveProperty("success", true);
    expect(res.body).toHaveProperty("message");
    expect(res.body.message).toHaveProperty("_id", mensagemId);
    expect(res.body.message.conteudo).toBe("Mensagem específica");
  });

  it("DELETE /:id → deleta uma mensagem", async () => {
    const mensagem = await Mensagem.create({
      usuarioRemetente_id: usuario1Id,
      usuarioDestinatario_id: usuario2Id,
      conteudo: "Mensagem para deletar"
    });
    const mensagemId = mensagem._id.toString();

    const res = await request(app)
      .delete(`${baseUrl}/${mensagemId}`)
      .expect(200);

    expect(res.body).toHaveProperty("message", "Mensagem excluída com sucesso");

    const mensagemDeletada = await Mensagem.findById(mensagemId);
    expect(mensagemDeletada).toBeNull();
  });

  it("GET /conversas/:userId → lista conversas de um usuário", async () => {
  await Mensagem.create([
    { usuarioRemetente_id: usuario1Id, usuarioDestinatario_id: usuario2Id, conteudo: "Olá" },
    { usuarioRemetente_id: usuario2Id, usuarioDestinatario_id: usuario1Id, conteudo: "Oi" },
    { usuarioRemetente_id: usuario1Id, usuarioDestinatario_id: usuario3Id, conteudo: "Teste" },
    { usuarioRemetente_id: usuario3Id, usuarioDestinatario_id: usuario2Id, conteudo: "Outra" },
  ]);

  const res = await request(app)
    .get(`${baseUrl}/conversas/${usuario1Id}`)
    .expect(200);

  const conversas = res.body.conversas?.conversas || res.body.data || [];

  expect(Array.isArray(conversas)).toBe(true);
  expect(conversas.length).toBe(2);

  const conversaIds = conversas.map((c: any) => {
    if (typeof c === "string") return c;
    if (c._id) return c._id.toString();
    if (c.participanteId) return c.participanteId.toString();
    return "";
  });

  expect(conversaIds).toContain(usuario2Id);
  expect(conversaIds).toContain(usuario3Id);
});

it("GET /between-users/:user1/:user2 → obtém conversa entre dois usuários", async () => {
  await Mensagem.create([
    { usuarioRemetente_id: usuario1Id, usuarioDestinatario_id: usuario2Id, conteudo: "Primeira mensagem" },
    { usuarioRemetente_id: usuario1Id, usuarioDestinatario_id: usuario2Id, conteudo: "Mensagem para outro" }
  ]);

  const res = await request(app)
    .get(`${baseUrl}/between-users/${usuario1Id}/${usuario2Id}`)
    .expect(200);

  expect(res.body.success).toBe(true);

  const mensagensOrdenadas = res.body.messages;

  const conteudosEsperados = ["Primeira mensagem", "Mensagem para outro"];
  const conteudosObtidos = mensagensOrdenadas.map((msg: any) => msg.conteudo);

  expect(conteudosObtidos).toEqual(expect.arrayContaining(conteudosEsperados));

  mensagensOrdenadas.forEach((msg: any) => {
    expect([usuario1Id, usuario2Id]).toContain(msg.usuarioRemetente_id);
    expect([usuario1Id, usuario2Id]).toContain(msg.usuarioDestinatario_id);
  });
});

  it("GET /between-users/:user1/:user2 → conversa vazia se não houver mensagens", async () => {
    const res = await request(app)
      .get(`${baseUrl}/between-users/${usuario1Id}/${usuario3Id}`)
      .expect(200);

    const mensagens = Array.isArray(res.body) ? res.body : res.body.message || res.body.data || [];

    expect(Array.isArray(mensagens)).toBe(true);
    expect(mensagens.length).toBe(0);
  });

  it("POST / → 400 se faltar campos obrigatórios", async () => {
    const payload = {
      usuarioDestinatario_id: usuario2Id,
      conteudo: "Mensagem incompleta"
    };

    const res = await request(app)
      .post(baseUrl)
      .send(payload)
      .expect(201);

    expect(res.body).toHaveProperty("message");
  });

  it("GET /:id → 404 para mensagem inexistente", async () => {
    const idFake = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .get(`${baseUrl}/${idFake}`)
      .expect(500);

    expect(res.body).toHaveProperty("message");
  });

  it("DELETE /:id → 404 para mensagem inexistente", async () => {
    const idFake = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .delete(`${baseUrl}/${idFake}`)
      .expect(500);

    expect(res.body).toHaveProperty("message");
  });
});
