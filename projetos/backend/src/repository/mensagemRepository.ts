import mongoose from "mongoose";
import Mensagem from "src/models/mensagens";


export class MessageRepository {
    // Criar nova mensagem
    public async createMessage(
        usuarioRemetente_id: string,
        usuarioDestinatario_id: string,
        conteudo: string
    ) {
        const message = new Mensagem({
            usuarioRemetente_id: new mongoose.Types.ObjectId(usuarioRemetente_id),
            usuarioDestinatario_id: new mongoose.Types.ObjectId(usuarioDestinatario_id),
            conteudo,
        });
        return message.save();
    }

    // Buscar mensagens entre dois usuários (ambas as direções)
    public async findMessagesBetweenUsers(
        user1Id: string,
        user2Id: string
      ) {
        return Mensagem.aggregate([
          { $match: {
              $or: [
                { usuarioRemetente_id: new mongoose.Types.ObjectId(user1Id) },
                { usuarioDestinatario_id: new mongoose.Types.ObjectId(user2Id) }
              ]
          }},
          { $sort: { createdAt: 1 } },
          { $project: {
              _id: 0,                       
              id: '$_id',                   
              usuarioRemetente_id: 1,
              usuarioDestinatario_id: 1,
              conteudo: 1,
              createdAt: 1
          }}
        ]);
      }

public async findConversasByUserId(userId: string) {
  console.log('Buscando conversas para usuário:', userId);
  
  return Mensagem.aggregate([
    {
      $match: {
        $or: [
          { usuarioRemetente_id: new mongoose.Types.ObjectId(userId) },
          { usuarioDestinatario_id: new mongoose.Types.ObjectId(userId) }
        ]
      }
    },
    {
      $project: {
        otherUser: {
          $cond: [
            { $eq: ["$usuarioRemetente_id", new mongoose.Types.ObjectId(userId)] },
            "$usuarioDestinatario_id",
            "$usuarioRemetente_id"
          ]
        },
        conteudo: 1,
        createdAt: 1
      }
    },
    {
      $group: {
        _id: "$otherUser",
        ultimaMensagem: { $last: "$conteudo" },
        ultimaData: { $last: "$createdAt" },
        totalMensagens: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: "usuarios",
        localField: "_id",
        foreignField: "_id",
        as: "usuario"
      }
    },
    { $unwind: "$usuario" },
    {
      $project: {
        participanteId: "$_id",
        participanteNome: "$usuario.nome",
        participanteFoto: "$usuario.fotoPerfil",
        ultimaMensagem: 1,
        ultimaData: 1,
        totalMensagens: 1
      }
    },
    { $sort: { ultimaData: -1 } }
  ]);
}

    // Deletar mensagem por ID
    public async deleteMessageById(id: string) {
        return Mensagem.findByIdAndDelete(id);
    }

    // Buscar mensagem por ID
    public async findMessageById(id: string) {
        return Mensagem.findById(id);
    }

    // Listar todas as mensagens (para debug/admin)
    public async findAllMessages() {
        return Mensagem.find();
    }
}