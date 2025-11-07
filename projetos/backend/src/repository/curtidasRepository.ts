import Curtida, { ICurtida } from 'src/models/curtidas';
import { CurtidaRequestBody } from 'src/interfaces/CurtidasRequestBody';

export class CurtidaRepository {
    // Criar uma nova curtida
    public async createCurtida(curtidaData: CurtidaRequestBody): Promise<ICurtida> {
        try {
            return await Curtida.create(curtidaData);
        } catch (error) {
            console.error("Erro ao criar curtida:", error);
            throw new Error("Erro ao criar curtida.");
        }
    }

    // Buscar curtida específica
    public async findCurtida(usuario_id: string, post_id: string): Promise<ICurtida | null> {
        try {
            return await Curtida.findOne({ usuario_id, post_id }).lean();
        } catch (error) {
            console.error("Erro ao buscar curtida:", error);
            throw new Error("Erro ao buscar curtida.");
        }
    }

    // Deletar uma curtida
    public async deleteCurtida(usuario_id: string, post_id: string): Promise<ICurtida | null> {
        try {
            return await Curtida.findOneAndDelete({ usuario_id, post_id }).lean();
        } catch (error) {
            console.error("Erro ao deletar curtida:", error);
            throw new Error("Erro ao deletar curtida.");
        }
    }

    // Contar curtidas de um post específico
    public async countCurtidasByPost(post_id: string): Promise<number> {
        try {
            return await Curtida.countDocuments({ post_id });
        } catch (error) {
            console.error("Erro ao contar curtidas:", error);
            throw new Error("Erro ao contar curtidas.");
        }
    }

    // Listar todas as curtidas de um usuário
    public async listCurtidasByUser(usuario_id: string): Promise<ICurtida[]> {
        try {
            return await Curtida.find({ usuario_id }).lean();
        } catch (error) {
            console.error("Erro ao listar curtidas do usuário:", error);
            throw new Error("Erro ao listar curtidas do usuário.");
        }
    }

    // Listar todas as curtidas
    public async listarCurtidas(): Promise<ICurtida[]> {
        try {
            return await Curtida.find().lean();
        } catch (error) {
            console.error("Erro ao listar curtidas:", error);
            throw new Error("Erro ao listar curtidas.");
        }
    }
}

