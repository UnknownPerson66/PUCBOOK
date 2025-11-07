
import mongoose, { Document, Schema, Types } from 'mongoose';

// Interface para Curtida
export interface ICurtida extends Document {
    usuario_id: Types.ObjectId;
    post_id: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

// Definição do Schema
const curtidasSchema = new Schema<ICurtida>(
    {
        usuario_id: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
        post_id: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    },
    {
        timestamps: true, // Adiciona automaticamente 'createdAt' e 'updatedAt'
        toJSON: {
            transform: (_, ret) => {
                ret.id = ret._id; // Adiciona um campo 'id' ao JSON
                delete ret._id; // Remove '_id' para evitar duplicidade
                delete ret.__v; // Remove '__v' (versão do documento no Mongo)
            }
        }
    }
);

// Adicionando índice único para evitar curtidas duplicadas
curtidasSchema.index({ usuario_id: 1, post_id: 1 }, { unique: true });

// Criando o modelo
const Curtida = mongoose.model<ICurtida>('Curtida', curtidasSchema);

export default Curtida;

