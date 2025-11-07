import mongoose, { Document, Schema } from 'mongoose';

// Definindo a interface para o modelo de Mensagem
interface IMensagem extends Document {
    usuarioRemetente_id: mongoose.Types.ObjectId | { _id: mongoose.Types.ObjectId; nome: string };
    usuarioDestinatario_id: mongoose.Types.ObjectId | { _id: mongoose.Types.ObjectId; nome: string }; 
    conteudo: string;
    createdAt?: Date;
    updatedAt?: Date;
}

// Definindo o schema com a tipagem IMensagem
const mensagemSchema: Schema<IMensagem> = new mongoose.Schema(
    {
        usuarioRemetente_id:{ type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
        usuarioDestinatario_id: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
        conteudo: { type: String, required: true },
    },
    {
        timestamps: true, // Adiciona os campos 'createdAt' e 'updatedAt'
    }
);

// Criando o modelo com a tipagem
const Mensagem = mongoose.model<IMensagem>('Mensagem', mensagemSchema);

export default Mensagem;