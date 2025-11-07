import mongoose, { Document, Schema } from 'mongoose';

// Interface para criação (DTO)
export interface IMembroComunidadeCreate {
    usuario_id: mongoose.Types.ObjectId; // Alterado para Types.ObjectId
    comunidade_id: mongoose.Types.ObjectId;
    status?: boolean;
}

// Interface para documentos Mongoose
export interface IMembroComunidade extends Document {
    usuario_id: mongoose.Types.ObjectId;
    comunidade_id: mongoose.Types.ObjectId;
    status: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

// Schema permanece o mesmo
const membrosComunidadeSchema: Schema<IMembroComunidade> = new mongoose.Schema(
    {
        usuario_id:{ type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
        comunidade_id:{ type: Schema.Types.ObjectId, ref: 'Comunidade', required: true },
        status: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const MembroComunidade = mongoose.model<IMembroComunidade>('MembroComunidade', membrosComunidadeSchema);