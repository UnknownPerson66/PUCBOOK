import mongoose, { Document, Schema } from 'mongoose';

interface IAmigos extends Document {
    usuario1: mongoose.Schema.Types.ObjectId;
    usuario2: mongoose.Schema.Types.ObjectId;

    status: boolean;
    dataAmizade: Date;
}

const amigosSchema: Schema<IAmigos> = new mongoose.Schema({
    usuario1: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    usuario2: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    status: { type: Boolean, default: false },
    dataAmizade: { type: Date, default: Date.now }
});
const Amigos = mongoose.model<IAmigos>('Amigos', amigosSchema);
export default Amigos;
