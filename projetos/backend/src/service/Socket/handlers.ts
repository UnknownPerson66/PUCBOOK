import { Server, Socket } from "socket.io";
import Mensagem from "../../models/mensagens";
import Usuario from "../../models/usuario";
import { HistoricoRequest, EnviarPayload, MensagemInterfacePop } from "./types";

export default function registerSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log(`🔌 Cliente conectado: ${socket.id}`);

    // Entrar na sala do próprio usuário
    socket.on("entrar", async (usuarioId: string) => {
      socket.join(usuarioId);
      console.log(`🚪 ${usuarioId} entrou na sala`);
    });

    // Histórico de mensagens
    socket.on("solicitar_historico", async (data: HistoricoRequest) => {
      try {
        const { usuarioId, destinatarioId } = data;
        const historico = await Mensagem.find({
          $or: [
            {
              usuarioRemetente_id: usuarioId,
              usuarioDestinatario_id: destinatarioId,
            },
            {
              usuarioRemetente_id: destinatarioId,
              usuarioDestinatario_id: usuarioId,
            },
          ],
        })
          .sort({ createdAt: 1 })
          .populate([
            { path: "usuarioRemetente_id", select: "nome" },
            { path: "usuarioDestinatario_id", select: "nome" },
          ]);

        const formatado = historico.map((msg) => {
          const remetentePop =
            msg.usuarioRemetente_id as unknown as MensagemInterfacePop;
          const destinatarioPop =
            msg.usuarioDestinatario_id as unknown as MensagemInterfacePop;
          return {
            id: msg._id.toString(),
            remetenteId: remetentePop._id.toString(),
            remetenteNome: remetentePop.nome,
            destinatarioId: destinatarioPop._id.toString(),
            texto: msg.conteudo,
            data: msg.createdAt,
          };
        });

        socket.emit("historico_mensagens", formatado);
      } catch (err) {
        console.error("Erro ao carregar histórico:", err);
        socket.emit("erro", "Falha ao carregar histórico.");
      }
    });

    // Enviar nova mensagem
    socket.on("enviar", async (payload: EnviarPayload) => {
      try {
        const { remetenteId, destinatarioId, texto } = payload;
        const newMessage = new Mensagem({
          usuarioRemetente_id: remetenteId,
          usuarioDestinatario_id: destinatarioId,
          conteudo: texto,
        });
        await newMessage.save();

        const remetente = await Usuario.findById(remetenteId, "nome");
        const destinatario = await Usuario.findById(destinatarioId, "nome");

        const mensagemCompleta = {
          id: newMessage._id.toString(),
          remetenteId,
          remetenteNome: remetente?.nome || "Desconhecido",
          conteudo: texto,
          data: newMessage.createdAt,
        };

        // Envia para o destinatário e para o próprio remetente
        io.to(destinatarioId).emit("nova_mensagem", {
          ...mensagemCompleta,
          destinatarioId,
          ehRemetente: false,
        });
        io.to(remetenteId).emit("nova_mensagem", {
          ...mensagemCompleta,
          destinatarioId,
          ehRemetente: true,
        });
      } catch (err) {
        console.error("Erro ao enviar mensagem:", err);
        socket.emit("erro", "Falha ao enviar mensagem.");
      }
    });
  });
}
