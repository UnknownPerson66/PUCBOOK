import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Amigos from "../../models/amigo";
import Usuario from "../../models/usuario";
import connectDatabase from "../../database/db";

describe("Testes de Integração para Amigos", () => {
  let usuario1Id: string;
  let usuario2Id: string;
  let usuario3Id: string;
  let amizadeId: string;

  const baseUrl = "/api/amigos";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    const usuario1 = await Usuario.create({
      nome: "Usuário 1",
      email: "usuario1@exemplo.com",
      senha: "senha123",
    });
    usuario1Id = usuario1._id.toString();

    const usuario2 = await Usuario.create({
      nome: "Usuário 2",
      email: "usuario2@exemplo.com",
      senha: "senha123",
    });
    usuario2Id = usuario2._id.toString();

    const usuario3 = await Usuario.create({
      nome: "Usuário 3",
      email: "usuario3@exemplo.com",
      senha: "senha123",
    });
    usuario3Id = usuario3._id.toString();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Amigos.deleteMany({});
  });

  it("POST /amigos → cria uma solicitação de amizade", async () => {
    const res = await request(app)
      .post(`${baseUrl}/amigos`)
      .send({ usuario1: usuario1Id, usuario2: usuario2Id })
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body.status).toBe(false);
    expect(res.body.usuario1).toBe(usuario1Id);
    expect(res.body.usuario2).toBe(usuario2Id);

    amizadeId = res.body._id;
  });

  it("PUT /aceitarAmizade/:id → aceita a solicitação", async () => {
    const amizade = await Amigos.create({
      usuario1: new mongoose.Types.ObjectId(usuario1Id),
      usuario2: new mongoose.Types.ObjectId(usuario2Id),
      status: false,
    });
    amizadeId = amizade._id.toString();

    const res = await request(app)
      .put(`${baseUrl}/aceitarAmizade/${amizadeId}`)
      .expect(200);

    expect(res.body).toHaveProperty("message", "Status atualizado com sucesso");

    const amizadeAtualizada = await Amigos.findById(amizadeId);
    expect(amizadeAtualizada?.status).toBe(true);
  });

  it("GET /amigos → lista todas as amizades", async () => {
    await Amigos.create([
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario2Id), status: true },
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario3Id), status: false },
    ]);

    const res = await request(app).get(`${baseUrl}/amigos`).expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);

    res.body.forEach((amizade: any) => {
      expect(amizade).toHaveProperty("usuario1");
      expect(amizade).toHaveProperty("usuario2");
      expect(typeof amizade.status).toBe("boolean");
    });
  });

  it("GET /buscarAmigos/:id → lista amizades do usuário", async () => {
    await Amigos.create([
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario2Id), status: true },
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario3Id), status: true },
      { usuario1: new mongoose.Types.ObjectId(usuario2Id), usuario2: new mongoose.Types.ObjectId(usuario3Id), status: true },
    ]);

    const res = await request(app).get(`${baseUrl}/buscarAmigos/${usuario1Id}`).expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);

    res.body.forEach((amizade: any) => {
      expect(
        amizade.usuario1 === usuario1Id ||
        amizade.usuario1?._id?.toString() === usuario1Id ||
        amizade.usuario1?.toString() === usuario1Id ||
        amizade.usuario2 === usuario1Id ||
        amizade.usuario2?._id?.toString() === usuario1Id ||
        amizade.usuario2?.toString() === usuario1Id
      ).toBe(true);
    });
  });

  it("GET /verificarAmizade/:usuario1/:usuario2 → verifica amizade", async () => {
    await Amigos.create({
      usuario1: new mongoose.Types.ObjectId(usuario1Id),
      usuario2: new mongoose.Types.ObjectId(usuario2Id),
      status: true,
    });

    const res = await request(app)
      .get(`${baseUrl}/verificarAmizade/${usuario1Id}/${usuario2Id}`)
      .expect(200);

    expect(res.body).toHaveProperty("status", true);

    expect(
      res.body.usuario1 === usuario1Id ||
      res.body.usuario1?._id?.toString() === usuario1Id ||
      res.body.usuario1?.toString() === usuario1Id
    ).toBe(true);

    expect(
      res.body.usuario2 === usuario2Id ||
      res.body.usuario2?._id?.toString() === usuario2Id ||
      res.body.usuario2?.toString() === usuario2Id
    ).toBe(true);
  });

  it("GET /contarAmigos/:id → conta amigos aceitos", async () => {
    await Amigos.create([
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario2Id), status: true },
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(usuario3Id), status: true },
      { usuario1: new mongoose.Types.ObjectId(usuario1Id), usuario2: new mongoose.Types.ObjectId(), status: false },
    ]);

    const res = await request(app).get(`${baseUrl}/contarAmigos/${usuario1Id}`).expect(200);

    expect(res.body).toHaveProperty("totalAmigos", 2);
  });

  it("DELETE /amigos/:id → deleta amizade pelo id", async () => {
    const amizade = await Amigos.create({
      usuario1: new mongoose.Types.ObjectId(usuario1Id),
      usuario2: new mongoose.Types.ObjectId(usuario2Id),
      status: true,
    });
    amizadeId = amizade._id.toString();

    const res = await request(app).delete(`${baseUrl}/amigos/${amizadeId}`).expect(200);

    expect(res.body).toHaveProperty("message");
    expect(res.body).toHaveProperty("amigos");
    expect(res.body.amigos).toHaveProperty("deletedCount", 1);

    const amizadeRemovida = await Amigos.findById(amizadeId);
    expect(amizadeRemovida).toBeNull();
  });

  it("POST /amigos → 400 se IDs faltando", async () => {
    const res = await request(app).post(`${baseUrl}/amigos`).send({}).expect(400);
    expect(res.body).toHaveProperty("message");
  });

  it("PUT /aceitarAmizade/:id → 200 mesmo com id inexistente", async () => {
    const idFake = new mongoose.Types.ObjectId().toString();
    const res = await request(app).put(`${baseUrl}/aceitarAmizade/${idFake}`).expect(200);
    expect(res.body).toHaveProperty("message");
  });
});
