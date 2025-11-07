import mongoose, { Document, Schema } from "mongoose";
import Mensagem from "../models/mensagens";

describe("Modelo Mensagem", () => {
  beforeAll(async () => {
    await mongoose.connect(
      "mongodb+srv://Marcelly:4zWPfLkY80xAy6O9@pucbook1.cbyp9.mongodb.net/pucbook?retryWrites=true&w=majority"
    );
  });

  //Função para limpar o banco de dados das mensagens após testes
  //afterEach(async () => {
  //await Mensagem.deleteMany({});
  //});

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test("Deve criar uma mensagem válida com sucesso", async () => {
    const message = new Mensagem({
      usuarioRemetente_id: new mongoose.Types.ObjectId(),
      usuarioDestinatario_id: new mongoose.Types.ObjectId(),
      conteudo: "Olá, tudo bem?",
    });
    await expect(message.save()).resolves.toBeDefined();
  });

  test("Deve falhar ao criar mensagem sem conteúdo", async () => {
    const message = new Mensagem({
      usuarioRemetente_id: new mongoose.Types.ObjectId(),
      usuarioDestinatario_id: new mongoose.Types.ObjectId(),
      conteudo: "", // Campo obrigatório vazio
    });

    await expect(message.save()).rejects.toThrow(
      mongoose.Error.ValidationError
    );
  });

  test("Deve deletar uma mensagem existente", async () => { 
    const messageToDelete = new Mensagem({
      usuarioRemetente_id: new mongoose.Types.ObjectId(),
      usuarioDestinatario_id: new mongoose.Types.ObjectId(),
      conteudo: "Mensagem a ser deletada",
    });
    const messageSaved = await messageToDelete.save();
    const messageId = messageSaved._id;

    expect(messageId).toBeDefined();

    const resultDelete = await Mensagem.findByIdAndDelete(messageId);

    expect(resultDelete).toBeDefined();
    expect(resultDelete?._id).toEqual(messageId);

    const messageSearch = await Mensagem.findById(messageId);
    expect(messageSearch).toBeNull();
  });

  test("Deve listar mensagens entre dois usuários", async () => {
    const user1 = new mongoose.Types.ObjectId();
    const user2 = new mongoose.Types.ObjectId();

    const mensagens = [
      {
        usuarioRemetente_id: user1,
        usuarioDestinatario_id: user2,
        conteudo: "Mensagem 1 de U1 para U2",
      },
      {
        usuarioRemetente_id: user2,
        usuarioDestinatario_id: user1,
        conteudo: "Mensagem 2 de U2 para U1",
      },
      {
        usuarioRemetente_id: user1,
        usuarioDestinatario_id: user2,
        conteudo: "Mensagem 3 de U1 para U2",
      },
    ];

    await Mensagem.insertMany(mensagens);

    const messageFound = await Mensagem.find({
      $or: [
        { usuarioRemetente_id: user1, usuarioDestinatario_id: user2 },
        { usuarioRemetente_id: user2, usuarioDestinatario_id: user1 },
      ],
    });

    expect(messageFound).toBeDefined();
    expect(messageFound.length).toBe(3);

    const content = messageFound.map((m) => m.conteudo);
    expect(content).toEqual(
      expect.arrayContaining([
        "Mensagem 1 de U1 para U2",
        "Mensagem 2 de U2 para U1",
        "Mensagem 3 de U1 para U2",
      ])
    );
  });
});
