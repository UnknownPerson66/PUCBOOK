import { Request, Response } from 'express';
import { ComunidadeControllers } from '../controllers/ComunidadeControllers';
import Comunidade from '../models/comunidade';
import mongoose from 'mongoose';

// Mock do modelo Comunidade
jest.mock('../models/comunidade');

describe('ComunidadeControllers', () => {
    let comunidadeControllers: ComunidadeControllers;
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    beforeEach(() => {
        comunidadeControllers = new ComunidadeControllers();
        mockJson = jest.fn();
        mockStatus = jest.fn().mockReturnThis();
        mockResponse = {
            json: mockJson,
            status: mockStatus,
        };
        mockRequest = {};
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createComunidade', () => {
        const mockComunidadeData = {
            nome: 'Comunidade Teste',
            descricao: 'Descrição da comunidade',
            fotoPerfilComunidade: 'foto.jpg',
            autor_id: new mongoose.Types.ObjectId(),
            membros: [],
        };

        it('deve criar uma nova comunidade com sucesso', async () => {
            (Comunidade.findOne as jest.Mock).mockResolvedValue(null);
            (Comunidade.create as jest.Mock).mockResolvedValue(mockComunidadeData);

            mockRequest.body = mockComunidadeData;

            await comunidadeControllers.createComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(201);
            expect(mockJson).toHaveBeenCalledWith(mockComunidadeData);
        });

        it('deve retornar erro 400 se a comunidade já existir', async () => {
            (Comunidade.findOne as jest.Mock).mockResolvedValue(mockComunidadeData);

            mockRequest.body = mockComunidadeData;

            await comunidadeControllers.createComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(400);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Essa comunidade já existe',
            });
        });

        it('deve retornar erro 500 em caso de falha', async () => {
            (Comunidade.findOne as jest.Mock).mockRejectedValue(new Error('Erro de banco'));

            mockRequest.body = mockComunidadeData;

            await comunidadeControllers.createComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Erro ao criar comunidade',
                error: 'Erro de banco',
            });
        });
    });

    describe('deleteComunidade', () => {
        it('deve deletar uma comunidade com sucesso', async () => {
            const mockId = '123';
            (Comunidade.findByIdAndDelete as jest.Mock).mockResolvedValue({});

            mockRequest.params = { id: mockId };

            await comunidadeControllers.deleteComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Comunidade deletada com sucesso',
            });
        });

        it('deve retornar erro 500 em caso de falha', async () => {
            const mockId = '123';
            (Comunidade.findByIdAndDelete as jest.Mock).mockRejectedValue(new Error('Erro ao deletar'));

            mockRequest.params = { id: mockId };

            await comunidadeControllers.deleteComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Erro ao deletar comunidade',
                error: 'Erro ao deletar',
            });
        });
    });

    describe('ListarComunidade', () => {
        it('deve listar todas as comunidades com sucesso', async () => {
            const mockComunidades = [
                { nome: 'Comunidade 1' },
                { nome: 'Comunidade 2' },
            ];
            (Comunidade.find as jest.Mock).mockResolvedValue(mockComunidades);

            await comunidadeControllers.ListarComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockJson).toHaveBeenCalledWith(mockComunidades);
        });

        it('deve retornar erro 500 em caso de falha', async () => {
            (Comunidade.find as jest.Mock).mockRejectedValue(new Error('Erro ao buscar'));

            await comunidadeControllers.ListarComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Erro ao buscar comunidades',
                error: 'Erro ao buscar',
            });
        });
    });

    describe('ListarEspecificaComunidade', () => {
        it('deve listar uma comunidade específica com sucesso', async () => {
            const mockId = '123';
            const mockComunidade = { nome: 'Comunidade Teste' };
            (Comunidade.findOne as jest.Mock).mockResolvedValue(mockComunidade);

            mockRequest.params = { id: mockId };

            await comunidadeControllers.ListarEspecificaComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({ comunidade: mockComunidade });
        });

        it('deve retornar erro 404 se a comunidade não for encontrada', async () => {
            const mockId = '123';
            (Comunidade.findOne as jest.Mock).mockResolvedValue(null);

            mockRequest.params = { id: mockId };

            await comunidadeControllers.ListarEspecificaComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(404);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Comunidade não encontrada',
            });
        });

        it('deve retornar erro 500 em caso de falha', async () => {
            const mockId = '123';
            (Comunidade.findOne as jest.Mock).mockRejectedValue(new Error('Erro ao buscar'));

            mockRequest.params = { id: mockId };

            await comunidadeControllers.ListarEspecificaComunidade(
                mockRequest as Request,
                mockResponse as Response
            );

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                message: 'Erro ao buscar comunidade',
                error: 'Erro ao buscar',
            });
        });
    });
});
