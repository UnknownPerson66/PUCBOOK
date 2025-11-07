import mongoose from 'mongoose';

async function conectDatabase(): Promise<void> {
    await mongoose.connect(
        "mongodb+srv://Marcelly:4zWPfLkY80xAy6O9@pucbook1.cbyp9.mongodb.net/pucbook?retryWrites=true&w=majority"
    );
}
// import dotenv from 'dotenv';

// dotenv.config();

// const connectDatabase = async (): Promise<void> => {
//     try {
//         if (!process.env.MONGO_URI) {
//             throw new Error('⚠️ ERRO: MONGO_URI não definida no arquivo .env');
//         }

//         await mongoose.connect(process.env.MONGO_URI);
//         console.log('MongoDB conectado com sucesso!');
//     } catch (error) {
//         console.error('Erro ao conectar ao MongoDB:', error);
//         process.exit(1);
//     }
// };

export default conectDatabase;
