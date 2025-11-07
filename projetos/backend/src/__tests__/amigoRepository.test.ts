import { AmigoRepository } from '../repository/amigoRepository'; // Ajuste o caminho conforme necessário
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer: MongoMemoryServer;
let amigoRepository: AmigoRepository;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  await mongoose.connect(uri, {});

  amigoRepository = new AmigoRepository();
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

test('Deve criar uma amizade entre dois usuários', async () => {
    const usuario1 = new mongoose.Types.ObjectId();
    const usuario2 = new mongoose.Types.ObjectId();
  
    const amizade = await amigoRepository.createAmigos(usuario1.toString(), usuario2.toString());
  
    expect(amizade).toHaveProperty('_id');
    expect(amizade.usuario1.toString()).toBe(usuario1.toString());
    expect(amizade.usuario2.toString()).toBe(usuario2.toString());
  });
  
