// server.ts
import express from 'express';
import dotenv from 'dotenv';
import { createServer } from 'http';
import cors from 'cors';
import conectDatabase from './database/db';
import initSocket from './service/Socket/index';

// Rotas
import { usuarioRouter } from './routes/usuarioRoutes';
import { postRouter } from './routes/postRoutes';
import { mensagemRouter } from './routes/mensagemRouter';
import { membroComunidadeRouter } from './routes/membroComunidadeRouter';
import { curtidasRouter } from './routes/curtidasRouter';
import { comunidadeRouter } from './routes/comunidadeRouter';
import { comentarioRouter } from './routes/comentarioRoutes';
import { amigosRouter } from './routes/amigoRouter';
import { classificacaoRouter } from './routes/classificacoesRouter';
import authRouter from './routes/authRoutes';
import { SolicitacaoAmizadeModel as SolicitacaoAmizadeDto } from './dto/solicitacaoAmizade.dto';
import path from 'path';

// Carregar variáveis de ambiente
dotenv.config();

// Configuração do Express
const app = express();
const httpServer = createServer(app);


const io = initSocket(httpServer);

// Middlewares
app.use(cors());
app.use(express.json());
console.log('Caminho da pasta uploads:', path.join(__dirname, 'uploads'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));



// Configurar rotas REST
app.use('/api/usuarios', usuarioRouter);
app.use('/api/posts', postRouter);
app.use('/api/mensagens', mensagemRouter);
app.use('/api/membros', membroComunidadeRouter);
app.use('/api/curtidas', curtidasRouter);
app.use('/api/comunidades', comunidadeRouter);
app.use('/api/comentarios', comentarioRouter);
app.use('/api/amigos', amigosRouter);
app.use('/api/classificacoes', classificacaoRouter);
app.use('/api', authRouter);

// Conexão com o MongoDB
conectDatabase()
  .then(() => console.log("✅ BANCO DE DADOS CONECTADO"))
  .catch((error) => {
    console.error("❌ ERRO AO CONECTAR AO BANCO DE DADOS", error);
    process.exit(1);
  });

// Iniciar servidor HTTP + WebSocket
const port = Number(process.env.PORT) || 5000;
httpServer.listen(port, "0.0.0.0", () => {
  console.log(`🚀 Servidor rodando na porta ${port}`);
});
