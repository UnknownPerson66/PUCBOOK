import mongoose from "mongoose";
import { ComunidadeRequestBody } from "src/interfaces/ComunidadeRequestBody";
import { ComunidadeRepository } from "src/repository/comunidadeRepository";


export class ComunidadeService {
    private comunidadeRepository: ComunidadeRepository;
    
    constructor() {
        this.comunidadeRepository = new ComunidadeRepository();
    }

    public async criarComunidade(data: ComunidadeRequestBody) {
        try {
            const comunidadeData = {
                ...data,
                categoria: data.categoria,
                regras: data.regras,
                autor_id: new mongoose.Types.ObjectId(data.autor_id),
                membros: data.membros.map(m => new mongoose.Types.ObjectId(m))
            };
            
            const comunidade = await this.comunidadeRepository.create(comunidadeData as any);
            return { success: true, comunidade };
        } catch (error) {
            throw new Error(`Erro ao criar comunidade: ${(error as Error).message}`);
        }
    }

    public async listarComunidades() {
        try {
            const comunidades = await this.comunidadeRepository.findAll();
            return { success: true, comunidades };
        } catch (error) {
            throw new Error(`Erro ao buscar comunidades: ${(error as Error).message}`);
        }
    }

    public async buscarComunidadePorId(id: string) {
        try {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                throw new Error("ID inválido");
            }
            const comunidade = await this.comunidadeRepository.findById(id);
            if (!comunidade) throw new Error("Comunidade não encontrada");
            return { success: true, comunidade };
        } catch (error) {
            throw new Error(`Erro ao buscar comunidade: ${(error as Error).message}`);
        }
    }

    public async listarMembros(idComunidade: string) {
    try {
        const comunidade = await this.comunidadeRepository.findMembrosByComunidade(idComunidade);
        if (!comunidade) throw new Error("Comunidade não encontrada");
        return { success: true, membros: comunidade.membros };
    } catch (error) {
        throw new Error(`Erro ao buscar membros: ${(error as Error).message}`);
    }
}
}