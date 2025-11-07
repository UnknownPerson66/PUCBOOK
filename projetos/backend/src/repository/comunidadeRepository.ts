import mongoose from "mongoose";
import Comunidade from "src/models/comunidade";
    import  { IComunidade } from "src/models/comunidade"

export class ComunidadeRepository {
    async create(comunidadeData: IComunidade) {
        return await Comunidade.create(comunidadeData);
    }

    async findByName(nome: string) {
        return await Comunidade.findOne({ nome });
    }

    async findAll() {
        return await Comunidade.find();
    }

    async findById(id: string) {
        return await Comunidade.findById(id);
    }

    async delete(id: string) {
        return await Comunidade.findByIdAndDelete(id);
    }

    async findMembrosByComunidade(comunidadeId: string) {
    return await Comunidade.findById(comunidadeId)
        .select('membros')
        .populate({
            path: 'membros',
            select: 'nome email fotoPerfil'
        })
        .exec();
}

async postarMensagem(idComunidade: string, usuarioId: string, conteudo: string) {
        return await Comunidade.findByIdAndUpdate(
            idComunidade,
            {
                $push: {
                    mensagens: {
                        usuario_id: new mongoose.Types.ObjectId(usuarioId),
                        conteudo,
                        data: new Date()
                    }
                }
            },
            { new: true }
        );
    }
}
    
