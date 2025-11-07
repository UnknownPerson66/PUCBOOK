import mongoose, { Schema, model, Document, Types } from "mongoose";


interface IUsuario extends Document {
  nome: string;
  email: string;
  senha: string;
  sobre?: string;
  fotoPerfil?: string;
  fotoCapa?: string;
  amigos: Types.ObjectId[];  
  comunidades: Types.ObjectId[]; 
  createdAt?: Date;
  updatedAt?: Date;
  isAdmin?: boolean;
}

const usuarioSchema = new Schema<IUsuario>(
  {
    nome:        { type: String, required: true },
    email:       { type: String, required: true, unique: true },
    senha:       { type: String, required: true },
    sobre:       { type: String },
    fotoPerfil:  { type: String },
    fotoCapa:    { type: String },
    amigos:      { type: [Schema.Types.ObjectId], ref: 'Usuario',   default: [] },
    comunidades: { type: [Schema.Types.ObjectId], ref: 'Comunidade', default: [] },
    isAdmin:     { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: 'usuarios',
  }
);

export const Usuario = model<IUsuario>("Usuario", usuarioSchema);

export default Usuario