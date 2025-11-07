//Serviço

import { AmigoRepository } from "src/repository/amigoRepository";



export class AmigoService {
    private amigoRepository = new AmigoRepository();
    // cria amizade
    public async createAmizade(usuario1: string, usuario2: string) {
        if (usuario1 === usuario2) {
            throw new Error("Você não pode ser amigo de si mesmo!");
        }

        const amizadeExistente = await this.amigoRepository.findByUsuarios(usuario1, usuario2);
        if (amizadeExistente) {
            throw new Error("Amizade já existe.");
        }

        const novaAmizade = await this.amigoRepository.createAmigos(usuario1, usuario2);

        if (!novaAmizade) {
            throw new Error("Erro ao criar amizade.");
        }

        return novaAmizade;
    }
    //remove amizade por ID principal
    public async removerAmizade(usuario1: string, usuario2: string) {
        const amizade = await this.amigoRepository.findByUsuarios(usuario1, usuario2);

        if (!amizade) {
            throw new Error("Amizade não encontrada");
        }

        return this.amigoRepository.excluirAmizade(usuario1, usuario2);
    }
    //enviar solcitação
    public async enviarSolicitacao(usuario1: string, usuario2: string) {
        if (usuario1 === usuario2) {
            throw new Error('Você não pode enviar solicitação para si mesmo!');
        }

        const amizadeExistente = await this.amigoRepository.verificarAmizade(usuario1, usuario2);
        if (amizadeExistente) {
            throw new Error('Vocês já são amigos ou há uma solicitação pendente!');
        }

        return this.amigoRepository.criarSolicitacao(usuario1, usuario2);
    }
    //lista solicitações
    public listarSolicitacoes(usuarioId: string) {
        return this.amigoRepository.buscarSolicitacoes(usuarioId);
    }
    //aceitar Solicitacao/pedido
    public aceitarSolicitacao(solicitacao: string) {
        return this.amigoRepository.updateStatus(solicitacao, true);
    }
    //rejeitar solicitaçao /pedido
    public rejeitarSolicitacao(solicitacao: string) {
        return this.amigoRepository.updateStatus(solicitacao, false);
    }
    //cancelar envio de solicitaçao
    /*public cancelarSolicitacao(usuario1: string, usuario2: string) {
        return this.amigoRepository.cancelarSolicitacao(usuario1, usuario2);
    }*/

    //buscar amigos de uma pessoa por ID
    public async buscarAmizade() {
        return this.amigoRepository.buscarAmizade();
    }
    //listar amizade

    public async listarAmizade(usuario: string) {

        const amizade = await this.amigoRepository.listarAmizade(usuario);

        if (!amizade) {
            throw new Error("Amizade não encontrada");
        }

        return amizade
    }

    public async verificarAmizade(usuario1: string, usuario2: string) {
        const amizade = await this.amigoRepository.verificarAmizade(usuario1, usuario2);

        if (!amizade) {
            throw new Error("Amizade não encontrada");
        }

        return amizade;
    }
    public async contarAmigos(usuario: string): Promise<number> {
    return this.amigoRepository.contarAmigos(usuario);
}



}
