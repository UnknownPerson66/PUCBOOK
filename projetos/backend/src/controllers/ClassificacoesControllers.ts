import { Request, Response } from 'express';
import { ClassificacaoRequestBody } from 'src/interfaces/ClassificacoesRequestBody';
import Classificacoes from 'src/models/classificacoes';


export class ClassificacoesControllers {

    // Método para criar uma classificação para o post
    public async CreateClassificacaoPost(
        request: Request<{}, {}, ClassificacaoRequestBody>, 
        response: Response
    ): Promise<Response> {
        const { usuario_id, post_id, categoria } = request.body;

        try {
            // Verificar se o post já foi classificado por esse usuário
            const classificacoesPostExistente = await Classificacoes.findOne({ post_id, usuario_id });
            if (classificacoesPostExistente) {
                return response.status(400).json({ message: "Esse post já foi classificado" });
            }

            // Criar uma nova classificação
            const newClassificacoes = await Classificacoes.create({
                usuario_id,
                post_id,
                categoria,
            });

            return response.status(201).json(newClassificacoes); // Retornar status 201 para criação bem-sucedida
        } catch (error) {
            return response.status(500).json({ message: "Erro ao tentar classificar o post", error });
        }
    }

    // Método para listar todas as classificações
    public async listarClassificacoesPost(request: Request, response: Response): Promise<Response> {
        try {
            const classificacoes = await Classificacoes.find(); // Busca todas as classificações no banco
            return response.json(classificacoes);
        } catch (error) {
            return response.status(500).json({ message: "Erro ao buscar classificações", error });
        }
    }

    // Método para buscar uma classificação exata
    public async exatoClassificacoesPost(request: Request, response: Response): Promise<Response> {
        try { 
            const id = request.params.id;
            const classificacao = await Classificacoes.findOne({ _id: id });

            if (!classificacao) {
                return response.status(404).json({ message: "Post não encontrado" });
            }

            return response.status(200).json({ response: "Post encontrado com sucesso", classificacao });
        } catch (error) {
            return response.status(500).json({ message: "Erro ao buscar post", error });
        }
    }
}
