import mongoose from "mongoose";
import Comentario, { ComentarioInput, IComentario } from "src/models/comentario";

 
export class ComentarioRepository {
  static async create(data: ComentarioInput): Promise<IComentario> {
    const comentario = new Comentario(data);
    await comentario.save();
    return comentario;
  }
 
  static async findAll(): Promise<IComentario[]> {
    return await Comentario.find();
  }
 
  static async findById(id: string): Promise<IComentario | null> {
    return await Comentario.findById(id);
  }
 
  static async deleteById(id: string): Promise<boolean> {
    const result = await Comentario.findByIdAndDelete(id);
    return result !== null;
  }
 
  static async findByPostId(post_id: string): Promise<IComentario[]> {
    return await Comentario.find({ post_id: new mongoose.Types.ObjectId(post_id) }).sort({ createdAt: 1 });
  }
}
 
 