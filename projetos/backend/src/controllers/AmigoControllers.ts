
import { Request, Response } from 'express';
import { AmigoRequestBody } from 'src/interfaces/AmigoRequestBody';
import Amigos from 'src/models/amigo';
import { AmigoService } from 'src/service/amigoService';

export class AmigoController {
    private amigoService = new AmigoService();

    public async createAmizade(req: Request<{}, {}, AmigoRequestBody>, res: Response): Promise<Response> {
        const { usuario1, usuario2 } = req.body;

        if (!usuario1 || !usuario2) {
            return res.status(400).json({ message: "Ambos os usuários são obrigatórios" });
        }

        try {
            const novaAmizade = await this.amigoService.createAmizade(usuario1, usuario2);
            return res.status(201).json(novaAmizade);
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }

    public async getAmigos(req: Request, res: Response): Promise<Response> {

        try {
            const amizades = await this.amigoService.buscarAmizade();
            return res.json(amizades);
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }

    public async buscarAmizade(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;

        console.log("usuario", req.params)
        try {
            const amigos = await this.amigoService.listarAmizade(id)

            if (!amigos) {
                return res.status(404).json({ message: "Amizade não encontrada 2" });
            }

            return res.json(amigos);
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }

    public async delete(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: "ID inválido" });
        }

        try {
            const amigos = await Amigos.deleteOne({ _id: id });

            if (!amigos) {
                return res.status(404).json({ message: "Amizade não encontrada 3" });
            }

            return res.status(200).json({ message: "Amizade encontrada com sucesso ", amigos });
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }

 public async update(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;

   

    try {
        // Procura e atualiza o status para true
        const amizadeAtualizada = await Amigos.findByIdAndUpdate(
            id,
            { status: true }
           
        );

     

        // Retorna a amizade atualizada
        return res.status(200).json({
            message: "Status atualizado com sucesso"
        });

    } catch (error: any) {
        return res.status(500).json({ message: error.message });
    }
}
    public async deleteAmizade(req, res) {
        const { usuario1, usuario2 } = req.params;

        if (!usuario1 || !usuario2) {
            return res.status(400).json({ message: "Ambos os usuários são obrigatórios 1" });
        }

        try {
            const amizadeRemovida = await this.amigoService.removerAmizade(usuario1, usuario2);
            return res.status(200).json(amizadeRemovida);
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
}

    public async verificarAmizade(req: Request, res: Response): Promise<Response> {
        const { usuario1, usuario2 } = req.params;

        if (!usuario1 || !usuario2) {
            return res.status(400).json({ message: "Ambos os usuários são obrigatórios 2" });
        }

        try {
            const amizade = await this.amigoService.verificarAmizade(usuario1, usuario2);

            if (!amizade) {
                return res.status(404).json({ message: "Amizade não encontrada 4" });
            }

            return res.json(amizade);
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }
    public async contarAmigos(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: "ID do usuário é obrigatório" });
    }

    try {
        const total = await this.amigoService.contarAmigos(id);
        return res.status(200).json({ totalAmigos: total });
    } catch (error: any) {
        return res.status(500).json({ message: error.message });
    }
}

}

    

    

