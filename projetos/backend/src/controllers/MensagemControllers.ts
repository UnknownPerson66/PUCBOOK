import { Request, Response } from 'express';
import { MensagemService } from 'src/service/mensagemService';


export class MensagemControllers {
    private mensagemService: MensagemService;

    constructor() {
        this.mensagemService = new MensagemService();
    }

    public async createMensagem(request: Request, response: Response): Promise<Response> {
        try {
            const result = await this.mensagemService.sendMessage(request.body);
            return response.status(201).json(result);
        } catch (error) {
            return response.status(500).json({ 
                message: "Erro ao enviar mensagem",
                error: (error as Error).message 
            });
        }
    }

    public async deleteMensagem(request: Request, response: Response): Promise<Response> {
        const id = request.params.id;
        
        try {
            const result = await this.mensagemService.deleteMessage(id);
            return response.status(200).json(result);
        } catch (error) {
            return response.status(500).json({ 
                message: "Erro ao excluir mensagem",
                error: (error as Error).message 
            });
        }
    }

    public async ListarMensagens(request: Request, response: Response): Promise<Response> {
        try {
            const result = await this.mensagemService.getAllMessages();
            return response.status(200).json(result);
        } catch (error) {
            return response.status(500).json({ 
                message: "Erro ao buscar mensagens",
                error: (error as Error).message 
            });
        }
    }

    public async ListarEspecificaMensagem(request: Request, response: Response): Promise<Response> {
        const id = request.params.id;
        
        try {
            const result = await this.mensagemService.getMessageById(id);
            return response.status(200).json(result);
        } catch (error) {
            if ((error as Error).message === "Mensagem não encontrada") {
                return response.status(404).json({ 
                    message: (error as Error).message 
                });
            }
            return response.status(500).json({ 
                message: "Erro ao buscar mensagem",
                error: (error as Error).message 
            });
        }
    }

    public async getConversasUsuario(request: Request, response: Response): Promise<Response> {
        try {
            const conversas = await this.mensagemService.getConversasByUserId(request.params.userId);
            
            return response.status(200).json({
                success: true,
                conversas: conversas || [] 
            });
            
        } catch (error) {
            return response.status(500).json({ 
                success: false,
                message: "Erro ao buscar conversas(Controller)",
                error: (error as Error).message 
            });
        }
    }

    public async getConversa(request: Request, response: Response): Promise<Response> {
        const { user1, user2 } = request.params;
        
        try {
            const messages = await this.mensagemService.getConversation(
                user1.toString(),
                user2.toString()
            );
    
            return response.status(200).json(messages);
        } 
        catch (error) {
            return response.status(500).json({ 
                message: "Erro ao buscar conversa",
                error: (error as Error).message 
            });
        }
    }
}