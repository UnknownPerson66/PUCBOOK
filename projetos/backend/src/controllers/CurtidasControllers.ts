import mongoose from 'mongoose';
import { Request, Response } from 'express';
import CurtidaService from 'src/service/curtidaService';
 
export class CurtidasController {
    public async createCurtida(request: Request, response: Response): Promise<Response> {
    try {
        const { usuario_id, post_id } = request.body;
 
        if (!usuario_id || !post_id) {
            return response.status(400).json({ message: "Usuário e Post são obrigatórios." });
        }
 
        const newCurtida = await CurtidaService.createCurtida({ usuario_id, post_id });
        return response.status(201).json(newCurtida);
    } catch (error: unknown) {
 
        if (error instanceof Error) {
            if (error.message.includes("já foi curtido")) {
                return response.status(409).json({ message: error.message }); // Conflito
            }
            if (error.message.includes("IDs inválidos")) {
                return response.status(400).json({ message: error.message }); // Requisição inválida
            }
        }
        // Erro genérico
        return response.status(500).json({ message: "Erro interno ao processar a curtida." });
    }
}
 
    public async listarCurtidas(request: Request, response: Response): Promise<Response> {
        try {
            const curtidas = await CurtidaService.listarCurtidas();
            return response.json(curtidas);
        } catch (error: unknown) {
            return this.handleError(response, error);
        }
    }
 
   public async deleteCurtida(request: Request, response: Response): Promise<Response> {
    try {
        console.log("[DEBUG] Dados recebidos:", request.body);
        const { usuario_id, post_id } = request.body;
 
        if (!usuario_id || !post_id) {
            return response.status(400).json({ message: "Usuário e Post são obrigatórios." });
        }
 
        await CurtidaService.deleteCurtida({ usuario_id, post_id });
        return response.status(200).json({ message: 'Curtida removida com sucesso.' });
    } catch (error: unknown) {
        console.error("[ERROR] Erro ao deletar curtida:", error);
        return this.handleError(response, error);
    }
}
 
 public async countCurtidasByPost(request: Request, response: Response): Promise<Response> {
    try {
        const { post_id } = request.params;
 
        if (!post_id) {
            console.error('[BACKEND] Erro: ID do post não fornecido');
            return response.status(400).json({ message: "ID do Post é obrigatório." });
        }
 
        if (!mongoose.Types.ObjectId.isValid(post_id)) {
            console.error('[BACKEND] Erro: ID do post inválido');
            return response.status(400).json({ message: "ID do post inválido." });
        }
 
        const totalCurtidas = await CurtidaService.countCurtidasByPost(post_id);
 
        return response.json({ post_id, totalCurtidas });
    } catch (error: unknown) {
        console.error('[BACKEND] Erro completo:', error);
        return this.handleError(response, error);
    }
}
    public async listCurtidasByUser(request: Request, response: Response): Promise<Response> {
        try {
            const { usuario_id } = request.params;
 
            if (!usuario_id) {
                return response.status(400).json({ message: "ID do Usuário é obrigatório." });
            }
 
            const curtidas = await CurtidaService.listCurtidasByUser(usuario_id);
            return response.json(curtidas);
        } catch (error: unknown) {
            return this.handleError(response, error);
        }
    }
 
    public async checkUserLike(request: Request, response: Response): Promise<Response> {
    try {
        const { usuario_id, post_id } = request.query;
       
        if (!usuario_id || !post_id) {
            return response.status(400).json({ message: "Parâmetros obrigatórios faltando" });
        }
 
        const curtida = await CurtidaService.findCurtida(
            usuario_id.toString(),
            post_id.toString()
        );
       
        return response.json({ curtido: !!curtida });
    } catch (error: unknown) {
        return this.handleError(response, error);
    }
}
 
    // Método auxiliar para tratar erros
    private handleError(response: Response, error: unknown): Response {
        if (error instanceof Error) {
            return response.status(500).json({ message: error.message });
        }
        return response.status(500).json({ message: "Ocorreu um erro inesperado." });
    }
}
 
 
 