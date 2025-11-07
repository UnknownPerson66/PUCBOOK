import mongoose from "mongoose";
import { IMembroComunidade, MembroComunidade, IMembroComunidadeCreate } from "src/models/membrosComunidade";


export class MembroComunidadeRepository {
    async create(membroData: IMembroComunidade) {
        return await MembroComunidade.create(membroData);
    }

    async findByUserId(usuario_id: string) {
        return await MembroComunidade.findOne({ usuario_id });
    }

    async findAll() {
        return await MembroComunidade.find();
    }

    async findById(id: string) {
        return await MembroComunidade.findById(id);
    }

    async delete(id: string) {
        return await MembroComunidade.findByIdAndDelete(id);
    }


async isMember(usuario_id: string, comunidade_id: string) {
        return await MembroComunidade.findOne({ 
            usuario_id: new mongoose.Types.ObjectId(usuario_id),
            comunidade_id: new mongoose.Types.ObjectId(comunidade_id),
            status: true 
        });
    }

async joinCommunity(usuario_id: string, comunidade_id: string) {
        const data: IMembroComunidadeCreate = {
            usuario_id: new mongoose.Types.ObjectId(usuario_id),
            comunidade_id: new mongoose.Types.ObjectId(comunidade_id),
            status: true
        };
        
        return await MembroComunidade.create(data);
    }

async update(id: string, data: Partial<IMembroComunidade>) {
        return await MembroComunidade.findByIdAndUpdate(
            id, 
            data, 
            { new: true }
        );
    }
}