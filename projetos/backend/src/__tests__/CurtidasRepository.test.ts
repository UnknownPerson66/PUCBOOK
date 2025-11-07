import mongoose from 'mongoose';
import Curtida from '../models/curtidas';
import CurtidaService from '../service/curtidaService';
import { MongoMemoryServer } from 'mongodb-memory-server';

describe('Testes do CurtidaService', () => {
    let mongoServer: MongoMemoryServer;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
    });

    afterAll(async () => {
        await mongoose.connection.close();
        await mongoServer.stop();
    });

    beforeEach(async () => {
        await Curtida.deleteMany(); // Limpar os dados antes de cada teste
    });

    test('Deve criar uma nova curtida', async () => {
        const curtida = await CurtidaService.createCurtida({
            usuario_id: new mongoose.Types.ObjectId().toString(),
            post_id: new mongoose.Types.ObjectId().toString()
        });

        expect(curtida).toHaveProperty('_id');
        expect(curtida.usuario_id).toBeDefined();
        expect(curtida.post_id).toBeDefined();
    });

    test('Deve listar todas as curtidas de um usuário', async () => {
        const usuario_id = new mongoose.Types.ObjectId().toString();
        await Curtida.create({ usuario_id, post_id: new mongoose.Types.ObjectId().toString() });

        const curtidas = await CurtidaService.listCurtidasByUser(usuario_id);
        expect(curtidas.length).toBe(1);
    });

    test('Deve contar as curtidas de um post', async () => {
        const post_id = new mongoose.Types.ObjectId().toString();
        await Curtida.create({ usuario_id: new mongoose.Types.ObjectId().toString(), post_id });

        const count = await CurtidaService.countCurtidasByPost(post_id);
        expect(count).toBe(1);
    });

    test('Deve deletar uma curtida', async () => {
        const usuario_id = new mongoose.Types.ObjectId().toString();
        const post_id = new mongoose.Types.ObjectId().toString();
        await Curtida.create({ usuario_id, post_id });

        await CurtidaService.deleteCurtida({ usuario_id, post_id });

        const curtida = await Curtida.findOne({ usuario_id, post_id });
        expect(curtida).toBeNull();
    });

    test('Não deve criar uma curtida duplicada', async () => {
        const usuario_id = new mongoose.Types.ObjectId().toString();
        const post_id = new mongoose.Types.ObjectId().toString();
        await Curtida.create({ usuario_id, post_id });

        await expect(CurtidaService.createCurtida({ usuario_id, post_id }))
            .rejects.toThrow('Esse post já foi curtido.');
    });

    test('Não deve deletar uma curtida inexistente', async () => {
        await expect(CurtidaService.deleteCurtida({
            usuario_id: new mongoose.Types.ObjectId().toString(),
            post_id: new mongoose.Types.ObjectId().toString()
        })).rejects.toThrow('Curtida não encontrada.');
    });
});
