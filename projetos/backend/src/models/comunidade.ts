// models/comunidade.ts

import { Schema, model, Document, Types } from 'mongoose';

// torne público o IComunidade
export interface IComunidade extends Document {
  nome: string;
  descricao: string;
  categoria: string;
  regras: string;
  fotoPerfilComunidade?: string;
  autor_id: Types.ObjectId;
  membros: Types.ObjectId[];
}

const comunidadeSchema = new Schema<IComunidade>({
  nome: { type: String, required: true, unique: true },
  descricao: String,
  categoria: { type: String, required: true },
  regras: String,
  fotoPerfilComunidade: String,
  autor_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  membros: [{ type: Schema.Types.ObjectId, ref: 'User' }]
});

export default model<IComunidade>('Comunidade', comunidadeSchema);
