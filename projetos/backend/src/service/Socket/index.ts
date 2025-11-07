import { createServer } from 'http';
import { Server } from 'socket.io';
import registerSocketHandlers from './handlers';

export default function initSocket(httpServer: ReturnType<typeof createServer>) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  registerSocketHandlers(io);
  return io;
}