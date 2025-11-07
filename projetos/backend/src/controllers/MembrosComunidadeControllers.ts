import { Request, Response } from 'express';
import { MembroComunidadeRequestBody } from 'src/interfaces/MembroComunidadeRequestBody';
import { MembroComunidade } from 'src/models/membrosComunidade';
import { MembroComunidadeService } from 'src/service/membroComunidadeService';


export class MembroComunidadeControllers {
    private membroService: MembroComunidadeService;

    constructor() {
        this.membroService = new MembroComunidadeService();
    }

    public async createMembroComunidade(request: Request, response: Response): Promise<Response> {
    const { usuario_id, comunidade_id }: MembroComunidadeRequestBody = request.body;

        try {
            const membroExistente = await MembroComunidade.findOne({ 
                usuario_id, 
                comunidade_id 
            });

            if (membroExistente) {
                return response.status(400).json({ message: "Usuário já é membro desta comunidade" });
            }

            const newMembro = await MembroComunidade.create({ usuario_id, comunidade_id });
            return response.status(201).json(newMembro);
        } catch (error) {
            return response.status(500).json({ 
                message: "Erro ao adicionar membro", 
                error: (error as Error).message 
            });
        }
    }

public async deleteMembroComunidade(request: Request, response: Response): Promise<Response> {
        try {
            const { id } = request.params;
            await MembroComunidade.findByIdAndDelete(id);
            return response.status(200).json({ message: "Membro removido com sucesso" });
        } catch (error) {
            return response.status(500).json({ 
                message: "Erro ao remover membro", 
                error: (error as Error).message 
            });
        }
    }

public async  ListarMembrosComunidade(request: Request, response: Response): Promise<Response> {
    try {
        const membroComunidade = await MembroComunidade.find(); // Busca todos os membros da comunidade no banco
        return response.json(membroComunidade);
    } catch (error) {
        return response.status(500).json({ message: "Erro ao buscar membros da comunidade", error: (error as Error).message });
    }
}

public async  ListarMembroEspecificaComunidade(request: Request, response: Response): Promise<Response> {
    const id = request.params.id;
    try {
        const membroComunidade = await MembroComunidade.findOne({ _id: id });
        if (!membroComunidade) {
            return response.status(404).json({ message: "Membro não encontrado" });
        }
        return response.status(200).json({ response: "Membro encontrado com sucesso", membroComunidade });
    } catch (error) {
        return response.status(500).json({ message: "Erro ao buscar membro da comunidade", error: (error as Error).message });
    }
}

public async verificarMembro(req: Request, res: Response) {
    try {
        const { comunidadeId } = req.params;
        const usuarioId = req.headers['user-id'] as string;
        
        const membro = await MembroComunidade.findOne({
            comunidade_id: comunidadeId,
            usuario_id: usuarioId,
            status: true
        });
        
        res.status(200).json({ isMember: !!membro });
    } catch (error) {
        res.status(500).json({ error: "Erro ao verificar membro" });
    }
}

public async joinCommunity(req: Request, res: Response) {
    try {
        const { comunidadeId } = req.params;
        const { usuario_id } = req.body;
        
        const result = await new MembroComunidadeService().joinCommunity(usuario_id, comunidadeId);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: (error as Error).message });
    }
}

}
