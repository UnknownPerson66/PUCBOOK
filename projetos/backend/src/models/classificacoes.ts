import mongoose, { Document, Schema } from 'mongoose';

interface IClassificacoes extends Document {
    usuario_id: mongoose.Schema.Types.ObjectId;
    post_id: mongoose.Schema.Types.ObjectId;
    categoria?: 'Interessante' | 'Ver depois' | 'Inspirador' | 'Engraçado' | 'Útil';
}
const classificacoesSchema: Schema<IClassificacoes> = new mongoose.Schema({
    usuario_id: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    post_id:  { type: Schema.Types.ObjectId, ref: 'autor', required: true },
    categoria: { 
        type: String, 
        enum: ['Interessante', 'Ver depois', 'Inspirador', 'Engraçado', 'Útil'], 
        required: false
    },
});
const Classificacoes = mongoose.model<IClassificacoes>('Classificacoes', classificacoesSchema);
export default Classificacoes;
