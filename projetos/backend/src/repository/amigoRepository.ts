//Repository
import mongoose from 'mongoose';
import Amigos from 'src/models/amigo';



export class AmigoRepository {
//Cria solicitação de amizade com false
    public async createAmigos(usuario1: string, usuario2: string) {
        const novaAmizade = new Amigos({ 
            usuario1: new mongoose.Types.ObjectId(usuario1), 
            usuario2: new mongoose.Types.ObjectId(usuario2) 
        });
        return novaAmizade.save();
    }

    public async findByUsuarios(usuario1: string, usuario2: string) {
        return Amigos.findOne({ usuario1, usuario2 });
    }

//obtem todas as solcitaçãoes do projeto
    public async getAll() {
        return await Amigos.find()
        .populate('usuario1', 'nome email fotoPerfil') // Especifique os campos desejados do usuário
        .populate('usuario2', 'nome email fotoPerfil')
        .exec(); // Exec é necessário para evitar erro de Promise

    }
//troca os status de amizade (de false para true)
    public async updateStatus(amizade:any, status: boolean) {
        amizade.status = status;
        return amizade.save();
    }
//verifica se são amigos
    public async verificarAmizade(usuario1: string, usuario2: string) {
        return await Amigos.findOne({
          $or: [
            { usuario1, usuario2 },
            { usuario1: usuario2, usuario2: usuario1 }
          ]
     
        
        })
        .populate('usuario1', 'nome email') // Especifique os campos desejados do usuário
        .populate('usuario2', 'nome email')
        .exec(); // Exec é necessário para evitar erro de Promise;
    }
//encontra solicitações de usuários com status igual a com status false 
    public async buscarSolicitacoes(usuarioId: string) {
        return await Amigos.find({
            usuario2: usuarioId,
            status: false
        })
        .populate('usuario1', 'email')
        .exec();
    }
// troca os status por true 
    public async aceitarSolicitacao(usuario1: string, usuario2: string) {        
        const amizade = await this.findByUsuarios(usuario1, usuario2);
        if (!amizade) {
            throw new Error("Solicitaçao não encontrada");
        }
        return this.updateStatus(amizade, true);
    }
    public async buscarSolicitacoesPendentes(usuario1: string, usuario2: string) {
        return await Amigos.findOne({
            $or: [
                { usuario1, usuario2, status: false },
                { usuario1: usuario2, usuario2: usuario1, status: false }
            ]
        })
        .populate('usuario1', 'nome email fotoPerfil') // Especifique os campos desejados do usuário
        .populate('usuario2', 'nome email fotoPerfil')
        .exec();

    }
//excluir
 public async criarSolicitacao(usuario1: string, usuario2: string) {
        const novaSolcitacao = new Amigos({ usuario1, usuario2, status: false });
        return novaSolcitacao.save();

    }
//excluir amizade

    /*public async removerAmizade(usuario1: string, usuario2: string) {        
        const amizade = await this.findByUsuarios(usuario1, usuario2);
        if (!amizade) {
            throw new Error("Amizade não encontrada");
        }
        return this.updateStatus(amizade, false);
    } }

    public async cancelarSolicitacao(usuario1: string, usuario2: string) 
    {
    return await Amigos.findOneAndDelete({ usuario1, usuario2, status: 'false' });*/
 
    public async buscarAmizade() {
        return await Amigos.find()
    .populate('usuario1', 'nome email fotoPerfil') // Especifique os campos desejados do usuário
    .populate('usuario2', 'nome email fotoPerfil')
    .exec();
    }

    public async excluirAmizade(usuario1: string, usuario2: string) {
        return await Amigos.findOneAndDelete({ usuario1, usuario2, status:  false });
    }



    public async listarAmizade(usuario: string) {
    const userId = new mongoose.Types.ObjectId(usuario);
    console.log(usuario)

    return await Amigos.find({
        $or: [
            { usuario1: {_id:userId} },
            { usuario2: {_id:userId} }
        ]
    })
    .populate('usuario1', 'nome email fotoPerfil') // Especifique os campos desejados do usuário
    .populate('usuario2', 'nome email fotoPerfil')
        
    
    .exec();
}
public async contarAmigos(usuario: string): Promise<number> {
    return Amigos.countDocuments({
        $or: [
            { usuario1: usuario },
            { usuario2: usuario }
        ],
        status: true // Apenas amizades confirmadas
    });
}

}

 



