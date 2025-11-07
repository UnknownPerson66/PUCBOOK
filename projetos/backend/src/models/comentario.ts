import mongoose, { Schema, Document, model } from "mongoose";

export interface IComentario extends Document {
  usuario_id: string;
  post_id: string;
  texto: string;
  autor?: string;       // nome do usuário
  userImage?: string;   // imagem do usuário
  createdAt?: Date;
  updatedAt?: Date;
}

export type ComentarioInput = {
  usuario_id: string;
  post_id: string;
  texto: string;
  autor?: string;
  userImage?: string;
};

const comentarioSchema = new Schema<IComentario>(
  {
    usuario_id: { type: String, required: true },
    post_id: { type: String, required: true },
    texto: { type: String, required: true },
    autor: { type: String },         // Nome do autor (opcional)
    userImage: { type: String },     // Imagem do autor (opcional)
  },
  {
    timestamps: true,
    collection: "comentarios",
  }
);

const Comentario = model<IComentario>("Comentario", comentarioSchema);
export default Comentario;
export { Comentario };