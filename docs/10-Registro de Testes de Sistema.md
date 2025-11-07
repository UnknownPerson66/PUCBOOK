# Testes de Sistema no Backend

## O que são Testes de Sistema?

Testes de sistema são testes automatizados que verificam o comportamento completo da aplicação em um ambiente próximo ao real, testando suas funcionalidades como um todo — incluindo a comunicação com banco de dados, rotas HTTP, autenticação e demais integrações.

Diferente dos testes unitários, que validam pequenos trechos de código isoladamente, os testes de sistema exercitam a aplicação de ponta a ponta, simulando o uso por usuários reais.

## Por que são Importantes?

Testes de sistema ajudam a:

* Verificar se o sistema atende aos requisitos funcionais;

* Identificar falhas que ocorrem quando diferentes módulos interagem;

* Validar que endpoints REST funcionam corretamente;

* Garantir que alterações no código não causem regressões;

* Automatizar a validação do sistema, economizando tempo de testes manuais.

## Configuração do Ambiente

Neste projeto, os testes de sistema foram desenvolvidos usando o framework Jest, juntamente com a biblioteca Supertest para realizar chamadas HTTP contra a API Express.

Estrutura de diretórios adotada:

![image](https://github.com/user-attachments/assets/c510aecb-18b6-4bd0-ab24-81ef8a9e852e)

Tecnologias utilizadas nos testes:
Node.js com Express

MongoDB (via Mongoose)

Jest (test runner e assertions)

Supertest (requisições HTTP)

Typescript



## Configurações específicas

Evitar conflito de porta (EADDRINUSE)
O servidor Express foi configurado para não iniciar automaticamente durante os testes, utilizando a verificação:

```
if (require.main === module) {
  httpServer.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
  });
}
```

Conexão com o banco durante os testes
Em cada teste, o banco de dados é conectado e desconectado corretamente:

```
beforeAll(async () => {
  await conectDatabase(); // Conecta ao MongoDB
});

afterAll(async () => {
  await mongoose.connection.close(); // Fecha a conexão
});
```

### Exemplo de Teste de Sistema

Endpoint: POST /api/login

```
describe('Testes de Sistema - Autenticação', () => {
  const emailDeTeste = 'login@teste.com';
  const senhaDeTeste = 'senha123';

  beforeAll(async () => {
    await conectDatabase();
    await Usuario.deleteMany({ email: emailDeTeste });

    await request(app).post('/api/usuarios').send({
      nome: 'Usuário Login Teste',
      email: emailDeTeste,
      senha: senhaDeTeste,
    });
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase(); // Limpa o banco
    await mongoose.connection.close();
  });

  it('POST /api/login deve autenticar e retornar token', async () => {
    const res = await request(app).post('/api/login').send({
      email: emailDeTeste,
      senha: senhaDeTeste,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});
```

### Conclusão
A implementação de testes de sistema neste projeto backend permite validar se os fluxos principais da aplicação — como autenticação, criação de usuários e envio de mensagens — estão funcionando corretamente. Essa abordagem contribui significativamente para a manutenção da qualidade do código, confiança na entrega e agilidade no desenvolvimento.
