import { MensagemRequestBody } from "src/interfaces/mensagemRequestBody";
import { MessageRepository } from "src/repository/mensagemRepository";


export class MensagemService {
    private messageRepository: MessageRepository;

    constructor() {
        this.messageRepository = new MessageRepository();
    }

    // Enviar mensagem
    public async sendMessage(messageData: MensagemRequestBody) {
        try {
            const newMessage = await this.messageRepository.createMessage(
                messageData.usuarioRemetente_id,
                messageData.usuarioDestinatario_id,
                messageData.conteudo
            );
            return { success: true, message: newMessage };
        } catch (error) {
            throw new Error('Erro ao enviar mensagem: ${(error as Error).message}');
        }
    }

    // Obter histórico de conversa entre dois usuários
    public async getConversation(
        user1Id: string,
        user2Id: string
    ) {
        try {
            const messages = await this.messageRepository.findMessagesBetweenUsers(user1Id, user2Id);
            return { success: true, messages };
        } catch (error) {
            throw new Error('Erro ao buscar conversa: ${(error as Error).message}');
        }
    }

    // Dentro da classe MensagemService
public async getAllMessages() {
    try {
        const messages = await this.messageRepository.findAllMessages();
        return { 
            success: true, 
            count: messages.length,
            messages 
        };
    } catch (error) {
        throw new Error('Erro ao buscar todas as mensagens: ${(error as Error).message}');
    }
}

public async getConversasByUserId(userId: string) {
    try {
        const conversas = await this.messageRepository.findConversasByUserId(userId);
        return { success: true, conversas };
    } catch (error) {
        throw new Error(`Erro ao buscar conversas(service): ${(error as Error).message}`);
    }
}

    // Deletar mensagem
    public async deleteMessage(messageId: string) {
        try {
            const result = await this.messageRepository.deleteMessageById(messageId);
            if (!result) throw new Error("Mensagem não encontrada");
            return { success: true, message: "Mensagem excluída com sucesso" };
        } catch (error) {
            throw new Error('Erro ao excluir mensagem: ${(error as Error).message}');
        }
    }

    // Buscar mensagem específica
    public async getMessageById(messageId: string) {
        try {
            const message = await this.messageRepository.findMessageById(messageId);
            if (!message) throw new Error("Mensagem não encontrada");
            return { success: true, message };
        } catch (error) {
            throw new Error('Erro ao buscar mensagem: ${(error as Error).message}');
        }
    }
}