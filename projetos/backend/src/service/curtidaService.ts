
import mongoose from "mongoose";
import { CurtidaRequestBody } from "src/interfaces/CurtidasRequestBody";
import Curtida, { ICurtida } from "src/models/curtidas";
 
class CurtidaService {
    // Criar uma nova curtida
    public async createCurtida(curtidaData: CurtidaRequestBody): Promise<ICurtida> {
    const { usuario_id, post_id } = curtidaData;
    console.log("[DEBUG] Tentando curtir post:", { usuario_id, post_id });
 
    // Verificar IDs
    if (!mongoose.Types.ObjectId.isValid(usuario_id)) {
        console.error("[ERRO] ID do usuário inválido:", usuario_id);
        throw new Error("ID do usuário inválido.");
    }
    if (!mongoose.Types.ObjectId.isValid(post_id)) {
        console.error("[ERRO] ID do post inválido:", post_id);
        throw new Error("ID do post inválido.");
    }
 
    // Verificar duplicidade
    const curtidaExistente = await Curtida.findOne({ usuario_id, post_id });
    if (curtidaExistente) {
        console.error("[ERRO] Curtida duplicada:", { usuario_id, post_id });
        throw new Error("Esse post já foi curtido.");
    }
 
    // Criar curtida
    try {
        const curtida = await Curtida.create({ usuario_id, post_id });
        console.log("[DEBUG] Curtida criada com sucesso:", curtida);
        return curtida;
    } catch (error) {
        console.error("[ERRO] Falha ao criar curtida no banco:", error);
        throw new Error("Erro interno ao criar curtida.");
    }
}
 
    // Deletar uma curtida
    public async deleteCurtida(curtidaData: CurtidaRequestBody): Promise<void> {
    const { usuario_id, post_id } = curtidaData;
 
    // Verificação de IDs válidos (mantida)
    if (!mongoose.Types.ObjectId.isValid(usuario_id) || !mongoose.Types.ObjectId.isValid(post_id)) {
        throw new Error("IDs inválidos.");
    }
 
    // Substituir por deleteOne: remove o documento se existir, sem erro se não existir
    await Curtida.deleteOne({ usuario_id, post_id }); // <--- Alteração crítica
}
 
    // Contar curtidas de um post específico
    public async countCurtidasByPost(post_id: string): Promise<number> {
        if (!mongoose.Types.ObjectId.isValid(post_id)) {
            throw new Error("ID do post inválido.");
        }
 
        return await Curtida.countDocuments({ post_id });
    }
 
    // Listar todas as curtidas de um usuário
    public async listCurtidasByUser(usuario_id: string): Promise<ICurtida[]> {
        if (!mongoose.Types.ObjectId.isValid(usuario_id)) {
            throw new Error("ID do usuário inválido.");
        }
 
        return await Curtida.find({ usuario_id }).lean();
    }
 
    // Listar todas as curtidas
    public async listarCurtidas(): Promise<ICurtida[]> {
        return await Curtida.find().lean();
      }
 
 
      public async findCurtida(usuario_id: string, post_id: string): Promise<ICurtida | null> {
        if (!mongoose.Types.ObjectId.isValid(usuario_id) || !mongoose.Types.ObjectId.isValid(post_id)) {
            return null;
        }
     
        return await Curtida.findOne({ usuario_id, post_id });
      }
    }
   
export default new CurtidaService();
 
 
 