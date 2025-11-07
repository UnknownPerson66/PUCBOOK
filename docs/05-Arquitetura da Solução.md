# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

Definição de como o software é estruturado em termos dos componentes que fazem parte da solução e do ambiente de hospedagem da aplicação.

![Micro services](https://github.com/user-attachments/assets/06f6761d-cdd5-4156-adfb-13680ea46a81)



### Micro serviços:
1. Microserviço de Autenticação e Usuários:
   - Responsável por Cadastro, login e gerenciamento de perfil de usuários.
3. Microserviço de Comunidades:
   - Responsável por Gerenciamento de comunidades, membros e postagens dentro das comunidades.
5. Microserviço de Postagens e Mídia:
   - Responsável por Criar, deletar e curtir postagens, além de gerenciar mídias enviadas pelos usuários.
7. Microserviço de Mensagens:
   - Responsável por Gerenciar mensagens diretas entre usuários.
9. Microserviço de Amizades e Interações:
    - Responsável por Gerenciar solicitações de amizade e interações entre usuários.
11. Microserviço de Interação em Postagens:
    - Responsável por Gerenciar curtidas e comentários em postagens.

## Estrutura do Modelo BPMN

1. **Atividades**: Representadas por retângulos, refletem as tarefas a serem executadas, como "Tratar Problema".
2. **Eventos**: Indicados por círculos, marcam o início ou fim de um processo, como "Demanda Recebida".
3. **Decisões**: Representadas por losangos, mostram pontos de divergência no fluxo, como "Finalizado?".
4. **Setores**: Organizados em piscinas, representam diferentes departamentos, como "Gerente de Projeto" e "Desenvolvimento de Software".
5. **Fluxos de Conexão**: As setas conectam atividades e eventos, demonstrando a sequência e relação entre os passos do processo.

### Cadastro de usuário

![Imagem do WhatsApp de 2025-03-02 à(s) 00 15 27_094012e3](https://github.com/user-attachments/assets/730ba09e-fa85-4946-94a8-f78e1368f6ee)

### Solicitação de amizade

![Imagem do WhatsApp de 2025-03-02 à(s) 01 06 36_eb478ac1](https://github.com/user-attachments/assets/ac7a91f8-615d-44e6-a356-689e1627fb9b)

### Entrada à comunidade

![Imagem do WhatsApp de 2025-03-02 à(s) 01 52 59_afdbdc57](https://github.com/user-attachments/assets/803dcda0-bcde-4af5-99d1-432b7113d3b0)

## Diagrama de Classes

![Diagrama de classes PUCBOOK ](https://github.com/user-attachments/assets/c3b170ed-210a-4939-9756-8e6af7671e4a)

## Documentação do Banco de Dados MongoDB

Este documento descreve a estrutura e o esquema do banco de dados não relacional utilizado por nosso projeto, baseado em MongoDB. O MongoDB é um banco de dados NoSQL que armazena dados em documentos JSON (ou BSON, internamente), permitindo uma estrutura flexível e escalável para armazenar e consultar dados.

## Esquema do Banco de Dados
### Coleção: usuarios
Armazena as informações dos usuários do sistema.

Estrutura do Documento

```Json
{
   {
  "_id": "ObjectId('67d9fccec1dad90b836f2bc1')",
  "nome": "Joao",
  "email": "Joao@email.com",
  "senha": "senhaSegura123",
  "fotoPerfil": "url_da_foto.jpg",
  "amigos": [],
  "comunidades": [],
  "createdAt": "2025-03-18T23:07:58.337Z",
  "updatedAt": "2025-03-18T23:07:58.337Z",
  "__v": 0
}
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do usuário gerado automaticamente pelo MongoDB.
> - <strong>nome:</strong> Nome completo do usuário.
> - <strong>email:</strong> Endereço de email do usuário.
> - <strong>senha:</strong> Senha do usuário.
> - <strong>fotoPerfil:</strong> Foto de perfil do usuário.
> - <strong>amigos:</strong> lista de amigos que o usuário tem.
> - <strong>comunidade:</strong> lista de comunidades que o usuário participa. 
> - <strong>createdAt:</strong> Data e hora de criação do usuário.
> - <strong>updatedAt:</strong> Data e hora da última atualização dos dados do usuário.

### Coleção: amigos
Armazena as informações de solicitações amizades disponíveis no sistema.

```Json
{
    "_id": "ObjectId('67d9fd49c1dad90b836f2bcb')",
    "usuario1": "67d9fccec1dad90b836f2bc1",
    "usuario2": "67d9fcdec1dad90b836f2bc4",
    "status":false,
    "dataAmizade": "2025-03-18T23:10:01.094+00:00",

}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da solicitação de amizade gerada automaticamente pelo MongoDB.
> - <strong>usuario1:</strong> Identificador único do usuário1.
> - <strong>usuario2:</strong> Identificador único do usuário2.
> - <strong>status:</strong> Estado da solicitação da amizade.
> - <strong>dataAmizade:</strong> Data e hora da solicitação de amizade.

### Coleção: comunidades
Armazena as informações das comunidades disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67d872c2f37b6aded7b2df73')",
    "name": "teste Innovators",
    "description": "Comunidade",
    "fotoPerfilComunidade": "https://linkparafotocomunidade.com/foto.jpg",
    "autor": "user1fd23",
    "membros": [],
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da comunidade gerado automaticamente pelo MongoDB.
> - <strong>nome:</strong> Nome da comunidade.
> - <strong>description:</strong> Descrição detalhada da comunidade.
> - <strong>fotoPerfilComunidade:</strong> Foto de perfil da comunidade.
> - <strong>autor:</strong> Nome do criador/administrador da comunidade.
> - <strong>membros:</strong> Lista de membros de uma comunidade.
> - <strong>createdAt:</strong> Data e hora de criação da comunidade.
> - <strong>updatedAt:</strong> Data e hora da última atualização das informações da comunidade.

### Coleção: mensagens
Armazena as informações das mensagens criadas disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67f48aa617bbc49f859686b9')",
    "usuarioRemetente_id": "67f48aa617bbc49f859686b7",
    "usuarioDestinatario_id": "67f48aa617bbc49f859686b6",
    "conteudo": "Mensagem 3 de U1 para U2",
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da mensagem gerada automaticamente pelo MongoDB.
> - <strong>usuarioRemetente_id:</strong> Identificador único do usuario remetente.
> - <strong>usuarioDestinatario_id:</strong> Identificador único do usuario destinatário.
> - <strong>conteudo:</strong> Conteudo da mensagem enviada.
> - <strong>createdAt:</strong> Data e hora de criação da mensagem.
> - <strong>updatedAt:</strong> Data e hora da última atualização do conteudo da mensagem.


### Coleção: posts
Armazena as informações dos posts disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67ddaca897dba9d35f4c4ea7')",
    "autor": "João Silva",
    "comunidade": "Programação",
    "conteudo": "Este é um post de teste",
    "midia": "https://exemplo.com/imagem.jpg",
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do post gerado automaticamente pelo MongoDB.
> - <strong>autor:</strong> Nome do autor do post.
> - <strong>comunidade:</strong> Nome da comunidade.
> - <strong>conteudo:</strong> Conteudo do post.
> - <strong>midia:</strong> Imagem da publicação na comunidade.
> - <strong>createdAt:</strong> Data e hora de criação do post na comunidade.
> - <strong>updatedAt:</strong> Data e hora da última atualização do post na comunidade.


### Coleção: curtidas
Armazena as informações das curtidas nos posts, disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67f1c0dc810fcd99edf34ec8')",
    "usuario_id": "67d9fccec1dad90b836f2bc1",
    "post_id": "67ddaca897dba9d35f4c4ea7",
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da curtida gerado automaticamente pelo MongoDB.
> - <strong>usuario_id:</strong> Identificador único do usuário que realizou a ação de curtida.
> - <strong>post_id:</strong> Identificador único do post.
> - <strong>createdAt:</strong> Data e hora de criação da curtida em um post .
> - <strong>updatedAt:</strong> Data e hora da última atualização da curtida em um post.


### Coleção: comentarios
Armazena as informações dos comentários nos posts, disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67d875e6dc00d3dd21c185ae')",
    "usuario_id": "userdfsf1dew23rew",
    "post_id": "post1dsdsf",
    "texto": "Este é um comentário muito interessante sobre o post!"
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do comentário gerado automaticamente pelo MongoDB.
> - <strong>usuario_id:</strong> Identificador único do usuário que realizou a ação de comentário.
> - <strong>post_id:</strong> Identificador único do post.
> - <strong>texto:</strong> texto inserido no comentário.
> - <strong>createdAt:</strong> Data e hora de criação do comentário em um post .
> - <strong>updatedAt:</strong> Data e hora da última atualização do comentário em um post.


### Coleção: membroComunidades
Armazena as informações dos membros das comuniades, disponíveis no sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('67d875e6dc00d3dd21c185ae')",
    "usuario_id": "123415656",
    "comunidade_id": "abcde12345",
    "status": "true"
    "createdAt": "2025-03-17T19:06:42.024+00:00",
    "updatedAt": "2025-03-17T19:06:42.024+00:00"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do usuario dentro de uma comunidade gerado automaticamente pelo MongoDB.
> - <strong>usuario_id:</strong> Identificador único do usuário.
> - <strong>comunidade_id:</strong> Identificador único da comunidade.
> - <strong>status:</strong> estado do usuario na comunidade.
> - <strong>createdAt:</strong> Data e hora de criação da entrada à uma comunidade.
> - <strong>updatedAt:</strong> Data e hora da última atualização da entrada à uma comunidade.
```

### Boas Práticas

Validação de Dados: Implementar validação de esquema e restrições na aplicação para garantir a consistência dos dados.

Monitoramento e Logs: Utilize ferramentas de monitoramento e logging para acompanhar a saúde do banco de dados e diagnosticar problemas.

Escalabilidade: Considere estratégias de sharding e replicação para lidar com crescimento do banco de dados e alta disponibilidade.

### Material de Apoio da Etapa

Na etapa 2, em máterial de apoio, estão disponíveis vídeos com a configuração do mongo.db e a utilização com Bson no C#


## Modelo ER (Somente se tiver mais de um banco e outro for relacional)

 ![brave_B6qPYdvdk7](https://github.com/user-attachments/assets/8a17e72b-ec80-4d12-873c-256917d63a6b)


## Esquema Relacional (Somente se tiver mais de um banco e outro for relacional)

O Esquema Relacional corresponde à representação dos dados em tabelas juntamente com as restrições de integridade e chave primária.
 
![Esquema Relacional](https://github.com/user-attachments/assets/2c161d90-5609-4147-9727-56c8b3ba5559)


## Modelo Físico (Somente se tiver mais de um banco e outro for relacional)

Entregar um arquivo banco.sql contendo os scripts de criação das tabelas do banco de dados. Este arquivo deverá ser incluído dentro da pasta src\bd.

## Tecnologias Utilizadas

Descreva aqui qual(is) tecnologias você vai usar para resolver o seu problema, ou seja, implementar a sua solução. Liste todas as tecnologias envolvidas, linguagens a serem utilizadas, serviços web, frameworks, bibliotecas, IDEs de desenvolvimento, e ferramentas.

Apresente também uma figura explicando como as tecnologias estão relacionadas ou como uma interação do usuário com o sistema vai ser conduzida, por onde ela passa até retornar uma resposta ao usuário.

## Hospedagem

Explique como a hospedagem e o lançamento da plataforma foi feita.

> **Links Úteis**:
>
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting Started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando Seu Site No Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)

## Qualidade de Software

Conceituar qualidade de fato é uma tarefa complexa, mas ela pode ser vista como um método gerencial que através de procedimentos disseminados por toda a organização, busca garantir um produto final que satisfaça às expectativas dos stakeholders.

No contexto de desenvolvimento de software, qualidade pode ser entendida como um conjunto de características a serem satisfeitas, de modo que o produto de software atenda às necessidades de seus usuários. Entretanto, tal nível de satisfação nem sempre é alcançado de forma espontânea, devendo ser continuamente construído. Assim, a qualidade do produto depende fortemente do seu respectivo processo de desenvolvimento.

A norma internacional ISO/IEC 25010, que é uma atualização da ISO/IEC 9126, define oito características e 30 subcaracterísticas de qualidade para produtos de software.
Com base nessas características e nas respectivas sub-características, identifique as sub-características que sua equipe utilizará como base para nortear o desenvolvimento do projeto de software considerando-se alguns aspectos simples de qualidade. Justifique as subcaracterísticas escolhidas pelo time e elenque as métricas que permitirão a equipe avaliar os objetos de interesse.

> **Links Úteis**:
>
> - [ISO/IEC 25010:2011 - Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models](https://www.iso.org/standard/35733.html/)
> - [Análise sobre a ISO 9126 – NBR 13596](https://www.tiespecialistas.com.br/analise-sobre-iso-9126-nbr-13596/)
> - [Qualidade de Software - Engenharia de Software 29](https://www.devmedia.com.br/qualidade-de-software-engenharia-de-software-29/18209/)
