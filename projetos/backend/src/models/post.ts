import mongoose, { Document, Schema } from 'mongoose';
 
// Definindo a interface para o modelo de Post
export interface IPost extends Document {
    autor_id: mongoose.Types.ObjectId | { 
        _id: mongoose.Types.ObjectId;
        nome: string;
        fotoPerfil?: string;
    };
    comunidade_id?: mongoose.Types.ObjectId;
    conteudo: string;
    midia?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
 
// Definindo o schema com a tipagem IPost
const postSchema: Schema<IPost> = new mongoose.Schema({
        autor_id: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    comunidade_id: { type: Schema.Types.ObjectId, ref: 'Comunidade', required: false },
    conteudo: { type: String },
    midia: { type: String },
}, { timestamps: true });
// Criando o modelo com a tipagem
const Post = mongoose.model<IPost>('Post', postSchema);
 
export default Post;
 
 