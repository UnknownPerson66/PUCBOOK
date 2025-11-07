import { io } from 'socket.io-client';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

async function main() {
  const socket = io('http://localhost:5000');
  const rl = readline.createInterface({ input, output });

  // Configurações do usuário
  const usuarioId = await rl.question('Digite seu ID de usuário: ');
  let destinatarioId = await rl.question('Digite o ID do destinatário: ');

  socket.emit('entrar', usuarioId);
  socket.emit('solicitar_historico', {
    usuarioId: usuarioId,
    destinatarioId: destinatarioId
  });

  let currentInput = '';

  socket.on('historico_mensagens', (historico) => {
    process.stdout.write('\x1Bc');
    historico.forEach((msg: { data: string | number | Date; remetente: any; texto: any }) => {
      const dataFormatada = new Date(msg.data).toLocaleString();
      console.log(`[${dataFormatada}] ${msg.remetente}: ${msg.texto}`);
    });
    console.log('\nNovas mensagens\n');
    promptMensagem();
  });

  // Ouvir mensagens
  socket.on('nova_mensagem', (mensagem: {
    remetenteId: string;
    remetenteNome: string;
    conteudo: string;
    data: Date;
    ehRemetente: boolean;
  }) => {
    const savedInput = currentInput;

    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);

    const nomeExibicao = mensagem.ehRemetente ? 'Você' : mensagem.remetenteNome;
    const dataFormatada = new Date(mensagem.data).toLocaleString();
    process.stdout.write(`[${dataFormatada}] ${nomeExibicao}: ${mensagem.conteudo}\n`);

    process.stdout.write('Digite sua mensagem: ' + savedInput);
    currentInput = savedInput;
  });

  // Enviar mensagens
  async function promptMensagem() {
    rl.setPrompt('Digite sua mensagem: ');
    rl.prompt();

    for await (const line of rl) {
      currentInput = '';
      const mensagem = line.trim();

      process.stdout.moveCursor(0, -1);
      process.stdout.clearLine(0);

      socket.emit('enviar', {
        remetenteId: usuarioId,
        destinatarioId: destinatarioId.trim(),
        texto: mensagem
      });

      rl.prompt();
    }
  }

  // Lidar com encerramento
  rl.on('close', () => {
    console.log('\nConexão encerrada');
    process.exit(0);
  });
}

main();
