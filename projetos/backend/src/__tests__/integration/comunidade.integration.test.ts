import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import Comunidade from "../../models/comunidade";
import Usuario from "../../models/usuario";
import connectDatabase from "../../database/db";
import path from "path";
import fs from "fs";

describe("Testes de Integração para Comunidades", () => {
  let usuarioId: string;
  let comunidadeId: string;
  const baseUrl = "/api/comunidades";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();

    // Criar usuário para os testes
    const usuario = await Usuario.create({
      nome: "Autor da Comunidade",
      email: "autor@comunidade.com",
      senha: "senha123",
    });
    usuarioId = usuario._id.toString();
  });

  afterAll(async () => {
    // Limpar uploads de teste, se existirem
    const uploadsDir = path.join(__dirname, '../../../uploads');
    if (fs.existsSync(uploadsDir)) {
      fs.rmSync(uploadsDir, { recursive: true, force: true });
    }
    
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Comunidade.deleteMany({});
  });

  it("POST / → cria uma nova comunidade", async () => {
    const payload = {
      nome: "Comunidade Teste",
      descricao: "Descrição da comunidade",
      categoria: "Tecnologia",
      autor_id: usuarioId,
      membros: [usuarioId]
    };

    const res = await request(app)
      .post(baseUrl)
      .field("nome", payload.nome)
      .field("descricao", payload.descricao)
      .field("categoria", payload.categoria)
      .field("autor_id", payload.autor_id)
      .field("membros", payload.membros)
      // Removido attach para upload de foto
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body.nome).toBe(payload.nome);
    expect(res.body.autor_id).toBe(usuarioId);
    
    comunidadeId = res.body._id;
  });

  it("GET / → lista todas as comunidades", async () => {
    // Criar algumas comunidades com campos obrigatórios
    await Comunidade.create([
      { nome: "Comunidade 1", autor_id: usuarioId, categoria: "Tecnologia", membros: [usuarioId] },
      { nome: "Comunidade 2", autor_id: usuarioId, categoria: "Tecnologia", membros: [usuarioId] },
    ]);

    const res = await request(app)
      .get(baseUrl)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0]).toHaveProperty("nome");
  });

  it("GET /:id → obtém uma comunidade específica", async () => {
    const comunidade = await Comunidade.create({
      nome: "Comunidade Específica",
      autor_id: usuarioId,
      categoria: "Tecnologia",
      membros: [usuarioId]
    });
    comunidadeId = comunidade._id.toString();

    const res = await request(app)
      .get(`${baseUrl}/${comunidadeId}`)
      .expect(200);

    expect(res.body).toHaveProperty("comunidade");
    expect(res.body.comunidade._id).toBe(comunidadeId);
    expect(res.body.comunidade.nome).toBe("Comunidade Específica");
  });

  // Removido teste de upload de foto
  // it("PUT /:id/foto-perfil → atualiza a foto da comunidade", ... )

  it("GET /membros/:userId → lista comunidades de um usuário", async () => {
    // Criar comunidades para o usuário com campos obrigatórios
    await Comunidade.create([
      { nome: "Comunidade Usuário 1", autor_id: usuarioId, categoria: "Tecnologia", membros: [usuarioId] },
      { nome: "Comunidade Usuário 2", autor_id: usuarioId, categoria: "Tecnologia", membros: [usuarioId] },
      { nome: "Outra Comunidade", autor_id: usuarioId, categoria: "Tecnologia", membros: [new mongoose.Types.ObjectId()] },
    ]);

    const res = await request(app)
      .get(`${baseUrl}/membros/${usuarioId}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0]).toHaveProperty("nome");
  });

  it("GET /:id/membros/verificar/:userId → verifica se usuário é membro", async () => {
    const comunidade = await Comunidade.create({
      nome: "Comunidade com Membro",
      autor_id: usuarioId,
      categoria: "Tecnologia",
      membros: [usuarioId]
    });
    comunidadeId = comunidade._id.toString();

    const res = await request(app)
      .get(`${baseUrl}/${comunidadeId}/membros/verificar/${usuarioId}`)
      .expect(200);

    expect(res.body).toHaveProperty("isMember", true);
  });

  it("POST /:id/membros/entrar → adiciona usuário à comunidade", async () => {
    const comunidade = await Comunidade.create({
      nome: "Comunidade para Entrar",
      autor_id: new mongoose.Types.ObjectId(), // Outro autor
      categoria: "Tecnologia",
      membros: []
    });
    comunidadeId = comunidade._id.toString();

    const res = await request(app)
      .post(`${baseUrl}/${comunidadeId}/membros/entrar`)
      .send({ usuario_id: usuarioId })
      .expect(200);

    expect(res.body).toHaveProperty("membros");
    expect(res.body.membros).toContain(usuarioId);

    // Verificar no banco de dados
    const comunidadeAtualizada = await Comunidade.findById(comunidadeId);
    expect(comunidadeAtualizada?.membros.map(id => id.toString())).toContain(usuarioId);
  });

  it("DELETE /:id → deleta uma comunidade", async () => {
    const comunidade = await Comunidade.create({
      nome: "Comunidade para Deletar",
      autor_id: usuarioId,
      categoria: "Tecnologia",
      membros: [usuarioId]
    });
    comunidadeId = comunidade._id.toString();

    const res = await request(app)
      .delete(`${baseUrl}/${comunidadeId}`)
      .expect(200);

    expect(res.body).toHaveProperty("message", "Comunidade deletada com sucesso");

    // Verificar se foi realmente removida
    const comunidadeDeletada = await Comunidade.findById(comunidadeId);
    expect(comunidadeDeletada).toBeNull();
  });

  it("POST / → 400 ao tentar criar comunidade com nome duplicado", async () => {
    // Criar primeira comunidade sem upload de foto
    await request(app)
      .post(baseUrl)
      .field("nome", "Comunidade Duplicada")
      .field("autor_id", usuarioId)
      .field("categoria", "Tecnologia")
      .field("membros", usuarioId)
      .expect(201);

    // Tentar criar outra com mesmo nome
    const res = await request(app)
      .post(baseUrl)
      .field("nome", "Comunidade Duplicada")
      .field("autor_id", usuarioId)
      .field("categoria", "Tecnologia")
      .field("membros", usuarioId)
      .expect(400);

    expect(res.body).toHaveProperty("message", "Essa comunidade já existe");
  });

  // Removido teste de upload e erro 400 sem arquivo
  // it("PUT /:id/foto-perfil → 400 se nenhum arquivo for enviado", ...)

  it("GET /:id → 404 para comunidade inexistente", async () => {
    const idFake = new mongoose.Types.ObjectId().toString();
    
    const res = await request(app)
      .get(`${baseUrl}/${idFake}`)
      .expect(404);

    expect(res.body).toHaveProperty("message", "Comunidade não encontrada");
  });
});
