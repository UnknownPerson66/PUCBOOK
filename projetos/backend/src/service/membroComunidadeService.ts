import { IMembroComunidade } from "src/models/membrosComunidade";
import { MembroComunidadeRepository } from "src/repository/membroComunidadeRepository";


export class MembroComunidadeService {
    private repository = new MembroComunidadeRepository();

    async addMembro(membroData: IMembroComunidade) {
        const membroExistente = await this.repository.findByUserId(membroData.usuario_id.toString());
        if (membroExistente) {
            throw new Error("Membro já está na comunidade");
        }
        return await this.repository.create(membroData);
    }

    async listAll() {
        return await this.repository.findAll();
    }

    async getById(id: string) {
        return await this.repository.findById(id);
    }

    async removeMembro(id: string) {
        return await this.repository.delete(id);
    }

    async verifyMembership(usuarioId: string, comunidadeId: string) {
    return await this.repository.isMember(usuarioId, comunidadeId);
}

async joinCommunity(usuarioId: string, comunidadeId: string) {
    const existing = await this.repository.isMember(usuarioId, comunidadeId);
    
    // Se existir mas estiver inativo, reativar
    if (existing) {
        if (!existing.status) {
            return await this.repository.update(existing._id.toString(), { status: true });
        }
        throw new Error("Usuário já é membro");
    }
    
    return await this.repository.joinCommunity(usuarioId, comunidadeId);
}
}